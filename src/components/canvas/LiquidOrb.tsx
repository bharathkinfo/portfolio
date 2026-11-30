"use client";

import { useEffect, useRef } from "react";
import {
  ACESFilmicToneMapping,
  AmbientLight,
  Color,
  IcosahedronGeometry,
  Mesh,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  PointLight,
  Scene,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

// ============================================================================
// LIQUID ORB — a real 3D pearl-glass blob that slowly morphs, lit by three
// orbiting lights in the palette (indigo, saffron, emerald) and turning to
// follow the cursor. The surface is displaced on the GPU with simplex noise
// and its normals are rebuilt per vertex, so it reads as liquid, not a ball.
//  - Small canvas, capped DPR, ~30fps, pauses off-screen / hidden tab.
//  - Slow GPU in the first second → stops and keeps the still frame.
//  - prefers-reduced-motion → one still frame.
// ============================================================================

const NOISE = /* glsl */ `
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(
      i.z + vec4(0.0, i1.z, i2.z, 1.0)) +
      i.y + vec4(0.0, i1.y, i2.y, 1.0)) +
      i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  uniform float uTime;

  vec3 displaceOrb(vec3 p) {
    vec3 n = normalize(p);
    float d = 0.2 * snoise(n * 1.05 + vec3(0.0, uTime * 0.3, uTime * 0.18))
            + 0.025 * snoise(n * 2.3 - vec3(uTime * 0.4));
    return n * (1.0 + d);
  }
`;

export default function LiquidOrb({ className = "" }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch {
      return; // no WebGL: the portrait simply sits on the liquid background
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.setAttribute("aria-hidden", "true");
    host.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(35, 1, 0.1, 20);
    camera.position.set(0, 0, 5.2);

    // Soft studio reflections, generated once.
    const pmrem = new PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.55;

    const uniforms = { uTime: { value: 0 } };
    const material = new MeshPhysicalMaterial({
      color: new Color("#f3efff"),
      roughness: 0.12,
      metalness: 0.05,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      iridescence: 0.55,
      iridescenceIOR: 1.35,
      sheen: 0.4,
      sheenColor: new Color("#e8a317"),
    });
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = uniforms.uTime;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", `#include <common>\n${NOISE}`)
        .replace(
          "#include <beginnormal_vertex>",
          /* glsl */ `
          vec3 orbPos = displaceOrb(position);
          vec3 up = abs(normal.y) > 0.99 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
          vec3 tng = normalize(cross(normal, up));
          vec3 btg = normalize(cross(normal, tng));
          float eps = 0.012;
          vec3 pA = displaceOrb(position + tng * eps);
          vec3 pB = displaceOrb(position + btg * eps);
          vec3 objectNormal = normalize(cross(pA - orbPos, pB - orbPos));
          #ifdef USE_TANGENT
            vec3 objectTangent = vec3(tangent.xyz);
          #endif
          `
        )
        .replace("#include <begin_vertex>", "vec3 transformed = orbPos;");
    };

    const geometry = new IcosahedronGeometry(1, 40);
    const orb = new Mesh(geometry, material);
    scene.add(orb);

    scene.add(new AmbientLight(0xffffff, 0.35));
    const lights = [
      { color: "#4b3fd8", intensity: 26, radius: 2.6, speed: 0.35, phase: 0, y: 1.2 },
      { color: "#e8a317", intensity: 22, radius: 2.4, speed: -0.28, phase: 2.1, y: -1.0 },
      { color: "#0b7559", intensity: 14, radius: 2.8, speed: 0.22, phase: 4.2, y: 0.2 },
    ].map((cfg) => {
      const light = new PointLight(cfg.color, cfg.intensity, 10, 1.6);
      scene.add(light);
      return { light, ...cfg };
    });

    const placeLights = (t: number) => {
      for (const l of lights) {
        const a = l.phase + t * l.speed;
        l.light.position.set(Math.cos(a) * l.radius, l.y + Math.sin(a * 0.7) * 0.4, Math.sin(a) * l.radius + 1.2);
      }
    };

    const resize = () => {
      const { width, height } = host.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      if (reduceMotion) renderer.render(scene, camera);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    // Cursor → gentle turn toward the pointer
    const pointer = { x: 0, y: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(host);

    const FRAME_MS = 1000 / 30;
    let frame = 0;
    let last = performance.now();
    let sampled = 0;
    let slowFrames = 0;
    let t = 0;

    const draw = () => {
      uniforms.uTime.value = t;
      placeLights(t);
      orb.rotation.y += (pointer.x * 0.6 + t * 0.08 - orb.rotation.y) * 0.05;
      orb.rotation.x += (pointer.y * 0.4 - orb.rotation.x) * 0.05;
      renderer.render(scene, camera);
    };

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
          return;
        }
      }

      t += Math.min(elapsed / 1000, 0.05);
      draw();
    };

    if (reduceMotion) {
      t = 4;
      draw();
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
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={hostRef} className={className} />;
}
