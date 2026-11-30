"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/utils/cn";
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
    for (int i = 0; i < 5; i++) {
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
    float e = 0.02;
    float fx = field(sp + vec2(e, 0.0), t) - f;
    float fy = field(sp + vec2(0.0, e), t) - f;
    vec3 n = normalize(vec3(-fx / e, -fy / e, 2.2));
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
    // screens, the bottom on tall (mobile) screens where the portrait sits on top.
    float wide = smoothstep(0.45, 0.9, vUv.x);
    float tall = smoothstep(0.50, 0.92, vUv.y);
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
  const fallbackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const fallback = fallbackRef.current;
    if (!host) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ antialias: false, alpha: false, powerPreference: "low-power" });
    } catch {
      if (fallback) {
        fallback.hidden = false;
        fallback.style.display = "";
      }
      return;
    }

    if (fallback) {
      fallback.hidden = true;
      fallback.style.display = "none";
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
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

    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (!visible || document.hidden) {
        last = now;
        return;
      }
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      uniforms.uTime.value += dt * 0.55;
      uniforms.uPointer.value.lerp(target, 0.04);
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
    <div ref={hostRef} className={cn("relative overflow-hidden", className)}>
      <div ref={fallbackRef} aria-hidden="true" className="absolute inset-0">
        <div className="absolute -right-[10%] top-[5%] w-[60%] aspect-square rounded-full bg-indigo/40 blur-3xl motion-safe:animate-drift" />
        <div className="absolute right-[15%] bottom-0 w-[45%] aspect-square rounded-full bg-saffron/50 blur-3xl motion-safe:animate-drift [animation-delay:-6s]" />
        <div className="absolute right-[40%] top-[30%] w-[25%] aspect-square rounded-full bg-emerald/25 blur-3xl motion-safe:animate-drift [animation-delay:-12s]" />
      </div>
    </div>
  );
}
