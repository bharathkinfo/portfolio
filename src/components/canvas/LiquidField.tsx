"use client";

import { useEffect, useRef, useState } from "react";
import {
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";

// ============================================================================
// LIQUID FIELD — indigo, saffron and emerald ink poured into porcelain milk.
// A single full-screen shader: domain-warped noise gives the flowing shapes,
// a gradient-derived normal gives the glossy "liquid" highlight, and the
// cursor gently pulls the flow towards it.
//  - Pauses when off-screen or when the tab is hidden.
//  - prefers-reduced-motion: renders one still frame.
//  - No WebGL: falls back to soft CSS blobs in the same colours.
// ============================================================================

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uPointer;
  uniform vec3 uBase;
  uniform vec3 uIndigo;
  uniform vec3 uSaffron;
  uniform vec3 uEmerald;

  vec3 hash3(vec2 p) {
    vec3 q = vec3(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)), dot(p, vec2(419.2, 371.9)));
    return fract(sin(q) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash3(i).x;
    float b = hash3(i + vec2(1.0, 0.0)).x;
    float c = hash3(i + vec2(0.0, 1.0)).x;
    float d = hash3(i + vec2(1.0, 1.0)).x;
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  // Two levels of domain warping = the "poured liquid" look.
  float field(vec2 p, float t) {
    vec2 q = vec2(fbm(p + vec2(0.0, t * 0.12)), fbm(p + vec2(5.2, 1.3) - t * 0.1));
    vec2 r = vec2(fbm(p + 3.5 * q + vec2(1.7, 9.2) + t * 0.08), fbm(p + 3.5 * q + vec2(8.3, 2.8)));
    return fbm(p + 3.0 * r);
  }

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = vUv;
    p.x *= aspect;

    // Cursor pull: a soft lens that drags the flow towards the pointer.
    vec2 m = uPointer;
    m.x *= aspect;
    vec2 toM = m - p;
    float pull = exp(-dot(toM, toM) * 5.0);
    p += toM * pull * 0.18;

    float t = uTime;
    vec2 sp = p * 1.6;
    float f = field(sp, t);

    // Gradient -> pseudo normal for a glossy liquid highlight.
    // Screen-space derivatives give the slope for free (no extra field() calls).
    vec2 grad = vec2(dFdx(f), dFdy(f)) * uResolution.y * 0.2;
    vec3 n = normalize(vec3(-grad, 1.0));
    vec3 light = normalize(vec3(-0.4, 0.6, 0.7));
    float spec = pow(max(dot(reflect(-light, n), vec3(0.0, 0.0, 1.0)), 0.0), 18.0);
    float shade = 0.9 + 0.1 * n.z;

    // Ink bands
    float inkI = smoothstep(0.40, 0.66, f);
    float inkS = smoothstep(0.44, 0.64, fbm(sp * 0.8 + vec2(f * 2.4, t * 0.05) + 7.3));
    float inkE = smoothstep(0.52, 0.72, fbm(sp * 1.2 - vec2(t * 0.04, f * 1.5) + 2.1));

    vec3 col = uBase;
    col = mix(col, uSaffron, inkS * 0.85);
    col = mix(col, uIndigo, inkI * 0.9);
    col = mix(col, uEmerald, inkE * 0.55 * (1.0 - inkI * 0.7));
    col *= shade;

    // Keep porcelain "milk" wherever the text sits: the left side on wide
    // screens, the top on tall (mobile) screens where the portrait sits below.
    float wide = smoothstep(0.45, 0.9, vUv.x);
    float tall = smoothstep(0.45, 0.08, vUv.y);
    float milk = mix(tall, wide, step(1.0, aspect));
    col = mix(uBase, col, milk);

    col += spec * 0.28 * milk;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const hexToVec3 = (hex: string) => {
  const n = parseInt(hex.replace("#", ""), 16);
  return new Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

export default function LiquidField({ className = "" }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ antialias: false, alpha: false, powerPreference: "low-power" });
    } catch {
      setWebglFailed(true);
      return;
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Render at ~half resolution: the liquid is soft, so the upscale is invisible
    // and the per-frame cost drops ~4x.
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2) * 0.5);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.setAttribute("aria-hidden", "true");
    host.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const uniforms = {
      uTime: { value: 0 },
      uResolution: { value: new Vector2(1, 1) },
      uPointer: { value: new Vector2(0.7, 0.5) },
      uBase: { value: hexToVec3("#f7f4ee") },
      uIndigo: { value: hexToVec3("#4b3fd8") },
      uSaffron: { value: hexToVec3("#e8a317") },
      uEmerald: { value: hexToVec3("#0b7559") },
    };
    const material = new ShaderMaterial({ vertexShader, fragmentShader, uniforms });
    const geometry = new PlaneGeometry(2, 2);
    scene.add(new Mesh(geometry, material));

    const resize = () => {
      const { width, height } = host.getBoundingClientRect();
      renderer.setSize(width, height, false);
      uniforms.uResolution.value.set(width, height);
      if (reduceMotion) renderer.render(scene, camera);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    // Pointer eases toward its target so the pull feels viscous.
    const target = new Vector2(0.7, 0.5);
    const onPointer = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      target.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height);
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(host);

    // ~30fps is plenty for slow liquid. If the GPU can't keep up during the
    // first second, stop animating and keep the last frame as a still image.
    const FRAME_MS = 1000 / 30;
    let frame = 0;
    let last = performance.now();
    let sampled = 0;
    let slowFrames = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (!visible || document.hidden) {
        last = now;
        return;
      }
      const elapsed = now - last;
      if (elapsed < FRAME_MS) return;
      last = now;

      if (sampled < 30) {
        sampled++;
        if (elapsed > 70) slowFrames++;
        if (slowFrames > 10) {
          cancelAnimationFrame(frame);
          return; // the still frame already on screen stays
        }
      }

      uniforms.uTime.value += Math.min(elapsed / 1000, 0.05) * 0.55;
      uniforms.uPointer.value.lerp(target, 0.08);
      renderer.render(scene, camera);
    };

    if (reduceMotion) {
      uniforms.uTime.value = 12;
      renderer.render(scene, camera);
    } else {
      frame = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointer);
      ro.disconnect();
      io.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div ref={hostRef} className={`relative overflow-hidden ${className}`}>
      {webglFailed && (
        <div aria-hidden="true" className="absolute inset-0">
          <div className="absolute -right-[10%] top-[5%] w-[60%] aspect-square rounded-full bg-indigo/40 blur-3xl animate-drift" />
          <div className="absolute right-[15%] bottom-0 w-[45%] aspect-square rounded-full bg-saffron/50 blur-3xl animate-drift [animation-delay:-6s]" />
          <div className="absolute right-[40%] top-[30%] w-[25%] aspect-square rounded-full bg-emerald/25 blur-3xl animate-drift [animation-delay:-12s]" />
        </div>
      )}
    </div>
  );
}
