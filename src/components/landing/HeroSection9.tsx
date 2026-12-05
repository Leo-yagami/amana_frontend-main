// import React, { useRef, useLayoutEffect, useEffect, useState, useMemo } from "react";
// import { Link, useLocation } from "react-router-dom";
// import { useTranslation } from "react-i18next";
// import { useLenis } from "lenis/react";
// import { ArrowRight } from "lucide-react";
// import gsap from "gsap";
// import { ScrollTrigger } from "gsap/ScrollTrigger";
// import * as THREE from "three";
// import { useAnimationCoordinator, type AnimationMode } from "@/components/AnimationCoordinator";
// import { heroApi } from "@/services/api.service";
// import type { HeroStats } from "@/types/api";

// function parseHsl(hslStr: string): [number, number, number] {
//   if (!hslStr) return [0, 0, 0];
//   const parts = hslStr.trim().split(/[\s,]+/);
//   const h = parseFloat(parts[0]) / 360;
//   const s = parseFloat(parts[1]) / 100;
//   const l = parseFloat(parts[2]) / 100;

//   if (isNaN(h) || isNaN(s) || isNaN(l)) return [0, 0, 0];

//   const hue2rgb = (p: number, q: number, t: number) => {
//     if (t < 0) t += 1;
//     if (t > 1) t -= 1;
//     if (t < 1 / 6) return p + (q - p) * 6 * t;
//     if (t < 1 / 2) return q;
//     if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
//     return p;
//   };

//   if (s === 0) return [l, l, l];
//   const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
//   const p = 2 * l - q;
//   return [
//     hue2rgb(p, q, h + 1 / 3),
//     hue2rgb(p, q, h),
//     hue2rgb(p, q, h - 1 / 3),
//   ];
// }

// function isDarkMode(): boolean {
//   return document.documentElement.classList.contains("dark");
// }

// // ============================================================================
// // MOBILE (THREE.JS) SHADERS (From HeroSection8)
// // ============================================================================

// const vertexShaderMobile = `
//   void main() {
//     gl_Position = vec4(position, 1.0);
//   }
// `;

// const fragmentShaderMobile = `
//   precision highp float;
//   uniform vec2 u_res;
//   uniform vec2 u_mouse;
//   uniform float u_scroll;
//   uniform float u_time;
//   uniform float u_dark;
//   uniform vec3 u_c1;
//   uniform vec3 u_c2;
//   uniform float u_platform;

// float hash(vec2 p) {
//   vec3 p3 = fract(vec3(p.xyx) * 0.1031);
//   p3 += dot(p3, p3.yzx + 33.33);
//   return fract((p3.x + p3.y) * p3.z);
// }

//   vec2 voronoi(vec2 x) {
//     vec2 n = floor(x);
//     vec2 f = fract(x);
//     float md = 8.0;
//     vec2 mr = vec2(8.0);
//     for (int j = -1; j <= 1; j++) {
//       for (int i = -1; i <= 1; i++) {
//         vec2 g = vec2(float(i), float(j));
//         vec2 o = hash(n + g) * vec2(0.5) + vec2(0.25);
//         vec2 r = g + o - f;
//         float d = dot(r, r);
//         if (d < md) {
//           md = d;
//           mr = r;
//         }
//       }
//     }
//     return vec2(sqrt(md), hash(n + mr));
//   }

//   float organicWarp(vec2 p, float t) {
//     float warp = sin(p.x * 3.5 + t * 0.8) * 0.25;
//     warp += sin(p.y * 2.8 - t * 0.6) * 0.2;
//     warp += sin((p.x + p.y) * 2.2 + t * 0.9) * 0.18;
//     return warp;
//   }

//   void main() {
//     vec2 st = gl_FragCoord.xy / u_res.y;
//     float zoom = u_res.x < u_res.y ? 1.5 : 1.0;
//     st *= zoom;
//     st -= 0.5 * vec2(u_res.x / u_res.y * zoom, zoom);

//     float t = mod(u_time, 1000.0) * 0.15;
//     vec2 mouseWarp = (u_mouse - 0.5) * 0.12;
//     float scrollDrift = u_scroll * 0.25;

//     vec2 v1 = voronoi(st * 2.5 + t * 0.4 + mouseWarp);
//     vec2 v2 = voronoi(st * 4.2 + t * 0.6 - mouseWarp * 0.5 + vec2(0.0, scrollDrift * 0.3));
    
//     float warp = organicWarp(st + v1 * 0.5, t);
//     float pattern = v1.x * 0.6 + v2.x * 0.4;
//     pattern += warp * 0.35;
//     pattern = smoothstep(0.2, 0.8, pattern);

//     vec3 colDark = mix(u_c1 * 0.7, u_c1 * 1.3, pattern) + u_c2 * pow(pattern, 2.5) * 0.55;
//     float alphaDark = 0.35 * pattern + u_platform * 0.05;

//     // Softer light‑mode colors – lower the multipliers and reduce opacity for a subtle overlay
//     vec3 colLight = mix(u_c2 * 0.5, u_c2 * 1.0, pattern) + u_c1 * pow(pattern, 2.0) * 0.3;
//     float alphaLight = 0.18 * mix(0.4, 0.8, pattern);

//     vec3 col = mix(colLight, colDark, u_dark);
//     float alpha = mix(alphaLight, alphaDark, u_dark);

//     gl_FragColor = vec4(col * alpha, alpha);
//   }
// `;

// // ============================================================================
// // DESKTOP (RAW WEBGL) SHADERS (From HeroSection5)
// // ============================================================================

// const VERT_SRC_DESKTOP = `
// attribute vec2 a_pos;
// void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
// `;

// const FRAG_SRC_DESKTOP = `
// precision highp float;

// uniform vec2 u_res;
// uniform vec2 u_mouse;
// uniform float u_scroll;
// uniform float u_time;
// uniform float u_dark;
// uniform vec3 u_c1;
// uniform vec3 u_c2;
// uniform float u_platform;

// const float ROT_SIN = 0.479425538604;
// const float ROT_COS = 0.877582561890;

// float hash(vec2 p) {
//   return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
// }

// float noise(vec2 p) {
//   vec2 i = floor(p);
//   vec2 f = fract(p);
//   vec2 u = f * f * (3.0 - 2.0 * f);
//   return mix(
//     mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
//     mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
//     u.y
//   );
// }

// float fbm(vec2 p) {
//   float v = 0.0;
//   float a = 1.0;
  
//   v += a * noise(p);
//   float px = p.x * ROT_COS - p.y * ROT_SIN;
//   float py = p.x * ROT_SIN + p.y * ROT_COS;
//   p = vec2(px, py) * 2.1 + vec2(100.0);
//   a *= 0.5;
  
//   v += a * noise(p);
//   px = p.x * ROT_COS - p.y * ROT_SIN;
//   py = p.x * ROT_SIN + p.y * ROT_COS;
//   p = vec2(px, py) * 2.1 + vec2(100.0);
//   a *= 0.5;
  
//   v += a * noise(p);
  
//   return v / 1.75;
// }

// void main() {
//   vec2 st = gl_FragCoord.xy / u_res.y;
//   float zoom = u_res.x < u_res.y ? 1.5 : 1.0;
//   st *= zoom;
//   st -= 0.5 * vec2(u_res.x / u_res.y * zoom, zoom);

//   float t = u_time * 0.04;
//   vec2 mouseWarp = (u_mouse - 0.5) * 0.12;
//   float scrollDrift = u_scroll * 0.22;

//   vec2 q = vec2(
//     fbm(st + t + mouseWarp + vec2(0.0, scrollDrift * 0.3)),
//     fbm(st + vec2(5.20, 1.30) + t + mouseWarp + vec2(0.0, scrollDrift * 0.3))
//   );

//   float f = fbm(st + 0.7 * q + vec2(0.0, scrollDrift * 0.5) + t * 0.6);
//   float fc = smoothstep(0.30, 0.70, f);

//   vec3 colDark = mix(u_c1 * 0.62, u_c1 * 1.18, f) + u_c2 * pow(f, 3.0) * 0.48;
//   float alphaDark = 0.26 * f + u_platform * 0.045;

//   // Softer desktop light‑mode coloration – keep detail but lower contrast
//   vec3 colLight = mix(u_c1 * 0.4, u_c1 * 0.9, fc) + u_c2 * pow(fc, 3.0) * 0.4;
//   float alphaLight = 0.18 * mix(0.3, 0.8, fc);

//   vec3 col = mix(colLight, colDark, u_dark);
//   float alpha = mix(alphaLight, alphaDark, u_dark);

//   gl_FragColor = vec4(col * alpha, alpha);
// }
// `;


// // ============================================================================
// // HELPERS
// // ============================================================================

// const isMobile = () => {
//   return window.innerWidth < 768 || 
//          typeof window.ontouchstart !== 'undefined' ||
//          navigator.maxTouchPoints > 0;
// };


// // ============================================================================
// // MOBILE HOOK (THREE.JS)
// // ============================================================================

// function useThreeShaderBackground(
//   canvasRef: React.RefObject<HTMLCanvasElement>,
//   scrollProgressRef: React.MutableRefObject<number>
// ) {
//   useEffect(() => {
//     const canvas = canvasRef.current;
//     if (!canvas) return;

//     const scene = new THREE.Scene();
//     const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 1000);
//     camera.position.z = 1;

//     const renderer = new THREE.WebGLRenderer({
//       canvas,
//       alpha: true,
//       antialias: false,
//       powerPreference: "high-performance",
//     });

//     // renderer.setClearColor(0x000000, 0);
//     // renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

//     // const handleResize = () => {
//     //   const width = canvas.clientWidth;
//     //   const height = canvas.clientHeight;
//     //   renderer.setSize(width, height);
//     // };
//     // handleResize();
//     // window.addEventListener("resize", handleResize);

//     // shader render login/signup fix: diff 1
//     renderer.setClearColor(0x000000, 0);
//     renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

//     const handleResize = () => {
//       const width = canvas.clientWidth;
//       const height = canvas.clientHeight;
//       renderer.setSize(width, height);
//     };
//     handleResize();

//     // ResizeObserver instead of window "resize" — this is what the desktop
//     // hook already uses, and it's the correct tool here. A native window
//     // resize event only fires on actual viewport dimension changes; it does
//     // NOT fire when a CSS transition, GSAP timeline, or a parent toggling
//     // visibility (e.g. the preloader finishing and revealing the hero)
//     // changes THIS element's layout box size. On a cold page load — no
//     // prior layout to fall back on, unlike a reload — the canvas's
//     // clientWidth/clientHeight can be read here before the hero section's
//     // true height has settled (e.g. if it mounts underneath a still-
//     // animating preloader), and since handleResize only ever runs once at
//     // mount, that wrong size sticks permanently: the classic "half the
//     // page, fixed by reload" signature. ResizeObserver catches every real
//     // layout-box change regardless of what caused it, so it self-corrects
//     // once the preloader's animation finishes and the hero settles into
//     // its final size — no reload needed.
//     const ro = new ResizeObserver(handleResize);
//     ro.observe(canvas);


//     const uniforms = {
//       u_res: { value: new THREE.Vector2(canvas.clientWidth, canvas.clientHeight) },
//       u_mouse: { value: new THREE.Vector2(0.5, 0.5) },
//       u_scroll: { value: 0.0 },
//       u_time: { value: 0.0 },
//       u_dark: { value: isDarkMode() ? 1.0 : 0.0 },
//       u_c1: { value: new THREE.Color(0x06b6d4) },
//       u_c2: { value: new THREE.Color(0xf59e0b) },
//       u_platform: { value: 0.0 },
//     };

//     const material = new THREE.ShaderMaterial({
//       vertexShader: vertexShaderMobile,
//       fragmentShader: fragmentShaderMobile,
//       uniforms,
//       transparent: true,
//       blending: THREE.NormalBlending,
//     });

//     const geometry = new THREE.PlaneGeometry(2, 2);
//     const mesh = new THREE.Mesh(geometry, material);
//     scene.add(mesh);

//     const updateColors = () => {
//       const isDark = isDarkMode();
//       uniforms.u_dark.value = isDark ? 1.0 : 0.0;

//       const useBrand = !isMobile() || isDark;
//       const c1Var = useBrand ? "--primary" : "--foreground";
//       const c2Var = useBrand ? "--accent" : "--muted-foreground";

//       const rawC1 = getComputedStyle(document.documentElement)
//         .getPropertyValue(c1Var)
//         .trim();
//       const rawC2 = getComputedStyle(document.documentElement)
//         .getPropertyValue(c2Var)
//         .trim();

//       if (!rawC1 || !rawC2) return false;

//       const [r1, g1, b1] = parseHsl(rawC1);
//       uniforms.u_c1.value.setRGB(r1, g1, b1);

//       const [r2, g2, b2] = parseHsl(rawC2);
//       uniforms.u_c2.value.setRGB(r2, g2, b2);

//       return true;
//     };

//     let colorsResolved = updateColors();
//     if (!colorsResolved) {
//       let attempts = 0;
//       const retryColors = () => {
//         attempts += 1;
//         colorsResolved = updateColors();
//         if (!colorsResolved && attempts < 30) {
//           requestAnimationFrame(retryColors);
//         }
//       };
//       requestAnimationFrame(retryColors);
//     }

//     const mouseTarget = { x: 0.5, y: 0.5 };
//     const mouseCurrent = { x: 0.5, y: 0.5 };
//     const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

//     const onMouseMove = (e: MouseEvent) => {
//       const rect = canvas.getBoundingClientRect();
//       mouseTarget.x = (e.clientX - rect.left) / rect.width;
//       mouseTarget.y = (e.clientY - rect.top) / rect.height;
//     };

//     const onTouchMove = (e: TouchEvent) => {
//       const touch = e.touches[0];
//       if (!touch) return;
//       const rect = canvas.getBoundingClientRect();
//       mouseTarget.x = (touch.clientX - rect.left) / rect.width;
//       mouseTarget.y = (touch.clientY - rect.top) / rect.height;
//     };

//     window.addEventListener("mousemove", onMouseMove, { passive: true });
//     window.addEventListener("touchmove", onTouchMove, { passive: true });

//     let animationId: number;
//     let startTime = performance.now();
//     let isVisible = true;
//     let lastPauseTime = 0;
//     let menuOpen = false;

//     // const onMenuToggle = (e: Event) => {
//     //   const open = (e as CustomEvent).detail?.open;
//     //   menuOpen = !!open;
//     //   if (menuOpen) {
//     //     // Pause rendering so GPU is free for menu animation
//     //     cancelAnimationFrame(animationId);
//     //   } else if (isVisible) {
//     //     // Resume rendering
//     //     animationId = requestAnimationFrame(animate);
//     //   }
//     // };
//     // window.addEventListener("navmenu:toggle", onMenuToggle);

//     // Diff 7
//     // const onMenuToggle = (e: Event) => {
//     //   const open = (e as CustomEvent).detail?.open;
//     //   menuOpen = !!open;
//     //   if (menuOpen) {
//     //     // Pause rendering so GPU is free for menu animation
//     //     cancelAnimationFrame(animationId);
//     //     // Drop the backing-store resolution while the canvas isn't the
//     //     // interactive focus anyway. A stale 2-3x DPR framebuffer still
//     //     // occupies GPU memory bandwidth even while paused, and that
//     //     // bandwidth contention is what causes dropped frames on the
//     //     // clip-path wipe on mobile GPUs (Adreno/Mali especially).
//     //     renderer.setPixelRatio(1);
//     //   } else {
//     //     renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
//     //     if (isVisible) {
//     //       // Resume rendering
//     //       animationId = requestAnimationFrame(animate);
//     //     }
//     //   }
//     // };
//     // window.addEventListener("navmenu:toggle", onMenuToggle);

//     //Diff 7(modified)
//     const onMenuToggle = (e: Event) => {
//       const detail = (e as CustomEvent).detail ?? {};
//       const open = !!detail.open;
//       const settled = !!detail.settled;
//       menuOpen = open;
//       if (open && settled) {
//         // Menu open AND its wipe animation has finished — canvas is fully
//         // covered now, so this is the safe moment to drop pixel ratio.
//         renderer.setPixelRatio(1);
//         return;
//       }
//       if (open) {
//         // Menu just started opening — pause only, no pixelRatio touch yet.
//         cancelAnimationFrame(animationId);
//         return;
//       }
//       // Closing / closed
//       renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
//       if (isVisible) {
//         animationId = requestAnimationFrame(animate);
//       }
//     };
//     window.addEventListener("navmenu:toggle", onMenuToggle);


//     const animate = (now: number) => {
//       if (!isVisible || menuOpen) return;
//       const elapsed = (now - startTime) / 1000;

//       mouseCurrent.x = lerp(mouseCurrent.x, mouseTarget.x, 0.018);
//       mouseCurrent.y = lerp(mouseCurrent.y, mouseTarget.y, 0.018);

//       uniforms.u_time.value = elapsed;
//       uniforms.u_mouse.value.set(mouseCurrent.x, mouseCurrent.y);
//       uniforms.u_scroll.value = scrollProgressRef.current;
//       uniforms.u_res.value.set(canvas.clientWidth, canvas.clientHeight);

//       const isDark = isDarkMode();
//       if (uniforms.u_dark.value !== (isDark ? 1.0 : 0.0)) {
//         uniforms.u_dark.value = isDark ? 1.0 : 0.0;
//         updateColors();
//       }
//       if (!colorsResolved) {
//         colorsResolved = updateColors();
//       }

//       renderer.render(scene, camera);
//       animationId = requestAnimationFrame(animate);
//     };

//     const observer = new IntersectionObserver((entries) => {
//       const entry = entries[0];
//       if (entry.isIntersecting) {
//         if (!isVisible) {
//           isVisible = true;
//           // Compensate for time spent paused so shader doesn't jump
//           if (lastPauseTime > 0) {
//             startTime += performance.now() - lastPauseTime;
//           }
//           animationId = requestAnimationFrame(animate);
//         }
//       } else {
//         if (isVisible) {
//           isVisible = false;
//           lastPauseTime = performance.now();
//           cancelAnimationFrame(animationId);
//         }
//       }
//     });
//     observer.observe(canvas);

//     animationId = requestAnimationFrame(animate);

//     // return () => {
//     //   observer.disconnect();
//     //   cancelAnimationFrame(animationId);
//     //   window.removeEventListener("resize", handleResize);
//     //   window.removeEventListener("mousemove", onMouseMove);
//     //   window.removeEventListener("touchmove", onTouchMove);
//     //   window.removeEventListener("navmenu:toggle", onMenuToggle);
//     //   geometry.dispose();
//     //   material.dispose();
//     //   renderer.dispose();
//     //   renderer.forceContextLoss();
//     // };

//     // shader render login/signup fix: diff 2
//     return () => {
//       observer.disconnect();
//       ro.disconnect();
//       cancelAnimationFrame(animationId);
//       window.removeEventListener("mousemove", onMouseMove);
//       window.removeEventListener("touchmove", onTouchMove);
//       window.removeEventListener("navmenu:toggle", onMenuToggle);
//       geometry.dispose();
//       material.dispose();
//       renderer.dispose();
//       renderer.forceContextLoss();
//     };
//   }, [canvasRef, scrollProgressRef]);
// }


// // ============================================================================
// // DESKTOP HOOK (RAW WEBGL)
// // ============================================================================

// function useRawShaderBackground(
//   canvasRef: React.RefObject<HTMLCanvasElement>,
//   scrollProgressRef: React.MutableRefObject<number>
// ) {
//   useEffect(() => {
//     const canvas = canvasRef.current;
//     if (!canvas) return;

//     const gl = canvas.getContext("webgl", {
//       alpha: true,
//       premultipliedAlpha: true,
//       antialias: false,
//       powerPreference: "high-performance",
//     });
    
//     if (!gl) {
//       const gl2 = canvas.getContext("webgl", { alpha: false, antialias: false });
//       if (!gl2) return;
//     }

//     const compile = (type: number, src: string) => {
//       const sh = gl.createShader(type)!;
//       gl.shaderSource(sh, src);
//       gl.compileShader(sh);
//       if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
//         console.warn("[shader]", gl.getShaderInfoLog(sh));
//       }
//       return sh;
//     };

//     const prog = gl.createProgram()!;
//     gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT_SRC_DESKTOP));
//     gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG_SRC_DESKTOP));
//     gl.linkProgram(prog);
//     gl.useProgram(prog);

//     const buf = gl.createBuffer();
//     gl.bindBuffer(gl.ARRAY_BUFFER, buf);
//     gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
//     const aPos = gl.getAttribLocation(prog, "a_pos");
//     gl.enableVertexAttribArray(aPos);
//     gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

//     const uRes = gl.getUniformLocation(prog, "u_res");
//     const uMouse = gl.getUniformLocation(prog, "u_mouse");
//     const uScroll = gl.getUniformLocation(prog, "u_scroll");
//     const uTime = gl.getUniformLocation(prog, "u_time");
//     const uDark = gl.getUniformLocation(prog, "u_dark");
//     const uC1 = gl.getUniformLocation(prog, "u_c1");
//     const uC2 = gl.getUniformLocation(prog, "u_c2");

//     // const getScale = () => {
//     //   const dpr = window.devicePixelRatio || 1;
//     //   const width = window.screen.width;
//     //   if (dpr >= 3 || width > 1200) return 0.5;
//     //   if (dpr >= 2) return 0.35;
//     //   return 0.25;
//     // };
    
//     //Diff 8
//     const getScale = () => {
//       // While the mobile/desktop menu overlay is animating, drop to the
//       // lowest tier regardless of DPR — same rationale as the Three.js
//       // pixelRatio drop above: less backing-store memory bandwidth
//       // contending with the compositor during the clip-path wipe.
//       if (menuOpenForScale) return 0.15;
//       const dpr = window.devicePixelRatio || 1;
//       const width = window.screen.width;
//       if (dpr >= 3 || width > 1200) return 0.5;
//       if (dpr >= 2) return 0.35;
//       return 0.25;
//     }; 

//     // const resize = () => {
//     //   if (!canvas) return;
//     //   const SCALE = getScale();
//     //   canvas.width = Math.floor(canvas.clientWidth * SCALE);
//     //   canvas.height = Math.floor(canvas.clientHeight * SCALE);
//     //   gl.viewport(0, 0, canvas.width, canvas.height);
//     // };

//     // Diff 8
//     let menuOpenForScale = false;

//     const resize = () => {
//       if (!canvas) return;
//       const SCALE = getScale();
//       canvas.width = Math.floor(canvas.clientWidth * SCALE);
//       canvas.height = Math.floor(canvas.clientHeight * SCALE);
//       gl.viewport(0, 0, canvas.width, canvas.height);
//     };

//     resize();
//     const ro = new ResizeObserver(resize);
//     ro.observe(canvas);

//     const mouseTarget = { x: 0.5, y: 0.5 };
//     const mouseCurrent = { x: 0.5, y: 0.5 };
//     const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

//     const onMouseMove = (e: MouseEvent) => {
//       const rect = canvas.getBoundingClientRect();
//       mouseTarget.x = (e.clientX - rect.left) / rect.width;
//       mouseTarget.y = (e.clientY - rect.top) / rect.height;
//     };
//     window.addEventListener("mousemove", onMouseMove, { passive: true });
//     window.addEventListener("touchmove", (e: TouchEvent) => {
//       const touch = e.touches[0];
//       if (!touch) return;
//       const rect = canvas.getBoundingClientRect();
//       mouseTarget.x = (touch.clientX - rect.left) / rect.width;
//       mouseTarget.y = (touch.clientY - rect.top) / rect.height;
//     }, { passive: true });

//     let cachedDark = isDarkMode();
//     let hasFoundValidColors = false;
//     let cachedC1: [number, number, number] = [0, 0, 0];
//     let cachedC2: [number, number, number] = [0, 0, 0];

//     const updateColors = () => {
//       cachedDark = isDarkMode();
//       // For desktop dark mode, we keep the vibrant Green/Amber (--primary/--accent).
//       // For desktop light mode, let's try a fresh Blue/Teal mix (--info/--primary)
//       // that looks beautiful and highly visible against the warm cream background.
//       const c1Var = cachedDark ? "--primary" : "--info";
//       const c2Var = cachedDark ? "--accent" : "--primary";
//       const rawC1 = getComputedStyle(document.documentElement).getPropertyValue(c1Var).trim();
//       const rawC2 = getComputedStyle(document.documentElement).getPropertyValue(c2Var).trim();

//       if (rawC1 && rawC2) {
//         hasFoundValidColors = true;
//         cachedC1 = parseHsl(rawC1);
//         cachedC2 = parseHsl(rawC2);
//       }
//     };

//     updateColors();

//     let rafId: number;
//     let isVisible = true;
//     let menuOpen = false;

//     // const onMenuToggle = (e: Event) => {
//     //   const open = (e as CustomEvent).detail?.open;
//     //   menuOpen = !!open;
//     //   if (menuOpen) {
//     //     cancelAnimationFrame(rafId);
//     //   } else if (isVisible) {
//     //     rafId = requestAnimationFrame(render);
//     //   }
//     // };
//     // window.addEventListener("navmenu:toggle", onMenuToggle);

//     // Diff 8
//     const onMenuToggle = (e: Event) => {
//       const open = (e as CustomEvent).detail?.open;
//       menuOpen = !!open;
//       menuOpenForScale = menuOpen;
//       if (menuOpen) {
//         cancelAnimationFrame(rafId);
//         resize(); // apply the low-scale tier immediately, even while paused
//       } else {
//         resize(); // restore full scale on close
//         if (isVisible) {
//           rafId = requestAnimationFrame(render);
//         }
//       }
//     };
//     window.addEventListener("navmenu:toggle", onMenuToggle);

//     const render = (now: number) => {
//       if (!isVisible || menuOpen) return;
      
//       const expectedW = Math.floor(canvas.clientWidth * getScale());
//       const expectedH = Math.floor(canvas.clientHeight * getScale());
//       if (canvas.width !== expectedW || canvas.height !== expectedH) {
//         resize();
//       }

//       const currentDark = isDarkMode();
//       if (!hasFoundValidColors || currentDark !== cachedDark) {
//         updateColors();
//       }

//       const t = now * 0.001;

//       mouseCurrent.x = lerp(mouseCurrent.x, mouseTarget.x, 0.018);
//       mouseCurrent.y = lerp(mouseCurrent.y, mouseTarget.y, 0.018);

//       gl.clearColor(0, 0, 0, 0);
//       gl.clear(gl.COLOR_BUFFER_BIT);

//       gl.uniform2f(uRes, canvas.width, canvas.height);
//       gl.uniform2f(uMouse, mouseCurrent.x, mouseCurrent.y);
//       gl.uniform1f(uScroll, scrollProgressRef.current);
//       gl.uniform1f(uTime, t);
//       gl.uniform1f(uDark, cachedDark ? 1.0 : 0.0);
//       gl.uniform3fv(uC1, cachedC1);
//       gl.uniform3fv(uC2, cachedC2);

//       gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
//       rafId = requestAnimationFrame(render);
//     };

//     const observer = new IntersectionObserver((entries) => {
//       if (entries[0].isIntersecting) {
//         if (!isVisible) {
//           isVisible = true;
//           rafId = requestAnimationFrame(render);
//         }
//       } else {
//         if (isVisible) {
//           isVisible = false;
//           cancelAnimationFrame(rafId);
//         }
//       }
//     });
//     observer.observe(canvas);

//     rafId = requestAnimationFrame(render);

//     return () => {
//       observer.disconnect();
//       cancelAnimationFrame(rafId);
//       window.removeEventListener("mousemove", onMouseMove);
//       window.removeEventListener("navmenu:toggle", onMenuToggle);
//       ro.disconnect();
//       gl.deleteProgram(prog);
//       gl.deleteBuffer(buf);
      
//       const ext = gl.getExtension("WEBGL_lose_context");
//       if (ext) ext.loseContext();
//     };
//   }, [canvasRef, scrollProgressRef]);
// }

// function MobileBackground({ scrollProgressRef }: { scrollProgressRef: React.MutableRefObject<number> }) {
//   const canvasRef = useRef<HTMLCanvasElement>(null);
//   useThreeShaderBackground(canvasRef, scrollProgressRef);
//   return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 0 }} />;
// }

// function DesktopBackground({ scrollProgressRef }: { scrollProgressRef: React.MutableRefObject<number> }) {
//   const canvasRef = useRef<HTMLCanvasElement>(null);
//   useRawShaderBackground(canvasRef, scrollProgressRef);
//   return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 0 }} />;
// }


// // ============================================================================
// // COMPONENTS
// // ============================================================================

// function CounterCard({
//   item,
//   active,
//   index,
// }: {
//   item: {
//     value: number;
//     labelKey: string;
//     label: string;
//     sublabelKey: string;
//     sublabel: string;
//   };
//   active: boolean;
//   index: number;
// }) {
//   const { t } = useTranslation();
//   const count = useCountUp(item.value, 1.4 + index * 0.2, active);
//   const label = t(item.labelKey, item.label);
//   const sublabel = t(item.sublabelKey, item.sublabel);
//   return (
//     <div className="border-l border-border/60 pl-4 py-1">
//       <div className="font-display font-black text-[clamp(1.6rem,3.5vw,2.6rem)] leading-none tabular-nums text-foreground">
//         {count}
//         {item.label === "ETB (K)" && "K"}
//       </div>
//       <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground mt-1">
//         {label}
//         <span className="block text-muted-foreground/50 tracking-[0.1em] normal-case font-sans text-[10px] mt-0.5">
//           {sublabel}
//         </span>
//       </div>
//     </div>
//   );
// }

// function useCountUp(target: number, duration = 1.6, start = false) {
//   const [count, setCount] = useState(0);
//   useEffect(() => {
//     if (!start) return;
//     const startTime = performance.now();
//     const raf = (now: number) => {
//       const elapsed = (now - startTime) / 1000;
//       const t = Math.min(elapsed / duration, 1);
//       const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
//       setCount(Math.round(eased * target));
//       if (t < 1) requestAnimationFrame(raf);
//     };
//     requestAnimationFrame(raf);
//   }, [start, target, duration]);
//   return count;
// }

// function MaskedWords({
//   text,
//   className,
//   wordRefs,
// }: {
//   text: string;
//   className: string;
//   wordRefs: React.MutableRefObject<HTMLSpanElement[]>;
// }) {
//   const words = text.split(" ");
//   return (
//     <span className="block">
//       {words.map((word, idx) => (
//         <span key={idx} className="inline-block overflow-hidden align-top">
//           <span
//             ref={(el) => {
//               if (el) wordRefs.current[idx] = el;
//             }}
//             className={`inline-block will-change-transform ${className}`}
//           >
//             {word}
//             {idx < words.length - 1 ? "\u00A0" : ""}
//           </span>
//         </span>
//       ))}
//     </span>
//   );
// }

// const CACHE_KEY = "amana_hero_stats_cache_v1";
// const SEEN_KEY = "amana_hero_stats_seen";
// const STALE_MS = 5 * 60 * 1000;

// const readStatsCache = (): { data: HeroStats; cachedAt: number } | null => {
//   try {
//     const raw = localStorage.getItem(CACHE_KEY);
//     if (!raw) return null;
//     const parsed = JSON.parse(raw);
//     if (!parsed?.data?.counters || !parsed?.data?.progress || !parsed?.data?.ticker)
//       return null;
//     return parsed;
//   } catch {
//     return null;
//   }
// };

// const writeStatsCache = (data: HeroStats) => {
//   try {
//     localStorage.setItem(CACHE_KEY, JSON.stringify({ data, cachedAt: Date.now() }));
//     sessionStorage.setItem(SEEN_KEY, "1");
//   } catch {
//     /* ignore */
//   }
// };

// export default function HeroSection() {
//   const { t } = useTranslation();
//   const lenis = useLenis();
//   const { registerAnimation, heroStats: coordinatorStats } = useAnimationCoordinator();

//   const hasSeenBefore = (() => {
//     try {
//       return sessionStorage.getItem(SEEN_KEY) === "1";
//     } catch {
//       return false;
//     }
//   })();

//   const [heroStats, setHeroStats] = useState<HeroStats | null>(() => {
//     const cached = readStatsCache();
//     return cached?.data ?? null;
//   });

//   useEffect(() => {
//     if (coordinatorStats) {
//       setHeroStats(coordinatorStats);
//       writeStatsCache(coordinatorStats);
//     }
//   }, [coordinatorStats]);

//   useEffect(() => {
//     if (coordinatorStats) return;
//     const cached = readStatsCache();
//     const isFresh = cached && Date.now() - cached.cachedAt < STALE_MS;
//     if (isFresh) return;
//     if (hasSeenBefore && cached) return;

//     heroApi
//       .getStats()
//       .then((res) => {
//         setHeroStats(res.data);
//         writeStatsCache(res.data);
//       })
//       .catch((err) => console.warn("Hero stats fetch failed:", err));
//   }, [coordinatorStats, hasSeenBefore, heroStats]);

//   const TICKER_ITEMS = useMemo(() => {
//     if (!heroStats) return [];
//     const glyphs = ["ቤተሰቦች", "ምሕረት", "ተስፋ", "ሰላም", "ፍቅር", "አሚን"];

//     function pickGlyph() {
//       return glyphs[Math.floor(Math.random() * glyphs.length)];
//     }

//     const items: string[] = [];

//     heroStats.ticker.donations?.forEach((d) => {
//       items.push(
//         t("ticker.donation", "{{name}} · ETB {{amount}}", {
//           name: d.donorName?.split(" ")[0] || t("ticker.someone", "Someone"),
//           amount: d.etbEquivalent.toLocaleString(),
//         })
//       );
//       items.push(pickGlyph());
//     });

//     heroStats.ticker.support?.forEach((s) => {
//       const typeLabel = t(`ticker.supportType.${s.supportType}`, s.supportType);
//       items.push(
//         t("ticker.support", "{{type}} delivered — {{family}}", {
//           type: typeLabel,
//           family: s.familyCode || t("ticker.aFamily", "a family"),
//         })
//       );
//       items.push(pickGlyph());
//     });

//     if (heroStats.ticker.aggregates.raisedThisMonth > 0) {
//       items.push(
//         t("ticker.raisedThisMonth", "ETB {{amount}} raised this month", {
//           amount: heroStats.ticker.aggregates.raisedThisMonth.toLocaleString(),
//         })
//       );
//       items.push(pickGlyph());
//     }

//     if (heroStats.ticker.aggregates.urgentFamilies > 0) {
//       items.push(
//         t("ticker.urgentFamilies", "{{count}} families need urgent support", {
//           count: heroStats.ticker.aggregates.urgentFamilies,
//         })
//       );
//       items.push(pickGlyph());
//     }

//     if (heroStats.ticker.aggregates.totalDonors) {
//       items.push(
//         t("ticker.donorCount", "{{count}} donors registered", {
//           count: heroStats.ticker.aggregates.totalDonors,
//         })
//       );
//       items.push(pickGlyph());
//     }

//     items.push(t("ticker.dispatch", "Live dispatch — Addis Ababa"));
//     items.push(...glyphs);

//     return items;
//   }, [heroStats, t]);

//   const COUNTER_TARGETS = useMemo(() => {
//     if (!heroStats) return [];
//     return [
//       {
//         value: heroStats.counters.familiesSupported,
//         labelKey: "hero.counters.families",
//         label: "Families",
//         sublabelKey: "hero.counters.familiesSub",
//         sublabel: "directly supported",
//       },
//       {
//         value: heroStats.counters.eventsThisYear,
//         labelKey: "hero.counters.events",
//         label: "Events",
//         sublabelKey: "hero.counters.eventsSub",
//         sublabel: "this year",
//       },
//       {
//         value: Math.round(heroStats.counters.raisedEtb / 1000),
//         labelKey: "hero.counters.raised",
//         label: "ETB (K)",
//         sublabelKey: "hero.counters.raisedSub",
//         sublabel: "raised to date",
//       },
//     ];
//   }, [heroStats]);

//   const sectionRef = useRef<HTMLElement>(null);
//   const tickerWrapperRef = useRef<HTMLDivElement>(null);
//   const scrollProgressRef = useRef<number>(0);
//   const [isMobileDevice] = useState(() => isMobile());

//   // useEffect(() => {
//   //   gsap.registerPlugin(ScrollTrigger);
//   //   const section = sectionRef.current;
//   //   if (!section) return;
//   //   const st = ScrollTrigger.create({
//   //     trigger: section,
//   //     start: "top top",
//   //     end: "bottom top",
//   //     onUpdate: (self) => {
//   //       scrollProgressRef.current = self.progress;
//   //     },
//   //   });
//   //   return () => st.kill();
//   // }, []);

//   // hotfix 2 diff
//   // const tickerSectionVisibleRef = useRef(true);

//   // hotfix stutter diff 6
//   const tickerSectionVisibleRef = useRef(true);
//   const visibilityDebounceTimer = useRef<ReturnType<typeof setTimeout>>();

//   useEffect(() => {
//     gsap.registerPlugin(ScrollTrigger);
//     const section = sectionRef.current;
//     if (!section) return;
//     const st = ScrollTrigger.create({
//       trigger: section,
//       start: "top top",
//       end: "bottom top",
//       onUpdate: (self) => {
//         scrollProgressRef.current = self.progress;
//       },
//       // Reuses the same trigger to gate the ticker's RAF loop. Once the
//       // user scrolls the hero (and its ticker) fully off-screen, there's
//       // no reason to keep animating transform every frame — this is the
//       // same rationale as the shader's IntersectionObserver pause, just
//       // applied to the ticker's independent RAF loop, which currently
//       // has no equivalent and runs indefinitely regardless of visibility.
//       // onLeave: () => { tickerSectionVisibleRef.current = false; },
//       // onEnterBack: () => { tickerSectionVisibleRef.current = true; },

//       //hotfix stutter diff 5
//       // Debounced rather than applied immediately. ScrollTrigger's onLeave/
//       // onEnterBack fire on scroll POSITION crossing the boundary, which
//       // can oscillate rapidly during momentum/elastic scrolling (mobile
//       // rubber-banding, or Lenis's eased interpolation settling near the
//       // trigger edge) — flipping tickerSectionVisibleRef back and forth
//       // within a few frames produces the stutter, since animate() only
//       // advances x on frames where the flag reads true.
//       onLeave: () => {
//         clearTimeout(visibilityDebounceTimer.current);
//         visibilityDebounceTimer.current = setTimeout(() => {
//           tickerSectionVisibleRef.current = false;
//         }, 120);
//       },
//       onEnterBack: () => {
//         clearTimeout(visibilityDebounceTimer.current);
//         tickerSectionVisibleRef.current = true;
//       },
//     });
//     return () => st.kill();
//   }, []);

//   const eyebrowRef = useRef<HTMLDivElement>(null);
//   const line1WordRefs = useRef<HTMLSpanElement[]>([]);
//   const line2WordRefs = useRef<HTMLSpanElement[]>([]);
//   const line3WordRefs = useRef<HTMLSpanElement[]>([]);
//   const subRef = useRef<HTMLDivElement>(null);
//   const ctaRef = useRef<HTMLDivElement>(null);
//   const panelRef = useRef<HTMLDivElement>(null);
//   const tickerRef = useRef<HTMLDivElement>(null);
//   const tickerInnerRef = useRef<HTMLDivElement>(null);
//   const tickerItemRefs = useRef<HTMLDivElement[]>([]);
//   // const tickerRevealedRef = useRef(false);
//   //hotfix stutter diff 1
//   const tickerRevealedRef = useRef(false);
//   // Tracks whether init() has finished building the clone set for the
//   // CURRENT TICKER_ITEMS. runAnimation's ticker-reveal step checks this
//   // before querying .ticker-item-span — without it, the GSAP reveal can
//   // run its querySelectorAll before clones exist (cold-load / first-visit
//   // path, where heroStats populates asynchronously and init() is gated
//   // behind document.fonts.ready), producing a partial span list that
//   // either skips the later-appended clones entirely or leaves them in a
//   // stale pre-clone visual state — the stutter/flash you're seeing.
//   const clonesReadyRef = useRef(false);
//   // Queued reveal params, in case runAnimation fires before clonesReadyRef
//   // flips true — rather than dropping the reveal call, stash it and replay
//   // once init() signals clones are ready.
//   const pendingTickerRevealRef = useRef<{ tickerRevealAt: number; itemDuration: number; itemStagger: number; isReveal: boolean; tl: gsap.core.Timeline } | null>(null);
//   const [countersActive, setCountersActive] = useState(false);

//   const hairlinesRef = useRef<SVGSVGElement>(null);
//   const cornerTLRef = useRef<SVGSVGElement>(null);
//   const cornerTRRef = useRef<SVGSVGElement>(null);
//   const bloomRef = useRef<HTMLDivElement>(null);
//   const signalRef = useRef<SVGSVGElement>(null);
//   const ringRefs = useRef<SVGCircleElement[]>([]);

//   useEffect(() => {
//     if (ringRefs.current.length === 0) return;

//     const mm = gsap.matchMedia();

//     mm.add({ reduceMotion: "(prefers-reduced-motion: reduce)" }, (context) => {
//       const { reduceMotion } = context.conditions as { reduceMotion: boolean };

//       if (reduceMotion) {
//         ringRefs.current.forEach((ring, idx) => {
//           gsap.set(ring, { attr: { r: 60 + idx * 34 }, opacity: 0.14 });
//         });
//         return;
//       }

//       gsap.set(ringRefs.current, { attr: { r: 4 }, opacity: 0 });

//       const loop = gsap.timeline({ repeat: -1 });
//       ringRefs.current.forEach((ring, idx) => {
//         loop.fromTo(
//           ring,
//           { attr: { r: 4 }, opacity: 0.5 },
//           { attr: { r: 170 }, opacity: 0, duration: 2.6, ease: "power2.out" },
//           idx * 1.05
//         );
//       });

//       return () => {
//         loop.kill();
//       };
//     });

//     return () => mm.revert();
//   }, []);

//   useEffect(() => {
//     const inner = tickerInnerRef.current;
//     const outer = tickerRef.current;
//     const wrap = tickerWrapperRef.current;
//     if (!inner || !outer || !wrap) return;

//     let rafId: number;
//     let cancelled = false;
//     let cloneEls: HTMLElement[] = [];
//     let singleWidth = 0;
//     let lastTime = performance.now();
//     const pxPerSec = 38;
//     let x = 0;
//     let hasInitializedOnce = false;

//     // ── RAF loop lives OUTSIDE init() so it is alive from mount. It never
//     //    depends on fonts, stats, or the preloader finishing — it idles until
//     //    BOTH the reveal has happened AND there is real content to scroll, and
//     //    it keeps `lastTime` fresh every frame so the first visible frame after
//     //    a delay never jumps. This is what keeps the ticker in step with the
//     //    rest of the hero on cold loads / refreshes / logged-out visits.
//     const animate = (now: number) => {
//       if (cancelled) return;
//       const dt = Math.min((now - lastTime) / 1000, 0.1);
//       lastTime = now;

//       if (tickerRevealedRef.current && tickerSectionVisibleRef.current && singleWidth > 0) {
//         x -= pxPerSec * dt;

//         // Seamless wrap around: when x scrolls past 1 full singleWidth set,
//         // reset x back by singleWidth.
//         if (x <= -singleWidth) {
//           x += singleWidth;
//         }

//         outer.style.transform = `translate3d(${x}px, 0, 0)`;
//       }
//       rafId = requestAnimationFrame(animate);
//     };

//     const init = () => {
//       if (cancelled) return;
//       if (!inner || !outer || !wrap) return;

//       // Clean up previous clones if any (only one loop exists now — it is
//       // started outside init — so no stacked RAF chains to worry about).
//       cloneEls.forEach((el) => el.remove());
//       cloneEls = [];

//       singleWidth = inner.scrollWidth;
//       if (singleWidth <= 0) {
//         // Empty ticker (no stats yet / fetch failed). Keep the loop alive but
//         // idle; a resize or TICKER_ITEMS update calls init() again.
//         x = 0;
//         hasInitializedOnce = false;
//         clonesReadyRef.current = false;
//         return;
//       }

//       const wrapWidth = wrap.clientWidth || window.innerWidth;
//       // Guarantee enough duplicates so the track extends past screen width + singleWidth
//       const neededCopies = Math.max(2, Math.ceil((wrapWidth + singleWidth) / singleWidth) + 1);

//       for (let i = 1; i < neededCopies; i++) {
//         const clone = inner.cloneNode(true) as HTMLElement;
//         clone.setAttribute("aria-hidden", "true");

//         // Remove ref attributes from clone items to prevent GSAP ref collision
//         const cloneItems = clone.querySelectorAll<HTMLElement>("[ref]");
//         cloneItems.forEach((item) => item.removeAttribute("ref"));

//         outer.appendChild(clone);
//         cloneEls.push(clone);
//       }

//       // If reveal already happened before clones were created, ensure clone
//       // spans are visible; otherwise start them in the same pre-reveal state.
//       const spans = Array.from(outer.querySelectorAll<HTMLElement>(".ticker-item-span"));
//       if (tickerRevealedRef.current) {
//         // Ticker is already scrolling — new clones must match the visible state.
//         spans.forEach((span) => {
//           span.style.opacity = "1";
//           span.style.transform = "none";
//         });
//       } else {
//         gsap.set(spans, { yPercent: 100, opacity: 0 });
//       }

//       // Preserve scroll position across a rebuild rather than snapping to 0.
//       // Only reset on the very first init() call (nothing to preserve yet) or
//       // if content width changed enough that the old x is out of range.
//       if (!hasInitializedOnce) {
//         x = 0;
//       } else {
//         x = x % singleWidth;
//       }
//       hasInitializedOnce = true;

//       clonesReadyRef.current = true;

//       // If runAnimation fired before clones were ready, replay the reveal now.
//       // This is the ONLY place the pending reveal replays — one single reveal
//       // animation, one single flip of tickerRevealedRef. No other path
//       // (safety timer, runAnimation tl.call) should independently start scrolling.
//       if (pendingTickerRevealRef.current && !tickerRevealedRef.current) {
//         const { itemDuration, itemStagger, isReveal } = pendingTickerRevealRef.current;
//         pendingTickerRevealRef.current = null;
//         if (spans.length > 0) {
//           // Don't re-hide — they're already at yPercent:100, opacity:0 from above.
//           gsap.to(spans, {
//             yPercent: 0,
//             opacity: 1,
//             duration: itemDuration,
//             stagger: itemStagger,
//             ease: isReveal ? "power3.out" : "power2.out",
//             onComplete: () => {
//               tickerRevealedRef.current = true;
//             },
//           });
//         } else {
//           tickerRevealedRef.current = true;
//         }
//       }
//     };

//     // Measure at the earliest moment widths are accurate, but never let the
//     // ticker wait on fonts indefinitely — the timeout is a hard fallback.
//     const fontsReady = document.fonts?.ready;
//     if (fontsReady) {
//       fontsReady.then(init);
//     }
//     const fontFallback = setTimeout(init, 400);

//     // Start the loop immediately; it idles until content + reveal both exist.
//     rafId = requestAnimationFrame(animate);

//     let resizeTimer: ReturnType<typeof setTimeout>;
//     const handleResize = () => {
//       clearTimeout(resizeTimer);
//       // Debounced — mobile browsers fire resize on URL-bar show/hide during
//       // scroll, and rebuilding the clone set on every one of those would make
//       // the ticker visibly stutter-reset mid-scroll.
//       resizeTimer = setTimeout(init, 200);
//     };
//     window.addEventListener("resize", handleResize);

//     // Safety net: if the reveal path ever fails (e.g. coordinator never fires
//     // or stats never arrive), never leave the ticker frozen forever. But skip
//     // if a reveal is already pending (preloader claimed → runAnimation will
//     // handle it) or already complete — this prevents the "ticker on ticker"
//     // doubling where the safety timer starts scrolling before the visual
//     // reveal animation has actually played.
//     const safetyTimer = setTimeout(() => {
//       if (!tickerRevealedRef.current && !pendingTickerRevealRef.current) {
//         // Force-reveal spans so they're visible when scrolling starts
//         const spans = tickerRef.current
//           ? Array.from(tickerRef.current.querySelectorAll<HTMLElement>(".ticker-item-span"))
//           : [];
//         if (spans.length > 0) {
//           gsap.set(spans, { yPercent: 0, opacity: 1 });
//         }
//         tickerRevealedRef.current = true;
//       }
//     }, 3500);

//     return () => {
//       cancelled = true;
//       clearTimeout(safetyTimer);
//       clearTimeout(fontFallback);
//       cancelAnimationFrame(rafId);
//       window.removeEventListener("resize", handleResize);
//       cloneEls.forEach((el) => el.remove());
//     };
//   }, [TICKER_ITEMS]);

  

// const runAnimation = (mode: AnimationMode, payload?: HeroStats | null) => {
//     if (payload) setHeroStats(payload);
//     const isReveal = mode === "reveal";
//     const ease = isReveal ? "expo.out" : "power3.out";
//     const baseDuration = isReveal ? 0.7 : 0.5;
//     const baseDelay = isReveal ? 0.05 : 0.2;

//     const tl = gsap.timeline({ defaults: { force3D: true } });

//     const words = [...line1WordRefs.current, ...line2WordRefs.current, ...line3WordRefs.current];

//     gsap.set([eyebrowRef.current, subRef.current, ctaRef.current], {
//       y: 28,
//       opacity: 0,
//       filter: "blur(8px)",
//     });
//     gsap.set(panelRef.current, { x: 60, opacity: 0 });
//     gsap.set(words, {
//       yPercent: isReveal ? 115 : 40,
//       opacity: 0,
//       filter: isReveal ? "blur(10px)" : "blur(3px)",
//     });

//     tl.to(
//       eyebrowRef.current,
//       {
//         y: 0,
//         opacity: 1,
//         filter: "blur(0px)",
//         duration: baseDuration * 0.7,
//         ease,
//         clearProps: "filter",
//       },
//       baseDelay
//     );

//     const lineDelay = baseDelay + baseDuration * 0.3;
//     const wordDuration = isReveal ? 0.7 : 0.45;
//     const wordStagger = isReveal ? 0.055 : 0.04;

//     tl.call(() => setCountersActive(true), [], lineDelay);
//     tl.to(
//       words,
//       {
//         yPercent: 0,
//         opacity: 1,
//         filter: "blur(0px)",
//         duration: wordDuration,
//         stagger: wordStagger,
//         ease,
//         clearProps: "filter",
//       },
//       lineDelay
//     );
//     const headlineEnd = lineDelay + Math.max(0, words.length - 1) * wordStagger + wordDuration;

//     tl.to(
//       subRef.current,
//       {
//         y: 0,
//         opacity: 1,
//         filter: "blur(0px)",
//         duration: baseDuration * 0.85,
//         ease,
//         clearProps: "filter",
//       },
//       lineDelay + 0.3
//     );
//     tl.to(
//       ctaRef.current,
//       {
//         y: 0,
//         opacity: 1,
//         filter: "blur(0px)",
//         duration: baseDuration * 0.75,
//         ease,
//         clearProps: "filter",
//       },
//       lineDelay + 0.4
//     );

//     tl.to(
//       panelRef.current,
//       { x: 0, opacity: 1, duration: baseDuration * 1.1, ease },
//       lineDelay + 0.1
//     );

//     const tickerRevealAt = headlineEnd - 0.3;
//     const itemDuration = isReveal ? 0.45 : 0.3;
//     const itemStagger = isReveal ? 0.028 : 0.018;

//     // const tickerSpans = tickerRef.current
//     //   ? Array.from(tickerRef.current.querySelectorAll<HTMLElement>(".ticker-item-span"))
//     //   : tickerItemRefs.current;

//     // if (tickerSpans.length > 0) {
//     //   tl.to(
//     //     tickerSpans,
//     //     {
//     //       yPercent: 0,
//     //       opacity: 1,
//     //       duration: itemDuration,
//     //       stagger: itemStagger,
//     //       ease: isReveal ? "power3.out" : "power2.out",
//     //     },
//     //     tickerRevealAt
//     //   );
//     // }

//     // const itemRevealSpan =
//     //   Math.max(0, tickerSpans.length - 1) * itemStagger + itemDuration;
//     // const tickerScrollStart = tickerRevealAt + itemRevealSpan + 0.1;
//     // tl.call(() => {
//     //   tickerRevealedRef.current = true;
//     // }, [], tickerScrollStart);
    
//     // ── Ticker reveal: single gated path ──────────────────────
//     // Only ONE path should ever flip tickerRevealedRef to true and
//     // start the scroll RAF. This prevents the "ticker on ticker"
//     // doubling where scrolling starts before the visual reveal.
//     if (!clonesReadyRef.current) {
//       // Clones haven't been built yet — stash reveal params.
//       // init() will replay the animation once clones exist, and
//       // ONLY init()'s onComplete flips tickerRevealedRef to true.
//       // Do NOT schedule a separate tl.call to flip it here.
//       pendingTickerRevealRef.current = { tickerRevealAt, itemDuration, itemStagger, isReveal, tl };
//     } else {
//       // Clones are ready — animate spans and flip the flag on completion.
//       const tickerSpans = tickerRef.current
//         ? Array.from(tickerRef.current.querySelectorAll<HTMLElement>(".ticker-item-span"))
//         : tickerItemRefs.current;

//       if (tickerSpans.length > 0) {
//         tl.to(
//           tickerSpans,
//           {
//             yPercent: 0,
//             opacity: 1,
//             duration: itemDuration,
//             stagger: itemStagger,
//             ease: isReveal ? "power3.out" : "power2.out",
//             onComplete: () => {
//               // This is the ONLY moment scrolling starts — after
//               // every span is visually in its final position.
//               tickerRevealedRef.current = true;
//             },
//           },
//           tickerRevealAt
//         );
//       } else {
//         // No spans to animate — just start scrolling
//         tl.call(() => {
//           tickerRevealedRef.current = true;
//         }, [], tickerRevealAt + 0.1);
//       }
//     }  
//   }; 

//   useLayoutEffect(() => {
//     gsap.set([eyebrowRef.current, subRef.current, ctaRef.current], {
//       opacity: 0,
//       y: 28,
//     });
//     gsap.set(panelRef.current, { opacity: 0, x: 60 });
//     gsap.set([...line1WordRefs.current, ...line2WordRefs.current, ...line3WordRefs.current], {
//       opacity: 0,
//       yPercent: 115,
//     });

//     const spans = tickerRef.current?.querySelectorAll(".ticker-item-span");
//     if (spans && spans.length > 0) {
//       gsap.set(spans, { yPercent: 100, opacity: 0 });
//     } else if (tickerItemRefs.current.length > 0) {
//       gsap.set(tickerItemRefs.current, { yPercent: 100, opacity: 0 });
//     }

//     const unsub = registerAnimation(runAnimation);
//     return unsub;
//   }, [registerAnimation]);

//   return (
//     <section ref={sectionRef} className="relative h-svh flex flex-col overflow-hidden bg-background select-none">
//       {/* Background layer */}
//       {isMobileDevice ? (
//         <MobileBackground scrollProgressRef={scrollProgressRef} />
//       ) : (
//         <DesktopBackground scrollProgressRef={scrollProgressRef} />
//       )}

//       {/* Diagonal shard-echo geometry */}
//       <svg
//         ref={hairlinesRef}
//         className="absolute inset-0 w-full h-full pointer-events-none"
//         xmlns="http://www.w3.org/2000/svg"
//         aria-hidden="true"
//       >
//         <line x1="60%" y1="0%" x2="80%" y2="100%" stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.08" />
//         <line x1="58%" y1="0%" x2="77%" y2="100%" stroke="currentColor" strokeWidth="0.5" strokeOpacity="0.05" />
//       </svg>

//       {/* Corner brackets */}
//       <svg
//         ref={cornerTLRef}
//         className="absolute top-6 left-6 pointer-events-none"
//         width="22"
//         height="22"
//         viewBox="0 0 28 28"
//         aria-hidden="true"
//         style={{ opacity: 0.2 }}
//       >
//         <path d="M 0 28 L 0 0 L 28 0" fill="none" stroke="currentColor" strokeWidth="1" />
//       </svg>
//       <svg
//         ref={cornerTRRef}
//         className="absolute top-6 right-6 pointer-events-none"
//         width="22"
//         height="22"
//         viewBox="0 0 28 28"
//         aria-hidden="true"
//         style={{ opacity: 0.2 }}
//       >
//         <path d="M 28 28 L 28 0 L 0 0" fill="none" stroke="currentColor" strokeWidth="1" />
//       </svg>

//       {/* Main content grid */}
//       <div className="flex-1 min-h-0 container mx-auto px-6 sm:px-8 grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-0 items-center pt-14 pb-10 sm:pt-20 sm:pb-14 lg:pt-24 lg:pb-16 relative z-10">
//         {/* LEFT — Typographic core */}
//         <div className="flex flex-col justify-center max-w-3xl">
//           {/* Eyebrow */}
//           <div ref={eyebrowRef} className="flex items-center gap-3 mb-8">
//             <div className="w-6 h-px bg-primary" />
//             <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
//               {t("hero.eyebrow", "Aid dispatch — Addis Ababa")}
//             </span>
//             <span className="relative flex h-[6px] w-[6px]">
//               <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" />
//               <span className="relative inline-flex rounded-full h-[6px] w-[6px] bg-primary" />
//             </span>
//           </div>

//           {/* Headline */}
//           <div className="mb-8">
//             <h1 className="font-display font-black leading-[0.93] tracking-[-0.03em] text-[clamp(3rem,8.5vw,6.5rem)]">
//               <MaskedWords text={t("hero.line1", "Aid that")} className="text-foreground" wordRefs={line1WordRefs} />
//               <MaskedWords text={t("hero.line2", "actually")} className="text-foreground" wordRefs={line2WordRefs} />
//               <MaskedWords text={t("hero.line3", "arrives.")} className="text-primary" wordRefs={line3WordRefs} />
//             </h1>
//           </div>

//           {/* Sub */}
//           <p
//             ref={subRef}
//             className="text-[clamp(0.95rem,1.5vw,1.1rem)] leading-relaxed text-muted-foreground max-w-[42ch] mb-10"
//           >
//             {t(
//               "hero.subtitle",
//               "Amana connects donors directly with families in Addis Ababa. No black box. Every birr tracked, every family named."
//             )}
//           </p>

//           {/* CTAs */}
//           <div ref={ctaRef} className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-start">
//             <Link to="/payment">
//               <button className="group inline-flex items-center gap-2 bg-primary text-primary-foreground font-semibold text-sm px-7 h-12 rounded-xl hover:bg-primary/90 transition-colors shadow-md hover:shadow-glow">
//                 {t("hero.ctaPrimary", "Donate now")}
//                 <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
//               </button>
//             </Link>
//             <button
//               onClick={(e) => {
//                 e.preventDefault();
//                 lenis?.scrollTo("#impact");
//               }}
//               className="inline-flex items-center gap-2 border border-border text-foreground font-medium text-sm px-7 h-12 rounded-xl hover:bg-secondary/60 transition-colors"
//             >
//               {t("hero.ctaSecondary", "See our impact")}
//             </button>
//           </div>
//         </div>

//         {/* RIGHT — The field dispatch panel */}
//         <div
//           ref={panelRef}
//           className="hidden lg:flex flex-col self-stretch justify-center ml-16 xl:ml-24 relative"
//           style={{ minWidth: "260px" }}
//         >
//           <div
//             className="absolute -left-5 top-1/2 -translate-y-1/2 font-mono text-[9px] uppercase tracking-[0.3em] text-muted-foreground/40"
//             style={{ writingMode: "vertical-rl", transform: "translateY(-50%) rotate(180deg)" }}
//           >
//             FIELD / STATUS
//           </div>

//           <div className="border-t border-b border-border/50 py-3 mb-6">
//             <div className="font-mono text-[9px] uppercase tracking-[0.25em] text-muted-foreground/60 flex justify-between">
//               <span>AMANA / OS — v2.4.1</span>
//               <span>15°N 38°E</span>
//             </div>
//           </div>

//           <div className="flex flex-col gap-5 mb-8">
//             {COUNTER_TARGETS.map((item, i) => (
//               <CounterCard key={item.label} item={item} active={countersActive} index={i} />
//             ))}
//           </div>

//           <div className="mt-auto">
//             <div className="flex justify-between items-baseline mb-2">
//               <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground/60">
//                 {t("hero.counters.fundProgress", "FUND PROGRESS")}
//               </span>
//               <span className="font-mono text-[10px] text-foreground/60">{heroStats?.progress?.percent ?? 0}%</span>
//             </div>
//             <div className="h-[2px] w-full bg-border/60 rounded-full overflow-hidden">
//               <div
//                 className="h-full bg-primary rounded-full transition-all duration-[1400ms] ease-out"
//                 style={{ width: countersActive ? `${heroStats?.progress?.percent ?? 0}%` : "0%" }}
//               />
//             </div>
//             <p className="font-mono text-[9px] text-muted-foreground/40 mt-2 tracking-[0.1em]">
//               {t("hero.counters.raisedOf", "ETB {{raised}}K of {{goal}}K RAISED", {
//                 raised: Math.round((heroStats?.progress?.raised ?? 0) / 1000),
//                 goal: Math.round((heroStats?.progress?.goal ?? 0) / 1000),
//               })}
//             </p>
//           </div>

//           <svg
//             className="absolute bottom-0 right-0"
//             width="16"
//             height="16"
//             viewBox="0 0 28 28"
//             aria-hidden="true"
//             style={{ opacity: 0.15 }}
//           >
//             <path d="M 28 0 L 28 28 L 0 28" fill="none" stroke="currentColor" strokeWidth="1.5" />
//           </svg>
//         </div>
//       </div>

//       {/* TICKER TAPE */}
//       <div
//         ref={tickerWrapperRef}
//         className="relative z-10 border-t border-border/40 overflow-hidden select-none"
//         aria-hidden="true"
//       >
//         <div
//           className="absolute left-0 top-0 bottom-0 w-16 z-10 pointer-events-none"
//           style={{ background: "linear-gradient(to right, hsl(var(--background)), transparent)" }}
//         />
//         <div
//           className="absolute right-0 top-0 bottom-0 w-16 z-10 pointer-events-none"
//           style={{ background: "linear-gradient(to left, hsl(var(--background)), transparent)" }}
//         />

//         <div
//           ref={tickerRef}
//           className="flex items-center will-change-transform py-3"
//           style={{ width: "max-content" }}
//         >
//           <div
//             ref={tickerInnerRef}
//             className="flex items-center gap-0 shrink-0"
//           >
//             {TICKER_ITEMS.map((item, i) => (
//               <div
//                 key={i}
//                 ref={(el) => {
//                   if (el) tickerItemRefs.current[i] = el;
//                 }}
//                 className="flex items-center shrink-0 overflow-hidden"
//               >
//                 <span className="ticker-item-span font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/50 whitespace-nowrap px-4 inline-block will-change-transform">
//                   {item}
//                 </span>
//                 <span className="text-muted-foreground/20 text-xs">◆</span>
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }

// import React, {
//   useRef,
//   useLayoutEffect,
//   useEffect,
//   useState,
//   useMemo,
// } from "react";
// import { Link, useLocation } from "react-router-dom";
// import { useTranslation } from "react-i18next";
// import { useLenis } from "lenis/react";
// import { ArrowRight, ArrowDownRight, HeartHandshake, CheckCircle2 } from "lucide-react";
// import gsap from "gsap";
// import { ScrollTrigger } from "gsap/ScrollTrigger";
// import {
//   useAnimationCoordinator,
//   type AnimationMode,
// } from "@/components/AnimationCoordinator";
// import { heroApi } from "@/services/api.service";
// import type { HeroStats } from "@/types/api";
// import {
//   EDITORIAL_ASSETS,
//   EditorialFilmFilter,
//   EditorialImage,
//   ClayVesselSVG,
//   BotanicalBranchSVG,
// } from "@/components/ui/EditorialMedia";

// gsap.registerPlugin(ScrollTrigger);

// // ─────────────────────────────────────────────────────────────────────────────
// // Bespoke Humanitarian & Ethiopian Highland SVGs (Zero Generic Icons)
// // ─────────────────────────────────────────────────────────────────────────────

// /** Topographical Contour Map of the Ethiopian Highlands (Background Atmosphere) */
// const HighlandContoursSVG = () => (
//   <svg
//     viewBox="0 0 1440 900"
//     fill="none"
//     xmlns="http://www.w3.org/2000/svg"
//     className="absolute inset-0 w-full h-full object-cover pointer-events-none opacity-[0.07] dark:opacity-[0.09] [transform:translateZ(0)]"
//     aria-hidden="true"
//   >
//     <path
//       d="M-120 180C140 90 380 290 690 210C1000 130 1210 40 1560 150"
//       stroke="currentColor"
//       strokeWidth="1.2"
//     />
//     <path
//       d="M-120 310C190 210 420 410 740 320C1060 230 1240 160 1560 280"
//       stroke="currentColor"
//       strokeWidth="1"
//       strokeDasharray="8 6"
//     />
//     <path
//       d="M-120 460C220 380 490 560 810 450C1130 340 1290 290 1560 430"
//       stroke="currentColor"
//       strokeWidth="1.2"
//     />
//     <path
//       d="M-120 620C260 540 560 700 880 590C1200 480 1340 460 1560 590"
//       stroke="currentColor"
//       strokeWidth="1"
//     />
//     <path
//       d="M-120 770C310 690 610 830 950 730C1290 630 1390 640 1560 760"
//       stroke="currentColor"
//       strokeWidth="1.2"
//       strokeDasharray="4 8"
//     />
//     <ellipse
//       cx="1050"
//       cy="420"
//       rx="340"
//       ry="220"
//       transform="rotate(-14 1050 420)"
//       stroke="currentColor"
//       strokeWidth="1"
//     />
//     <ellipse
//       cx="1050"
//       cy="420"
//       rx="240"
//       ry="145"
//       transform="rotate(-14 1050 420)"
//       stroke="currentColor"
//       strokeWidth="1"
//       strokeDasharray="6 6"
//     />
//     <ellipse
//       cx="1050"
//       cy="420"
//       rx="130"
//       ry="75"
//       transform="rotate(-14 1050 420)"
//       stroke="currentColor"
//       strokeWidth="1.2"
//     />
//   </svg>
// );

// /** Hand-Brushed Organic Ink Underline under "actually" */
// const HandBrushedUnderline = ({
//   pathRef,
// }: {
//   pathRef: React.RefObject<SVGPathElement>;
// }) => (
//   <svg
//     viewBox="0 0 320 26"
//     fill="none"
//     xmlns="http://www.w3.org/2000/svg"
//     preserveAspectRatio="none"
//     shapeRendering="geometricPrecision"
//     className="absolute -bottom-2 sm:-bottom-3 left-0 w-full h-3 sm:h-5 pointer-events-none overflow-visible"
//     aria-hidden="true"
//   >
//     <path
//       ref={pathRef}
//       d="M4 18C68 6 154 4 316 14C224 19 112 20 28 23"
//       stroke="currentColor"
//       strokeWidth="4.5"
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       className="text-primary"
//       style={{ strokeDasharray: 650, strokeDashoffset: 650 }}
//     />
//   </svg>
// );

// /** Rotating Hand-Stamped Humanitarian Seal (Quadrant Arc Architecture & Hardcoded Geometry: Zero FOUC / zero crosshair) */
// const DirectArrivalSeal = ({ className = "" }: { className?: string }) => (
//   <div className={`relative ${className}`}>
//     {/* Ring: the <svg> element itself rotates (composited), text rasterizes once */}
//     <svg
//       viewBox="0 0 140 140"
//       shapeRendering="geometricPrecision"
//       textRendering="geometricPrecision"
//       className="absolute inset-0 w-full h-full animate-[spin_24s_linear_infinite] motion-reduce:animate-none group-data-[paused=true]/hero:[animation-play-state:paused]"
//       aria-hidden="true"
//     >
//       <defs>
//         {/* 4-Quadrant continuous closed circular path: eliminates chord=2r floating-point singularity and Blink/Skia linear degenerate fallback */}
//         <path
//           id="heroStampCircle"
//           d="M 18,70 A 52,52 0 0,1 70,18 A 52,52 0 0,1 122,70 A 52,52 0 0,1 70,122 A 52,52 0 0,1 18,70 Z"
//           fill="none"
//           stroke="none"
//         />
//       </defs>
//       <circle
//         cx="70"
//         cy="70"
//         r="64"
//         fill="none"
//         stroke="currentColor"
//         strokeWidth="1"
//         strokeDasharray="4 4"
//         className="text-primary/40"
//       />
//       <text
//         // className="fill-current text-[9.5px] uppercase tracking-[0.23em] font-semibold text-foreground/80"
//         className="fill-current text-[10.5px] uppercase tracking-[0.12em] font-semibold text-foreground/80"
//         style={{
//           fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
//         }}
//       >
//         <textPath href="#heroStampCircle" startOffset="0%">
//           • 100% DIRECT TO FAMILIES • ZERO BLACK BOX
//         </textPath>
//       </text>
//     </svg>
//     {/* Centered Stationary Ethiopian Star: Explicit dimensions, inline styles, and overflow-hidden prevent FOUC / crosshair expansion */}
//     <div
//       className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden"
//       aria-hidden="true"
//     >
//       <svg
//         viewBox="0 0 28 28"
//         width="24"
//         height="24"
//         style={{ width: "24px", height: "24px", maxWidth: "24px", maxHeight: "24px" }}
//         className="w-5 h-5 sm:w-6 sm:h-6 text-primary fill-current shrink-0"
//         fill="currentColor"
//         stroke="none"
//       >
//         <path
//           d="M14 0L17.2 9.8L28 14L17.2 18.2L14 28L10.8 18.2L0 14L10.8 9.8L14 0Z"
//           fill="currentColor"
//           stroke="none"
//         />
//       </svg>
//     </div>
//   </div>
// );

// /** 8-Point Ethiopian Tibeb Star Divider for Ribbon */
// const StarOrnament = () => (
//   <svg
//     viewBox="0 0 16 16"
//     fill="currentColor"
//     className="w-3 h-3 text-primary/70 shrink-0 mx-3"
//     aria-hidden="true"
//   >
//     <path d="M8 0L10 6L16 8L10 10L8 16L6 10L0 8L6 6L8 0Z" />
//   </svg>
// );

// // ─────────────────────────────────────────────────────────────────────────────
// // CountUp Hook & Editorial Footnote Stat Component
// // ─────────────────────────────────────────────────────────────────────────────
// // function useCountUp(target: number, duration = 1.6, start = false) {
// //   const [count, setCount] = useState(0);
// //   useEffect(() => {
// //     if (!start) return;
// //     const reduced =
// //       typeof window !== "undefined" &&
// //       window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// //     if (reduced) {
// //       setCount(target);
// //       return;
// //     }
// //     const startTime = performance.now();
// //     const raf = (now: number) => {
// //       const elapsed = (now - startTime) / 1000;
// //       const t = Math.min(elapsed / duration, 1);
// //       const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
// //       setCount(Math.round(eased * target));
// //       if (t < 1) requestAnimationFrame(raf);
// //     };
// //     requestAnimationFrame(raf);
// //   }, [start, target, duration]);
// //   return count;
// // }

// // function EditorialCounterCell({
// //   item,
// //   active,
// //   index,
// // }: {
// //   item: {
// //     value: number;
// //     labelKey: string;
// //     label: string;
// //     sublabelKey: string;
// //     sublabel: string;
// //   };
// //   active: boolean;
// //   index: number;
// // }) {
// //   const { t } = useTranslation();
// //   const count = useCountUp(item.value, 1.5 + index * 0.2, active);
// //   const label = t(item.labelKey, item.label);
// //   const sublabel = t(item.sublabelKey, item.sublabel);

// //   return (
// //     <div className="relative pt-2.5 sm:pt-3 border-t border-border/80 group">
// //       <span className="absolute top-0 left-0 h-[1.5px] w-full origin-left scale-x-[0.16] bg-primary transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)]:group-hover:scale-x-100" />
// //       <div className="flex items-baseline gap-1">
// //         <span className="font-display font-black text-xl sm:text-2xl xl:text-3xl tracking-[-0.03em] tabular-nums text-foreground leading-none">
// //           {count.toLocaleString()}
// //         </span>
// //         {item.label === "ETB (K)" && (
// //           <span className="font-serif italic text-base sm:text-lg text-primary font-normal">
// //             K+
// //           </span>
// //         )}
// //       </div>
// //       <div className="mt-1 text-[11px] sm:text-xs font-semibold text-foreground/90 tracking-tight">
// //         {label}
// //       </div>
// //       <div className="font-serif italic text-[10px] sm:text-[11px] text-muted-foreground leading-snug">
// //         {sublabel}
// //       </div>
// //     </div>
// //   );
// // }
// function EditorialCounterCell({
//   item,
//   numRef,
// }: {
//   item: {
//     value: number;
//     labelKey: string;
//     label: string;
//     sublabelKey: string;
//     sublabel: string;
//   };
//   numRef: (el: HTMLSpanElement | null) => void;
// }) {
//   const { t } = useTranslation();
//   const label = t(item.labelKey, item.label);
//   const sublabel = t(item.sublabelKey, item.sublabel);

//   return (
//     <div className="relative pt-2.5 sm:pt-3 border-t border-border/80 group">
//       {/* <span className="absolute top-0 left-0 h-[1.5px] w-full origin-left scale-x-[0.16] bg-primary transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-x-100" /> */}
//       <span className="absolute -top-px left-0 h-[2px] w-full origin-left scale-x-[0.16] bg-primary transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)]:group-hover:scale-x-100" />
//       <div className="flex items-baseline gap-1">
//         {/* Constant child "0": React never rewrites it, GSAP owns the text node */}
//         <span
//           ref={numRef}
//           // className="font-display font-black text-2xl sm:text-2xl xl:text-3xl tracking-[-0.03em] tabular-nums text-foreground leading-none"
//           style={{ minWidth: `${item.value.toLocaleString().length}ch` }}
//           className="inline-block font-display font-black text-2xl xl:text-3xl tracking-[-0.03em] tabular-nums text-foreground leading-none"

//         >
//           0
//         </span>
//         {item.label === "ETB (K)" && (
//           <span className="font-serif italic text-base sm:text-lg text-primary font-normal">
//             K+
//           </span>
//         )}
//       </div>
//       <div className="mt-1 text-[11px] sm:text-xs font-semibold text-foreground/90 tracking-tight">
//         {label}
//       </div>
//       <div className="font-serif italic text-[10px] sm:text-[11px] text-muted-foreground leading-snug">
//         {sublabel}
//       </div>
//     </div>
//   );
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // Masked Word Helper for Staggered Editorial Reveal
// // ─────────────────────────────────────────────────────────────────────────────
// function MaskedWords({
//   text,
//   className = "",
//   wordRefs,
// }: {
//   text: string;
//   className?: string;
//   wordRefs: React.MutableRefObject<HTMLSpanElement[]>;
// }) {
//   const words = text.split(" ");
//   return (
//     <span className="inline-flex flex-wrap gap-x-[0.28em] overflow-hidden pb-4 -mb-4 pt-1 -mt-1 align-top">
//       {words.map((word, i) => (
//         <span
//           key={i}
//           className="inline-block overflow-hidden pb-4 -mb-4 pt-1 -mt-1 align-top"
//         >
//           <span
//             ref={(el) => {
//               // if (el) wordRefs.current.push(el);
//               if (el) wordRefs.current[i] = el;
//             }}
//             // className={`inline-block will-change-transform ${className}`}
//             className={`inline-block ${className}`}
//           >
//             {word}
//           </span>
//         </span>
//       ))}
//     </span>
//   );
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // Stale-While-Revalidate Hero Stats Cache
// // ─────────────────────────────────────────────────────────────────────────────
// const CACHE_KEY = "amana_hero_stats_cache_v1";
// const SEEN_KEY = "amana_hero_stats_seen";
// const STALE_MS = 5 * 60 * 1000;

// const readStatsCache = (): { data: HeroStats; cachedAt: number } | null => {
//   try {
//     const raw = localStorage.getItem(CACHE_KEY);
//     if (!raw) return null;
//     const parsed = JSON.parse(raw);
//     if (parsed && typeof parsed.cachedAt === "number" && parsed.data) {
//       return parsed;
//     }
//     return null;
//   } catch {
//     return null;
//   }
// };

// const writeStatsCache = (data: HeroStats) => {
//   try {
//     localStorage.setItem(
//       CACHE_KEY,
//       JSON.stringify({ data, cachedAt: Date.now() })
//     );
//   } catch {}
// };

// export default function HeroSection() {
//   const { t } = useTranslation();
//   const lenis = useLenis();
//   const { registerAnimation, heroStats: coordinatorStats } =
//     useAnimationCoordinator();

//   const [heroStats, setHeroStats] = useState<HeroStats | null>(() => {
//     const cached = readStatsCache();
//     return cached?.data ?? null;
//   });

//   // Always keep heroStats in sync with animation coordinator if provided
//   useEffect(() => {
//     if (coordinatorStats) {
//       setHeroStats(coordinatorStats);
//       writeStatsCache(coordinatorStats);
//     }
//   }, [coordinatorStats]);

//   // Always fetch fresh real-time stats from database on load (Stale-While-Revalidate)
//   useEffect(() => {
//     if (coordinatorStats) return;

//     heroApi
//       .getStats()
//       .then((res) => {
//         if (res?.data) {
//           // setHeroStats(res.data);
//           writeStatsCache(res.data);
//           if (introActiveRef.current) pendingStatsRef.current = res.data;
//           else setHeroStats(res.data);
//         }
//       })
//       .catch((err) => console.warn("Hero stats fetch failed:", err));
//   }, [coordinatorStats]);

//   // ── Community Ribbon of Gratitude Items
//   const TICKER_ITEMS = useMemo(() => {
//     const glyphs = ["ቤተሰቦች", "ምሕረት", "ተስፋ", "ሰላም", "ፍቅር", "አሚን"];
//     const pickGlyph = (idx: number) => glyphs[idx % glyphs.length];

//     if (!heroStats) {
//       return [
//         "100% Direct-to-Family Relief — Addis Ababa",
//         "ተስፋ",
//         "Every Birr Tracked to a Named Household",
//         "ሰላም",
//         "Verified Neighborhood Edir Stewardship",
//         "ፍቅር",
//       ];
//     }

//     const items: string[] = [];
//     let gIdx = 0;

//     heroStats.ticker?.donations?.forEach((d) => {
//       items.push(
//         t("ticker.donation", "{{name}} contributed ETB {{amount}}", {
//           name: d.donorName?.split(" ")[0] || t("ticker.someone", "A supporter"),
//           amount: d.etbEquivalent.toLocaleString(),
//         })
//       );
//       items.push(pickGlyph(gIdx++));
//     });

//     heroStats.ticker?.support?.forEach((s) => {
//       const typeLabel = t(`ticker.supportType.${s.supportType}`, s.supportType);
//       items.push(
//         t("ticker.support", "{{type}} delivered to {{family}}", {
//           type: typeLabel,
//           family: s.familyCode || t("ticker.aFamily", "a local family"),
//         })
//       );
//       items.push(pickGlyph(gIdx++));
//     });

//     if (heroStats.ticker?.aggregates?.raisedThisMonth > 0) {
//       items.push(
//         t("ticker.raisedThisMonth", "ETB {{amount}} shared this month", {
//           amount: heroStats.ticker.aggregates.raisedThisMonth.toLocaleString(),
//         })
//       );
//       items.push(pickGlyph(gIdx++));
//     }

//     if (heroStats.ticker?.aggregates?.urgentFamilies > 0) {
//       items.push(
//         t("ticker.urgentFamilies", "{{count}} households awaiting sponsorship", {
//           count: heroStats.ticker.aggregates.urgentFamilies,
//         })
//       );
//       items.push(pickGlyph(gIdx++));
//     }

//     items.push(t("ticker.dispatch", "Addis Ababa Community Stewardship"));
//     items.push(pickGlyph(gIdx++));

//     return items;
//   }, [heroStats, t]);

//   const COUNTER_TARGETS = useMemo(() => {
//     return [
//       {
//         value: heroStats?.counters?.familiesSupported ?? 78,
//         labelKey: "hero.counters.families",
//         label: "Families",
//         sublabelKey: "hero.counters.familiesSub",
//         sublabel: "directly supported",
//       },
//       {
//         value: heroStats?.counters?.eventsThisYear ?? 24,
//         labelKey: "hero.counters.events",
//         label: "Events",
//         sublabelKey: "hero.counters.eventsSub",
//         sublabel: "completed this year",
//       },
//       {
//         value: Math.round((heroStats?.counters?.raisedEtb ?? 2750000) / 1000),
//         labelKey: "hero.counters.raised",
//         label: "ETB (K)",
//         sublabelKey: "hero.counters.raisedSub",
//         sublabel: "delivered to date",
//       },
//     ];
//   }, [heroStats]);

//   // ── Refs for Choreography
//   // const sectionRef = useRef<HTMLElement>(null);
//   // const eyebrowRef = useRef<HTMLDivElement>(null);
//   // const line1WordRefs = useRef<HTMLSpanElement[]>([]);
//   // const line2WordRefs = useRef<HTMLSpanElement[]>([]);
//   // const line3WordRefs = useRef<HTMLSpanElement[]>([]);
//   // const brushPathRef = useRef<SVGPathElement>(null);
//   // const subRef = useRef<HTMLDivElement>(null);
//   // const ctaRef = useRef<HTMLDivElement>(null);
//   // const statsGridRef = useRef<HTMLDivElement>(null);

//   // // Diptych Visual Refs
//   // const primaryArchRef = useRef<HTMLDivElement>(null);
//   // const primaryImgRef = useRef<HTMLImageElement>(null);
//   // const polaroidRef = useRef<HTMLDivElement>(null);
//   // const polaroidInnerRef = useRef<HTMLDivElement>(null);
//   // const voucherCardRef = useRef<HTMLDivElement>(null);
//   // const sealRef = useRef<HTMLDivElement>(null);

//   // // Ribbon Ticker Refs (Stutter-Free Single Gated Path)
//   // const tickerWrapperRef = useRef<HTMLDivElement>(null);
//   // const tickerRef = useRef<HTMLDivElement>(null);
//   // const tickerInnerRef = useRef<HTMLDivElement>(null);
//   // const tickerItemRefs = useRef<HTMLDivElement[]>([]);
//   // const tickerRevealedRef = useRef(false);
//   // const tickerSectionVisibleRef = useRef(true);
//   // const clonesReadyRef = useRef(false);
//   // const visibilityDebounceTimer = useRef<ReturnType<typeof setTimeout>>();
//   // const pendingTickerRevealRef = useRef<{
//   //   tickerRevealAt: number;
//   //   itemDuration: number;
//   //   itemStagger: number;
//   //   isReveal: boolean;
//   // } | null>(null);

//   // const [countersActive, setCountersActive] = useState(false);

//     // ── Refs for Choreography
//   const sectionRef = useRef<HTMLElement>(null);
//   const eyebrowRef = useRef<HTMLDivElement>(null);
//   const line1WordRefs = useRef<HTMLSpanElement[]>([]);
//   const line2WordRefs = useRef<HTMLSpanElement[]>([]);
//   const line3WordRefs = useRef<HTMLSpanElement[]>([]);
//   const brushPathRef = useRef<SVGPathElement>(null);
//   const subRef = useRef<HTMLDivElement>(null);
//   const ctaRef = useRef<HTMLDivElement>(null);
//   const statsGridRef = useRef<HTMLDivElement>(null);

//   // Diptych Visual Refs
//   const primaryArchRef = useRef<HTMLDivElement>(null);
//   const archClipRef = useRef<HTMLDivElement>(null);
//   const primaryImgRef = useRef<HTMLImageElement>(null);
//   const polaroidRef = useRef<HTMLDivElement>(null);
//   const polaroidInnerRef = useRef<HTMLDivElement>(null);
//   const voucherCardRef = useRef<HTMLDivElement>(null);
//   const sealRef = useRef<HTMLDivElement>(null);

//   // Counters + progress: driven by GSAP, never by React state
//   const counterElsRef = useRef<(HTMLSpanElement | null)[]>([]);
//   const counterProxiesRef = useRef<{ v: number }[]>([]);
//   const progressFillRef = useRef<HTMLDivElement>(null);
//   const liveRef = useRef({ counters: [] as number[], progress: 0 });
//   const countersPlayedRef = useRef(false);
//   const prevCounterTargetsRef = useRef<number[]>([]);
//   const prevProgressRef = useRef<number>(-1);

//   // Ticker
//   const tickerWrapperRef = useRef<HTMLDivElement>(null);
//   const tickerRef = useRef<HTMLDivElement>(null);
//   const tickerAnimRef = useRef<Animation | null>(null);
//   const tickerSectionVisibleRef = useRef(true);
//   const prevItemsKeyRef = useRef("");

//   const introTlRef = useRef<gsap.core.Timeline | null>(null);
//   const hasRunRef = useRef(false);

//   const introActiveRef = useRef(false);
//   const pendingStatsRef = useRef<HeroStats | null>(null);

//   // Latest targets, read by runAnimation (registered once, so it must not close over render values)
//   liveRef.current.counters = COUNTER_TARGETS.map((c) => c.value);
//   liveRef.current.progress = heroStats?.progress?.percent ?? 68;

//   // ── Scroll Parallax on the Documentary Diptych + Ticker Visibility Gate
//   // useEffect(() => {
//   //   const section = sectionRef.current;
//   //   if (!section) return;

//   //   const ctx = gsap.context(() => {
//   //     // Gate ticker RAF when hero leaves viewport
//   //     ScrollTrigger.create({
//   //       trigger: section,
//   //       start: "top top",
//   //       end: "bottom top",
//   //       onLeave: () => {
//   //         clearTimeout(visibilityDebounceTimer.current);
//   //         visibilityDebounceTimer.current = setTimeout(() => {
//   //           tickerSectionVisibleRef.current = false;
//   //         }, 120);
//   //       },
//   //       onEnterBack: () => {
//   //         clearTimeout(visibilityDebounceTimer.current);
//   //         tickerSectionVisibleRef.current = true;
//   //       },
//   //     });

//   //     // Gentle documentary parallax on scroll
//   //     if (primaryImgRef.current) {
//   //       gsap.to(primaryImgRef.current, {
//   //         yPercent: 10,
//   //         ease: "none",
//   //         force3D: true,
//   //         scrollTrigger: {
//   //           trigger: section,
//   //           start: "top top",
//   //           end: "bottom top",
//   //           scrub: 1,
//   //         },
//   //       });
//   //     }

//   //     if (polaroidInnerRef.current) {
//   //       gsap.to(polaroidInnerRef.current, {
//   //         y: -28,
//   //         rotate: -2,
//   //         ease: "none",
//   //         force3D: true,
//   //         scrollTrigger: {
//   //           trigger: section,
//   //           start: "top top",
//   //           end: "bottom top",
//   //           scrub: 1,
//   //         },
//   //       });
//   //     }
//   //   }, section);

//   //   return () => ctx.revert();
//   // }, []);
//     // ── Scroll parallax + pause looping motion when the hero is offscreen
//   useEffect(() => {
//     const section = sectionRef.current;
//     if (!section) return;

//     const updatePlayState = (isVisible: boolean) => {
//       tickerSectionVisibleRef.current = isVisible;
//       if (section) {
//         section.dataset.paused = isVisible ? "false" : "true";
//       }
//       if (isVisible) {
//         tickerAnimRef.current?.play();
//       } else {
//         tickerAnimRef.current?.pause();
//       }
//     };

//     // Viewport observer: reliably gates ticker & seal loop without false pauses during ScrollTrigger refresh
//     // Always considers the hero visible if the user is near the top of the page (scrollY < 120),
//     // preventing stationary freeze during new tab initialization or preloader reveals.
//     const observer = new IntersectionObserver(
//       ([entry]) => {
//         const isVisible = entry.isIntersecting || window.scrollY < 120;
//         updatePlayState(isVisible);
//       },
//       { threshold: 0 }
//     );
//     observer.observe(section);

//     // Tab visibility & focus handler: ensures animations are running if tab gains focus/visibility and hero is in view
//     const handleTabChange = () => {
//       if (document.visibilityState === "visible") {
//         const rect = section.getBoundingClientRect();
//         const inView = window.scrollY < 120 || (rect.bottom > 0 && rect.top < window.innerHeight);
//         if (inView) {
//           updatePlayState(true);
//         }
//       }
//     };

//     document.addEventListener("visibilitychange", handleTabChange);
//     window.addEventListener("focus", handleTabChange);

//     // const ctx = gsap.context(() => {

//       // scrub: true — Lenis already smooths; scrub: 1 smooths twice

//       const mm = gsap.matchMedia();
//       mm.add("(min-width: 1024px)", () => {
//       if (primaryImgRef.current) {
//         gsap.to(primaryImgRef.current, {
//           // yPercent: 10,
//           yPercent: 8,
//           ease: "none",
//           force3D: true,
//           scrollTrigger: { trigger: section, start: "top top", end: "bottom top", scrub: true },
//         });
//       }

//       if (polaroidInnerRef.current) {
//         gsap.to(polaroidInnerRef.current, {
//           y: -28,
//           rotate: -2,
//           ease: "none",
//           force3D: true,
//           scrollTrigger: { trigger: section, start: "top top", end: "bottom top", scrub: true },
//         });
//       }
//     }, section);

//     return () => {
//       observer.disconnect();
//       document.removeEventListener("visibilitychange", handleTabChange);
//       window.removeEventListener("focus", handleTabChange);
//       // ctx.revert();
//       mm.revert();
//     };
//   }, []);

//   // ── Stutter-Free Infinite Ribbon Loop
//   // useEffect(() => {
//   //   const inner = tickerInnerRef.current;
//   //   const outer = tickerRef.current;
//   //   const wrap = tickerWrapperRef.current;
//   //   if (!inner || !outer || !wrap) return;

//   //   let rafId: number;
//   //   let cancelled = false;
//   //   let cloneEls: HTMLElement[] = [];
//   //   let singleWidth = 0;
//   //   let lastTime = performance.now();
//   //   const pxPerSec = 36;
//   //   let x = 0;
//   //   let hasInitializedOnce = false;

//   //   const animate = (now: number) => {
//   //     if (cancelled) return;
//   //     const dt = Math.min((now - lastTime) / 1000, 0.1);
//   //     lastTime = now;

//   //     if (
//   //       tickerRevealedRef.current &&
//   //       tickerSectionVisibleRef.current &&
//   //       singleWidth > 0
//   //     ) {
//   //       x -= pxPerSec * dt;
//   //       if (x <= -singleWidth) {
//   //         x += singleWidth;
//   //       }
//   //       outer.style.transform = `translate3d(${x}px, 0, 0)`;
//   //     }
//   //     rafId = requestAnimationFrame(animate);
//   //   };

//   //   const init = () => {
//   //     if (cancelled || !inner || !outer || !wrap) return;

//   //     const currentSingleWidth = inner.scrollWidth;
//   //     if (currentSingleWidth <= 0) return;

//   //     if (clonesReadyRef.current && singleWidth > 0 && Math.abs(currentSingleWidth - singleWidth) < 2) {
//   //       return;
//   //     }

//   //     cloneEls.forEach((el) => el.remove());
//   //     cloneEls = [];
//   //     singleWidth = currentSingleWidth;
//   //     if (singleWidth <= 0) {
//   //       x = 0;
//   //       hasInitializedOnce = false;
//   //       clonesReadyRef.current = false;
//   //       return;
//   //     }

//   //     const wrapWidth = wrap.clientWidth || window.innerWidth;
//   //     const neededCopies = Math.max(
//   //       2,
//   //       Math.ceil((wrapWidth + singleWidth) / singleWidth) + 1
//   //     );

//   //     for (let i = 1; i < neededCopies; i++) {
//   //       const clone = inner.cloneNode(true) as HTMLElement;
//   //       clone.setAttribute("aria-hidden", "true");
//   //       clone
//   //         .querySelectorAll<HTMLElement>("[ref]")
//   //         .forEach((item) => item.removeAttribute("ref"));
//   //       outer.appendChild(clone);
//   //       cloneEls.push(clone);
//   //     }

//   //     const spans = Array.from(
//   //       outer.querySelectorAll<HTMLElement>(".ticker-item-span")
//   //     );
//   //     if (tickerRevealedRef.current) {
//   //       spans.forEach((span) => {
//   //         span.style.opacity = "1";
//   //         span.style.transform = "none";
//   //       });
//   //     } else {
//   //       gsap.set(spans, { yPercent: 100, opacity: 0 });
//   //     }

//   //     x = !hasInitializedOnce ? 0 : x % singleWidth;
//   //     hasInitializedOnce = true;
//   //     clonesReadyRef.current = true;

//   //     if (pendingTickerRevealRef.current && !tickerRevealedRef.current) {
//   //       const { itemDuration, itemStagger, isReveal } =
//   //         pendingTickerRevealRef.current;
//   //       pendingTickerRevealRef.current = null;
//   //       if (spans.length > 0) {
//   //         gsap.to(spans, {
//   //           yPercent: 0,
//   //           opacity: 1,
//   //           duration: itemDuration,
//   //           stagger: itemStagger,
//   //           ease: isReveal ? "power3.out" : "power2.out",
//   //           onComplete: () => {
//   //             tickerRevealedRef.current = true;
//   //           },
//   //         });
//   //       }
//   //     }
//   //   };

//   //   const handleResize = () => {
//   //     init();
//   //   };

//   //   const safetyTimer = setTimeout(init, 50);
//   //   const fontFallback = setTimeout(init, 500);

//   //   if (document.fonts?.ready) {
//   //     document.fonts.ready.then(() => {
//   //       if (!cancelled) init();
//   //     });
//   //   }

//   //   window.addEventListener("resize", handleResize, { passive: true });
//   //   rafId = requestAnimationFrame(animate);

//   //   return () => {
//   //     cancelled = true;
//   //     clearTimeout(safetyTimer);
//   //     clearTimeout(fontFallback);
//   //     cancelAnimationFrame(rafId);
//   //     window.removeEventListener("resize", handleResize);
//   //     cloneEls.forEach((el) => el.remove());
//   //   };
//   // }, [TICKER_ITEMS]);
//     // ── Ribbon marquee: WAAPI (compositor), no clones, no rAF, no resize handling
//   useEffect(() => {
//     const track = tickerRef.current;
//     if (!track) return;
//     if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

//     const currentKey = TICKER_ITEMS.join("|||");
//     // If the items haven't changed and an animation is already active, don't restart it
//     if (tickerAnimRef.current && prevItemsKeyRef.current === currentKey) {
//       return;
//     }
//     prevItemsKeyRef.current = currentKey;

//     let cancelled = false;
//     const PX_PER_SEC = 36;

//     const start = () => {
//       if (cancelled) return;
//       const distance = track.scrollWidth / 2; // two identical groups
//       if (distance <= 0) {
//         requestAnimationFrame(start);
//         return;
//       }

//       // Preserve current progress if updating from an existing running animation
//       let startProgress = 0;
//       if (tickerAnimRef.current) {
//         const currentTime = (tickerAnimRef.current.currentTime as number) || 0;
//         const duration = (tickerAnimRef.current.effect as any)?.getComputedTiming?.()?.duration || 1;
//         startProgress = duration > 0 ? (currentTime / duration) % 1 : 0;
//         tickerAnimRef.current.cancel();
//       }

//       const durationMs = (distance / PX_PER_SEC) * 1000;
//       const anim = track.animate(
//         [
//           { transform: "translate3d(0,0,0)" },
//           { transform: `translate3d(${-distance}px,0,0)` },
//         ],
//         { duration: durationMs, iterations: Infinity, easing: "linear" }
//       );

//       if (startProgress > 0) {
//         anim.currentTime = startProgress * durationMs;
//       }

//       const isNearTop = typeof window !== "undefined" && window.scrollY < 120;
//       const shouldPlay = tickerSectionVisibleRef.current || isNearTop;

//       if (!shouldPlay) {
//         anim.pause();
//       } else {
//         anim.play();
//         tickerSectionVisibleRef.current = true;
//         if (sectionRef.current) {
//           sectionRef.current.dataset.paused = "false";
//         }
//       }
//       tickerAnimRef.current = anim;
//     };

//     if (document.fonts?.status === "loaded") {
//       start();
//     } else {
//       (document.fonts?.ready ?? Promise.resolve()).then(start);
//     }

//     return () => {
//       cancelled = true;
//     };
//   }, [TICKER_ITEMS]);

//   // Clean up ticker animation on component unmount
//   useEffect(() => {
//     return () => {
//       tickerAnimRef.current?.cancel();
//       tickerAnimRef.current = null;
//     };
//   }, []);

//   // ── Master Entrance Choreography (Hooked into AnimationCoordinator)
//   // const runAnimation = (mode: AnimationMode, payload?: HeroStats | null) => {
//   //   if (payload) setHeroStats(payload);
//   //   const words = [
//   //     ...line1WordRefs.current,
//   //     ...line2WordRefs.current,
//   //     ...line3WordRefs.current,
//   //   ].filter(Boolean);

//   //   const reduced =
//   //     typeof window !== "undefined" &&
//   //     window.matchMedia("(prefers-reduced-motion: reduce)").matches;

//   //   if (reduced) {
//   //     gsap.set(
//   //       [eyebrowRef.current, subRef.current, ctaRef.current, statsGridRef.current],
//   //       { y: 0, opacity: 1 }
//   //     );
//   //     gsap.set(words, { yPercent: 0, opacity: 1 });
//   //     gsap.set(primaryArchRef.current, { clipPath: "none", opacity: 1 });
//   //     gsap.set([polaroidRef.current, voucherCardRef.current, sealRef.current], {
//   //       y: 0,
//   //       opacity: 1,
//   //       scale: 1,
//   //     });
//   //     if (brushPathRef.current) {
//   //       gsap.set(brushPathRef.current, { strokeDashoffset: 0 });
//   //     }
//   //     setCountersActive(true);
//   //     tickerRevealedRef.current = true;
//   //     return;
//   //   }

//   //   const isReveal = mode === "reveal";
//   //   const ease = isReveal ? "expo.out" : "power3.out";
//   //   const baseDuration = isReveal ? 0.85 : 0.45;
//   //   const baseDelay = isReveal ? 0.05 : 0.02;

//   //   const tl = gsap.timeline();

//   //   gsap.set(
//   //     [eyebrowRef.current, subRef.current, ctaRef.current, statsGridRef.current],
//   //     { y: 26, opacity: 0 }
//   //   );
//   //   gsap.set(words, { yPercent: 115, opacity: 0 });
//   //   gsap.set(primaryArchRef.current, {
//   //     clipPath: "inset(8% 0% 8% 0%)",
//   //     opacity: 0,
//   //   });
//   //   gsap.set([polaroidRef.current, voucherCardRef.current, sealRef.current], {
//   //     y: 32,
//   //     opacity: 0,
//   //     scale: 0.92,
//   //   });

//   //   // 1. Editorial Kicker
//   //   tl.to(
//   //     eyebrowRef.current,
//   //     { y: 0, opacity: 1, duration: isReveal ? baseDuration * 0.7 : 0.35, ease, clearProps: "transform" },
//   //     baseDelay
//   //   );

//   //   // 2. Monumental Headline Words
//   //   const lineDelay = baseDelay + (isReveal ? 0.15 : 0.05);
//   //   tl.call(() => setCountersActive(true), [], lineDelay);
//   //   tl.to(
//   //     words,
//   //     {
//   //       yPercent: 0,
//   //       opacity: 1,
//   //       duration: isReveal ? 0.8 : 0.45,
//   //       stagger: isReveal ? 0.06 : 0.035,
//   //       ease,
//   //       clearProps: "transform",
//   //     },
//   //     lineDelay
//   //   );

//   //   // 3. Hand-Brushed SVG Ink Stroke under "actually"
//   //   if (brushPathRef.current) {
//   //     tl.to(
//   //       brushPathRef.current,
//   //       {
//   //         strokeDashoffset: 0,
//   //         duration: 0.9,
//   //         ease: "power3.out",
//   //       },
//   //       lineDelay + (isReveal ? 0.35 : 0.12)
//   //     );
//   //   }

//   //   // 4. Documentary Arch Unmasking + Polaroid & Voucher Cards
//   //   tl.to(
//   //     primaryArchRef.current,
//   //     {
//   //       clipPath: "inset(0% 0% 0% 0%)",
//   //       opacity: 1,
//   //       duration: isReveal ? 0.9 : 0.6,
//   //       ease: "expo.out",
//   //       force3D: true,
//   //       clearProps: "clipPath",
//   //     },
//   //     lineDelay + (isReveal ? 0.1 : 0.04)
//   //   );

//   //   tl.to(
//   //     [polaroidRef.current, voucherCardRef.current, sealRef.current],
//   //     {
//   //       y: 0,
//   //       opacity: 1,
//   //       scale: 1,
//   //       duration: isReveal ? 0.85 : 0.55,
//   //       stagger: isReveal ? 0.1 : 0.05,
//   //       ease: isReveal ? "back.out(1.3)" : "power3.out",
//   //       clearProps: "transform",
//   //     },
//   //     lineDelay + (isReveal ? 0.42 : 0.14)
//   //   );

//   //   // 5. Story Copy, CTAs & Editorial Footnote Counters
//   //   tl.to(
//   //     [subRef.current, ctaRef.current, statsGridRef.current],
//   //     {
//   //       y: 0,
//   //       opacity: 1,
//   //       duration: isReveal ? baseDuration * 0.85 : 0.45,
//   //       stagger: isReveal ? 0.1 : 0.04,
//   //       ease,
//   //       clearProps: "transform",
//   //     },
//   //     lineDelay + (isReveal ? 0.28 : 0.08)
//   //   );

//   //   // 6. Ribbon of Gratitude Reveal
//   //   const tickerRevealAt = lineDelay + (isReveal ? 0.45 : 0.16);
//   //   const itemDuration = isReveal ? 0.45 : 0.3;
//   //   const itemStagger = isReveal ? 0.025 : 0.015;

//   //   if (!clonesReadyRef.current) {
//   //     pendingTickerRevealRef.current = {
//   //       tickerRevealAt,
//   //       itemDuration,
//   //       itemStagger,
//   //       isReveal,
//   //     };
//   //   } else {
//   //     const tickerSpans = tickerRef.current
//   //       ? Array.from(
//   //           tickerRef.current.querySelectorAll<HTMLElement>(".ticker-item-span")
//   //         )
//   //       : tickerItemRefs.current;

//   //     if (tickerSpans.length > 0) {
//   //       tl.to(
//   //         tickerSpans,
//   //         {
//   //           yPercent: 0,
//   //           opacity: 1,
//   //           duration: itemDuration,
//   //           stagger: itemStagger,
//   //           ease: "power3.out",
//   //           onComplete: () => {
//   //             tickerRevealedRef.current = true;
//   //           },
//   //         },
//   //         tickerRevealAt
//   //       );
//   //     } else {
//   //       tl.call(
//   //         () => {
//   //           tickerRevealedRef.current = true;
//   //         },
//   //         [],
//   //         tickerRevealAt + 0.1
//   //       );
//   //     }
//   //   }

//   //   if (sessionStorage.getItem(SEEN_KEY) !== "1") {
//   //     try {
//   //       sessionStorage.setItem(SEEN_KEY, "1");
//   //     } catch {}
//   //   }
//   // };

//   // useLayoutEffect(() => {
//   //   gsap.set(
//   //     [eyebrowRef.current, subRef.current, ctaRef.current, statsGridRef.current],
//   //     { y: 26, opacity: 0 }
//   //   );
//   //   gsap.set(
//   //     [
//   //       ...line1WordRefs.current,
//   //       ...line2WordRefs.current,
//   //       ...line3WordRefs.current,
//   //     ],
//   //     { yPercent: 115, opacity: 0 }
//   //   );
//   //   gsap.set(primaryArchRef.current, {
//   //     clipPath: "inset(8% 0% 8% 0%)",
//   //     opacity: 0,
//   //   });
//   //   gsap.set([polaroidRef.current, voucherCardRef.current, sealRef.current], {
//   //     y: 32,
//   //     opacity: 0,
//   //     scale: 0.92,
//   //   });

//   //   const unsub = registerAnimation(runAnimation);
//   //   return unsub;
//   // }, [registerAnimation]);

//     const getWords = () =>
//     [...line1WordRefs.current, ...line2WordRefs.current, ...line3WordRefs.current].filter(
//       (el): el is HTMLSpanElement => !!el && el.isConnected
//     );

//   const setHiddenState = () => {
//     prevProgressRef.current = -1;
//     gsap.set([eyebrowRef.current, subRef.current, ctaRef.current, statsGridRef.current], {
//       y: 26,
//       opacity: 0,
//     });
//     gsap.set(getWords(), { yPercent: 115, opacity: 0 });
//     gsap.set(primaryArchRef.current, { opacity: 0 });
//     gsap.set(archClipRef.current, { clipPath: "inset(8% 0% 8% 0%)" });
//     gsap.set(primaryImgRef.current, { scale: 1.08 });
//     gsap.set([polaroidRef.current, voucherCardRef.current, sealRef.current], {
//       y: 32,
//       opacity: 0,
//       scale: 0.92,
//     });
//     gsap.set(tickerWrapperRef.current, { yPercent: 100 });
//     gsap.set(progressFillRef.current, { xPercent: -100 });
//   };
//   const setWillChange = (on: boolean) => {
//     const tf = on ? "transform, opacity" : "auto";
//     getWords().forEach((el) => (el.style.willChange = tf));
//     [
//       eyebrowRef, subRef, ctaRef, statsGridRef,
//       polaroidRef, voucherCardRef, sealRef, tickerWrapperRef,
//     ].forEach((r) => {
//       if (r.current) r.current.style.willChange = tf;
//     });
//     if (primaryArchRef.current) primaryArchRef.current.style.willChange = on ? "opacity" : "auto";
//     if (archClipRef.current) archClipRef.current.style.willChange = on ? "clip-path" : "auto";
//     if (primaryImgRef.current) primaryImgRef.current.style.willChange = on ? "transform" : "auto";
//   };

//   const animateCounters = (delay = 0) => {
//     counterElsRef.current.forEach((el, i) => {
//       if (!el) return;
//       const target = liveRef.current.counters[i] ?? 0;
//       const prevTarget = prevCounterTargetsRef.current[i];
//       const proxy = (counterProxiesRef.current[i] ??= { v: 0 });

//       // If already tweening to the exact same target, don't interrupt or restart mid-flight
//       if (prevTarget !== undefined && prevTarget === target && proxy.v !== undefined && proxy.v > 0) {
//         return;
//       }
//       prevCounterTargetsRef.current[i] = target;

//       gsap.to(proxy, {
//         v: target,
//         duration: 1.5 + i * 0.2,
//         delay,
//         ease: "expo.out",
//         overwrite: "auto",
//         onUpdate: () => {
//           if (el.firstChild) el.firstChild.nodeValue = Math.round(proxy.v).toLocaleString();
//         },
//       });
//     });
//   };

//   const animateProgress = (delay = 0, duration = 1.2) => {
//     if (!progressFillRef.current) return;
//     const target = liveRef.current.progress;
//     if (prevProgressRef.current === target && prevProgressRef.current !== -1) {
//       return;
//     }
//     prevProgressRef.current = target;

//     gsap.to(progressFillRef.current, {
//       xPercent: -(100 - target),
//       duration,
//       delay,
//       ease: "expo.out",
//       overwrite: "auto",
//     });
//   };

//   // ── Master Entrance Choreography (Hooked into AnimationCoordinator)
//   // Opacity / transform / clip-path only. Stats sync comes from the coordinator effect above.
//   // const runAnimation = (mode: AnimationMode) => {
//   //   const runAnimation = (mode: AnimationMode, payload?: HeroStats | null) => {
//   //   if (payload) setHeroStats(payload);
//   //   hasRunRef.current = true;
//   //   introTlRef.current?.kill();
//   //   introActiveRef.current = true;

//   //   // The hero is being revealed to the user: guarantee ticker & seal are active
//   //   tickerSectionVisibleRef.current = true;
//   //   if (sectionRef.current) {
//   //     sectionRef.current.dataset.paused = "false";
//   //   }
//   //   tickerAnimRef.current?.play();

//   //   const reduced =
//   //     typeof window !== "undefined" &&
//   //     window.matchMedia("(prefers-reduced-motion: reduce)").matches;

//   //   if (reduced) {
//   //     gsap.set([eyebrowRef.current, subRef.current, ctaRef.current, statsGridRef.current], {
//   //       y: 0,
//   //       opacity: 1,
//   //     });
//   //     gsap.set(getWords(), { yPercent: 0, opacity: 1 });
//   //     gsap.set(primaryArchRef.current, { opacity: 1 });
//   //     gsap.set(archClipRef.current, { clipPath: "none" });
//   //     gsap.set(primaryImgRef.current, { scale: 1 });
//   //     gsap.set([polaroidRef.current, voucherCardRef.current, sealRef.current], {
//   //       y: 0,
//   //       opacity: 1,
//   //       scale: 1,
//   //     });
//   //     gsap.set(tickerWrapperRef.current, { yPercent: 0 });
//   //     gsap.set(progressFillRef.current, { xPercent: -(100 - liveRef.current.progress) });
//   //     if (brushPathRef.current) gsap.set(brushPathRef.current, { strokeDashoffset: 0 });
//   //     counterElsRef.current.forEach((el, i) => {
//   //       if (el?.firstChild)
//   //         el.firstChild.nodeValue = (liveRef.current.counters[i] ?? 0).toLocaleString();
//   //     });
//   //     countersPlayedRef.current = true;
//   //     introActiveRef.current = false;
//   //     requestAnimationFrame(() => ScrollTrigger.refresh());
//   //     return;
//   //   }

//   //   const isReveal = mode === "reveal";
//   //   const ease = isReveal ? "expo.out" : "power3.out";
//   //   const baseDuration = isReveal ? 0.85 : 0.45;
//   //   const baseDelay = isReveal ? 0.05 : 0.02;
//   //   const lineDelay = baseDelay + (isReveal ? 0.15 : 0.05);
//   //   const archAt = lineDelay + (isReveal ? 0.1 : 0.04);
//   //   const cardsAt = lineDelay + (isReveal ? 0.42 : 0.14);
//   //   const copyAt = lineDelay + (isReveal ? 0.28 : 0.08);
//   //   const tickerAt = lineDelay + (isReveal ? 0.45 : 0.16);

//   //   setHiddenState();
//   //   // const tl = gsap.timeline({ paused: true });
//   //   //   const tl = gsap.timeline({
//   //   //   paused: true,
//   //   //   onStart: () => gsap.ticker.lagSmoothing(500, 33),
//   //   //   onComplete: () => gsap.ticker.lagSmoothing(0),
//   //   // });
//   //       const tl = gsap.timeline({
//   //     paused: true,
//   //     onComplete: () => {
//   //       introActiveRef.current = false;
//   //       tickerSectionVisibleRef.current = true;
//   //       if (sectionRef.current) {
//   //         sectionRef.current.dataset.paused = "false";
//   //       }
//   //       tickerAnimRef.current?.play();
//   //       if (pendingStatsRef.current) {
//   //         setHeroStats(pendingStatsRef.current);
//   //         pendingStatsRef.current = null;
//   //       }
//   //     },
//   //   });
//   //   introTlRef.current = tl;

//   //   // 1. Kicker
//   //   tl.to(
//   //     eyebrowRef.current,
//   //     { y: 0, opacity: 1, duration: isReveal ? baseDuration * 0.7 : 0.35, ease, clearProps: "transform" },
//   //     baseDelay
//   //   );

//   //   // 2. Headline words
//   //   tl.to(
//   //     getWords(),
//   //     {
//   //       yPercent: 0,
//   //       opacity: 1,
//   //       duration: isReveal ? 0.8 : 0.45,
//   //       stagger: isReveal ? 0.06 : 0.05,
//   //       ease,
//   //       clearProps: "transform",
//   //     },
//   //     lineDelay
//   //   );

//   //   // 3. Brush underline
//   //   if (brushPathRef.current) {
//   //     tl.to(
//   //       brushPathRef.current,
//   //       { strokeDashoffset: 0, duration: 0.9, ease: "power3.out" },
//   //       // lineDelay + (isReveal ? 0.35 : 0.12)
//   //       lineDelay + (isReveal ? 0.5 : 0.2)
//   //     );
//   //   }

//   //   // 4. Arch: frame fades, photo unmasks inside it (shadow never clipped), image settles
//   //   tl.to(
//   //     primaryArchRef.current,
//   //     { opacity: 1, duration: isReveal ? 0.5 : 0.3, ease: "power2.out" },
//   //     archAt
//   //   );
//   //   tl.to(
//   //     archClipRef.current,
//   //     {
//   //       clipPath: "inset(0% 0% 0% 0%)",
//   //       duration: isReveal ? 1.0 : 0.6,
//   //       ease: "expo.out",
//   //       clearProps: "clipPath",
//   //     },
//   //     archAt
//   //   );
//   //   tl.to(
//   //     primaryImgRef.current,
//   //     { scale: 1, duration: isReveal ? 1.4 : 0.8, ease: "expo.out" },
//   //     archAt
//   //   );

//   //   // 5. Polaroid, voucher, seal
//   //   tl.to(
//   //     [polaroidRef.current, voucherCardRef.current, sealRef.current],
//   //     {
//   //       y: 0,
//   //       opacity: 1,
//   //       scale: 1,
//   //       duration: isReveal ? 0.85 : 0.55,
//   //       stagger: isReveal ? 0.09 : 0.05,
//   //       ease,
//   //       clearProps: "transform",
//   //     },
//   //     cardsAt
//   //   );
//   //   tl.call(() => animateProgress(0, isReveal ? 1.2 : 0.7), [], cardsAt + 0.15);

//   //   // 6. Copy, CTAs, counters (counting starts when the grid becomes visible)
//   //   tl.to(
//   //     [subRef.current, ctaRef.current, statsGridRef.current],
//   //     {
//   //       y: 0,
//   //       opacity: 1,
//   //       duration: isReveal ? baseDuration * 0.85 : 0.45,
//   //       stagger: isReveal ? 0.09 : 0.05,
//   //       ease,
//   //       clearProps: "transform",
//   //     },
//   //     copyAt
//   //   );
//   //   tl.call(
//   //     () => {
//   //       countersPlayedRef.current = true;
//   //       animateCounters();
//   //     },
//   //     [],
//   //     copyAt + 0.1
//   //   );

//   //   // 7. Ribbon rises from the bottom edge as ONE element
//   //   tl.to(
//   //     tickerWrapperRef.current,
//   //     { yPercent: 0, duration: isReveal ? 0.8 : 0.4, ease },
//   //     tickerAt
//   //   );
//   //   tl.call(
//   //     () => {
//   //       tickerSectionVisibleRef.current = true;
//   //       if (sectionRef.current) {
//   //         sectionRef.current.dataset.paused = "false";
//   //       }
//   //       if (tickerAnimRef.current) {
//   //         tickerAnimRef.current.play();
//   //       }
//   //     },
//   //     [],
//   //     tickerAt
//   //   );

//   //   // Don't start until fonts + hero photo are ready.
//   //   // Cap reduced 800ms -> 350ms: on 60Hz battery the old cap caused a visible
//   //   // half-second freeze between preloader handoff and first headline motion.
//   //   // Promote headline word layers to GPU before the tl starts to avoid
//   //   // mid-animation compositing stutter (the classic first-frame judder).
//   //   getWords().forEach((el) => {
//   //     if (el) (el as HTMLElement).style.willChange = "transform, opacity";
//   //   });
//   //   if (primaryArchRef.current) primaryArchRef.current.style.willChange = "opacity";
//   //   if (archClipRef.current) archClipRef.current.style.willChange = "clip-path";
//   //   if (primaryImgRef.current) primaryImgRef.current.style.willChange = "transform";

//   //   Promise.race([
//   //     Promise.all([
//   //       document.fonts?.ready,
//   //       primaryImgRef.current?.offsetParent
//   //         ? primaryImgRef.current.decode?.().catch(() => {})
//   //         : undefined,
//   //     ]),
//   //     new Promise((r) => setTimeout(r, 350)),
//   //   ]).then(() => {
//   //     if (introTlRef.current === tl) {
//   //       tl.play();
//   //       // Release will-change after entrance completes to free GPU memory
//   //       tl.eventCallback("onComplete", () => {
//   //         getWords().forEach((el) => {
//   //           if (el) (el as HTMLElement).style.willChange = "auto";
//   //         });
//   //         if (primaryImgRef.current) primaryImgRef.current.style.willChange = "auto";
//   //         if (archClipRef.current) archClipRef.current.style.willChange = "auto";
//   //         if (primaryArchRef.current) primaryArchRef.current.style.willChange = "auto";
//   //       });
//   //     }
//   //   });

//   //   try {
//   //     if (sessionStorage.getItem(SEEN_KEY) !== "1") sessionStorage.setItem(SEEN_KEY, "1");
//   //   } catch {}
//   // };

//   const runAnimation = (mode: AnimationMode, payload?: HeroStats | null) => {
//   if (payload) setHeroStats(payload);
//   hasRunRef.current = true;
//   introTlRef.current?.kill();
//   introActiveRef.current = true;

//   // Hero is being revealed: guarantee ticker & seal are active
//   tickerSectionVisibleRef.current = true;
//   if (sectionRef.current) sectionRef.current.dataset.paused = "false";
//   tickerAnimRef.current?.play();

//   const flushPendingStats = () => {
//     if (pendingStatsRef.current) {
//       setHeroStats(pendingStatsRef.current);
//       pendingStatsRef.current = null;
//     }
//   };

//   const reduced =
//     typeof window !== "undefined" &&
//     window.matchMedia("(prefers-reduced-motion: reduce)").matches;

//   if (reduced) {
//     gsap.set([eyebrowRef.current, subRef.current, ctaRef.current, statsGridRef.current], {
//       y: 0,
//       opacity: 1,
//     });
//     gsap.set(getWords(), { yPercent: 0, opacity: 1 });
//     gsap.set(primaryArchRef.current, { opacity: 1 });
//     gsap.set(archClipRef.current, { clipPath: "none" });
//     gsap.set(primaryImgRef.current, { scale: 1 });
//     gsap.set([polaroidRef.current, voucherCardRef.current, sealRef.current], {
//       y: 0,
//       opacity: 1,
//       scale: 1,
//     });
//     gsap.set(tickerWrapperRef.current, { yPercent: 0 });
//     gsap.set(progressFillRef.current, { xPercent: -(100 - liveRef.current.progress) });
//     if (brushPathRef.current) gsap.set(brushPathRef.current, { strokeDashoffset: 0 });
//     counterElsRef.current.forEach((el, i) => {
//       if (el?.firstChild)
//         el.firstChild.nodeValue = (liveRef.current.counters[i] ?? 0).toLocaleString();
//     });
//     countersPlayedRef.current = true;
//     introActiveRef.current = false;
//     flushPendingStats();
//     requestAnimationFrame(() => ScrollTrigger.refresh());
//     return;
//   }

//   const isReveal = mode === "reveal";
//   const ease = isReveal ? "expo.out" : "power3.out";
//   const baseDuration = isReveal ? 0.85 : 0.45;
//   const baseDelay = isReveal ? 0.05 : 0.02;
//   const lineDelay = baseDelay + (isReveal ? 0.15 : 0.05);
//   const archAt = lineDelay + (isReveal ? 0.1 : 0.04);
//   const cardsAt = lineDelay + (isReveal ? 0.42 : 0.14);
//   const copyAt = lineDelay + (isReveal ? 0.28 : 0.08);
//   const tickerAt = lineDelay + (isReveal ? 0.45 : 0.16);
//   const PREP_CAP_MS = 350;

//   // Promote layers BEFORE the hidden state is applied so the first opacity/transform
//   // write lands on already-composited layers (no first-frame judder).
//   setWillChange(true);
//   setHiddenState();

//   const tl = gsap.timeline({
//     paused: true,
//     // Single onComplete: eventCallback() would REPLACE this, so everything lives here.
//     onComplete: () => {
//       introActiveRef.current = false;
//       tickerSectionVisibleRef.current = true;
//       if (sectionRef.current) sectionRef.current.dataset.paused = "false";
//       tickerAnimRef.current?.play();
//       setWillChange(false);
//       flushPendingStats();
//     },
//   });
//   introTlRef.current = tl;

//   // 1. Kicker
//   tl.to(
//     eyebrowRef.current,
//     { y: 0, opacity: 1, duration: isReveal ? baseDuration * 0.7 : 0.35, ease, clearProps: "transform" },
//     baseDelay
//   );

//   // 2. Headline words
//   tl.to(
//     getWords(),
//     {
//       yPercent: 0,
//       opacity: 1,
//       duration: isReveal ? 0.8 : 0.45,
//       stagger: isReveal ? 0.06 : 0.05,
//       ease,
//       clearProps: "transform",
//     },
//     lineDelay
//   );

//   // 3. Brush underline
//   if (brushPathRef.current) {
//     tl.to(
//       brushPathRef.current,
//       { strokeDashoffset: 0, duration: 0.9, ease: "power3.out" },
//       lineDelay + (isReveal ? 0.5 : 0.2)
//     );
//   }

//   // 4. Arch: frame fades, photo unmasks inside it, image settles
//   tl.to(
//     primaryArchRef.current,
//     { opacity: 1, duration: isReveal ? 0.5 : 0.3, ease: "power2.out" },
//     archAt
//   );
//   tl.to(
//     archClipRef.current,
//     {
//       clipPath: "inset(0% 0% 0% 0%)",
//       duration: isReveal ? 1.0 : 0.6,
//       ease: "expo.out",
//       clearProps: "clipPath",
//     },
//     archAt
//   );
//   tl.to(
//     primaryImgRef.current,
//     { scale: 1, duration: isReveal ? 1.4 : 0.8, ease: "expo.out" },
//     archAt
//   );

//   // 5. Polaroid, voucher, seal
//   tl.to(
//     [polaroidRef.current, voucherCardRef.current, sealRef.current],
//     {
//       y: 0,
//       opacity: 1,
//       scale: 1,
//       duration: isReveal ? 0.85 : 0.55,
//       stagger: isReveal ? 0.09 : 0.05,
//       ease,
//       clearProps: "transform",
//     },
//     cardsAt
//   );
//   tl.call(() => animateProgress(0, isReveal ? 1.2 : 0.7), [], cardsAt + 0.15);

//   // 6. Copy, CTAs, counters
//   tl.to(
//     [subRef.current, ctaRef.current, statsGridRef.current],
//     {
//       y: 0,
//       opacity: 1,
//       duration: isReveal ? baseDuration * 0.85 : 0.45,
//       stagger: isReveal ? 0.09 : 0.05,
//       ease,
//       clearProps: "transform",
//     },
//     copyAt
//   );
//   tl.call(
//     () => {
//       countersPlayedRef.current = true;
//       animateCounters();
//     },
//     [],
//     copyAt + 0.1
//   );

//   // 7. Ribbon rises as ONE element
//   tl.to(tickerWrapperRef.current, { yPercent: 0, duration: isReveal ? 0.8 : 0.4, ease }, tickerAt);
//   tl.call(
//     () => {
//       tickerSectionVisibleRef.current = true;
//       if (sectionRef.current) sectionRef.current.dataset.paused = "false";
//       tickerAnimRef.current?.play();
//     },
//     [],
//     tickerAt
//   );

//   // Wait for fonts + (already pre-decoded) photo, capped so the handoff never stalls.
//   Promise.race([
//     Promise.all([
//       document.fonts?.ready,
//       primaryImgRef.current?.decode?.().catch(() => {}),
//     ]),
//     new Promise((r) => setTimeout(r, PREP_CAP_MS)),
//   ]).then(() => {
//     if (introTlRef.current === tl) tl.play();
//   });

//   try {
//     if (sessionStorage.getItem(SEEN_KEY) !== "1") sessionStorage.setItem(SEEN_KEY, "1");
//   } catch {}
// };

//   useLayoutEffect(() => {
//     // Don't re-hide a hero that already played if registerAnimation's identity changes
//     if (!hasRunRef.current) setHiddenState();
//     const unsub = registerAnimation(runAnimation);
//     return unsub;
//   }, [registerAnimation]);

//   // useEffect(() => () => introTlRef.current?.kill(), []);
//   //   useEffect(
//   //   () => () => {
//   //     introTlRef.current?.kill();
//   //     // gsap.ticker.lagSmoothing(0);
//   //     gsap.ticker.lagSmoothing(500, 33);
//   //   },
//   //   []
//   // );
//   // Pre-decode the hero photo while the preloader is still on screen
// useEffect(() => {
//   const src = EDITORIAL_ASSETS.hero.primaryPortrait as unknown;
//   if (typeof src !== "string") return;
//   const img = new Image();
//   img.src = src;
//   img.decode?.().catch(() => {});
// }, []);

// useEffect(() => () => introTlRef.current?.kill(), []);

//   // Late/fresh stats tween from the value on screen
//   useEffect(() => {
//     if (!countersPlayedRef.current) return;
//     animateCounters();
//     animateProgress(0, 0.8);
//   }, [heroStats]); // eslint-disable-line react-hooks/exhaustive-deps

//     // Menu open → nothing animates behind the glass
//   useEffect(() => {
//     const onNav = (e: Event) => {
//       const open = Boolean((e as CustomEvent<{ open: boolean }>).detail?.open);
//       const section = sectionRef.current;
//       if (open) {
//         tickerAnimRef.current?.pause();
//         if (section) section.dataset.paused = "true";
//       } else if (tickerSectionVisibleRef.current) {
//         tickerAnimRef.current?.play();
//         if (section) section.dataset.paused = "false";
//       }
//     };
//     window.addEventListener("navmenu:toggle", onNav);
//     return () => window.removeEventListener("navmenu:toggle", onNav);
//   }, []);

//   const progressPercent = heroStats?.progress?.percent ?? 68;
//   const raisedK = Math.round((heroStats?.progress?.raised ?? 2750000) / 1000);
//   const goalK = Math.round((heroStats?.progress?.goal ?? 4000000) / 1000);

//   return (
//     <section
//       ref={sectionRef}
//       // className="relative h-svh max-h-svh flex flex-col justify-between overflow-hidden bg-background text-foreground pt-14 sm:pt-[3.75rem] select-none"
//       data-paused="false"
//       // className="group/hero relative h-svh min-h-svh lg:h-svh flex flex-col justify-between overflow-x-hidden overflow-y-visible lg:overflow-hidden bg-background text-foreground pt-14 sm:pt-[3.75rem] select-none"
//       className="group/hero relative min-h-svh flex flex-col justify-between overflow-hidden bg-background text-foreground pt-14 sm:pt-[3.75rem] select-none"
//     >
//       {/* Ensures 35mm Film LUT is active even if Navbar is commented out in Index1.tsx */}
//       <EditorialFilmFilter />

//       {/* ── Warm Sunlight Aura + Ethiopian Highland Topographic Contours ── */}
//       <div
//         aria-hidden="true"
//         className="absolute inset-0 pointer-events-none"
//         style={{
//           background:
//             "radial-gradient(ellipse 65% 55% at 72% 38%, hsl(var(--primary) / 0.11), transparent 70%), radial-gradient(ellipse 50% 45% at 20% 75%, hsl(var(--accent) / 0.08), transparent 65%)",
//         }}
//       />
//       <HighlandContoursSVG />

//       {/* ── Main 12-Column Editorial Spread ─────────────────────────────── */}
//       <div className="flex-1 min-h-0 container mx-auto px-5 sm:px-6 lg:px-8 py-3 sm:py-5 lg:py-4 flex flex-col justify-between lg:justify-center relative z-10">
//         <div className="w-full flex-1 flex flex-col justify-between lg:grid lg:grid-cols-12 gap-5 lg:gap-8 xl:gap-12 lg:items-center">
//           {/* LEFT 7 COLUMNS: Human Editorial Narrative & Archival Counters */}
//           <div className="lg:col-span-7 flex flex-col justify-between sm:justify-evenly lg:justify-center h-full lg:h-auto py-1 sm:py-2">
//             {/* Editorial Issue Kicker */}
//             <div
//               ref={eyebrowRef}
//               className="inline-flex flex-wrap items-center gap-2 sm:gap-2.5 mb-3 sm:mb-3.5"
//             >
//               <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/12 border border-primary/30 text-primary text-xs font-medium">
//                 <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
//                 {t("hero.eyebrow", "Aid dispatch — Addis Ababa")}
//               </span>
//               {/* <span className="font-serif italic text-xs sm:text-sm text-muted-foreground">
//                 • 100% Direct-to-Household Stewardship
//               </span> */}
//             </div>

//             {/* Monumental Editorial Serif + Display Headline */}
//             <div className="relative mb-2 sm:mb-3">
//               {/* <h1 className="font-display font-black leading-[0.98] tracking-[-0.035em] text-[clamp(2.85rem,9.8vw,5.5rem)] text-foreground"> */}
//               <h1 className="font-display font-black leading-[0.98] tracking-[-0.035em] text-[clamp(3.85rem,min(9.8vw,12svh),5.5rem)] text-foreground">
//                 {/* Line 1: "Aid that" */}
//                 <span className="block">
//                   <MaskedWords
//                     text={t("hero.line1", "Aid that")}
//                     className="text-foreground"
//                     wordRefs={line1WordRefs}
//                   />
//                 </span>

//                 {/* Line 2: "actually" (Italic Editorial Serif + Hand-Brushed SVG Underline) */}
//                 <span className="block my-1 sm:my-1.5">
//                   <span className="relative inline-block pb-1 -mb-3 pt-1 -mt-1">
//                     <MaskedWords
//                       text={t("hero.line2", "actually")}
//                       className="font-serif italic font-normal tracking-[-0.01em] text-foreground pr-2"
//                       wordRefs={line2WordRefs}
//                     />
//                     <HandBrushedUnderline pathRef={brushPathRef} />
//                   </span>
//                 </span>

//                 {/* Line 3: "arrives." */}
//                 <span className="flex items-center gap-4 sm:gap-6 mt-1 sm:mt-1.5 pt-2">
//                   <MaskedWords
//                     text={t("hero.line3", "arrives.")}
//                     className="text-primary"
//                     wordRefs={line3WordRefs}
//                   />
//                 </span>
//               </h1>
//             </div>

//             {/* Editorial Lead Paragraph */}
//             <p
//               ref={subRef}
//               className="text-[15px] sm:text-base xl:text-lg leading-[1.65] text-muted-foreground/90 max-w-[48ch] mt-1 mb-4 sm:my-5 font-normal"
//             >
//               {t(
//                 "hero.subtitle",
//                 "Amana connects donors directly with families in Addis Ababa. No black box. Every birr tracked, every family named."
//               )}
//             </p>

//             {/* Tactile CTAs */}
//             <div
//               ref={ctaRef}
//               // className="flex flex-wrap items-center gap-3.5 sm:gap-4.5 my-2.5 sm:my-4"
//               className="flex flex-wrap items-center gap-3.5 sm:gap-4 mt-5 mb-3.5 sm:my-4"
//             >
//               <Link to="/payment">
//                 <button
//                   type="button"
//                   // className="group relative inline-flex items-center gap-2.5 bg-primary text-primary-foreground font-semibold text-xs sm:text-sm px-6 sm:px-7 h-11 sm:h-12 min-h-[44px] rounded-full shadow-md hover:shadow-glow transition-[transform,box-shadow,background-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)]:hover:scale-[1.02] active:scale-[0.96]"
//                   className="group relative inline-flex items-center gap-2.5 bg-primary text-primary-foreground font-semibold text-[13px] sm:text-sm px-6 sm:px-7 h-11 sm:h-12 min-h-[44px] rounded-full shadow-md hover:shadow-glow transition-[transform,box-shadow,background-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)]:hover:scale-[1.02] active:scale-[0.96]"
//                 >
//                   <span>{t("hero.ctaPrimary", "Donate now")}</span>
//                   {/* <span className="w-6 h-6 rounded-full bg-primary-foreground/15 flex items-center justify-center transition-transform duration-300 group-hover:translate-x-1"> */}
//                   <span className="w-6 h-6 rounded-full bg-primary-foreground/15 flex items-center justify-center transition-transform duration-300 [@media(hover:hover)]:group-hover:translate-x-1">
//                     <ArrowRight className="w-3.5 h-3.5" />
//                   </span>
//                 </button>
//               </Link>

//               <button
//                 type="button"
//                 onClick={(e) => {
//                   e.preventDefault();
//                   lenis?.scrollTo("#impact");
//                 }}
//                 // className="group inline-flex items-center gap-2 px-4.5 sm:px-5.5 h-11 sm:h-12 min-h-[44px] rounded-full border border-border/90 bg-card/50 hover:bg-card hover:border-primary/50 text-foreground font-medium text-xs sm:text-sm transition-[background-color,border-color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96]"
//                 className="group inline-flex items-center gap-2 px-[18px] sm:px-[22px] h-11 sm:h-12 min-h-[44px] rounded-full border border-border/90 bg-card/50 hover:bg-card hover:border-primary/50 text-foreground font-medium text-[13px] sm:text-sm transition-[background-color,border-color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96]"
//               >
//                 <span className="font-serif italic text-sm sm:text-base text-primary">
//                   See
//                 </span>
//                 <span>{t("hero.ctaSecondary", "See our impact")}</span>
//                 {/* <ArrowDownRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 group-hover:translate-y-0.5 transition-transform" /> */}
//                 <ArrowDownRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary [@media(hover:hover)]:group-hover:translate-x-0.5 [@media(hover:hover)]:group-hover:translate-y-0.5 transition-transform" />
//               </button>
//             </div>

//             {/* 3-Column Archival Footnote Counters (Visible on BOTH Mobile & Desktop) */}
//             <div
//               ref={statsGridRef}
//               // className="grid grid-cols-3 gap-3.5 sm:gap-6 max-w-lg mt-4 sm:mt-5 pt-3 sm:pt-4 border-t border-border/70"
//               className="grid grid-cols-3 gap-3.5 sm:gap-6 max-w-lg mt-8 sm:mt-5"
//             >
//               {COUNTER_TARGETS.map((item, i) => (
//                 <EditorialCounterCell
//                   key={item.label}
//                   item={item}
//                   // active={countersActive}
//                   // index={i}
//                   numRef={(el) => {
//                     counterElsRef.current[i] = el;
//                   }}
//                 />
//               ))}
//             </div>
//           </div>

//           {/* RIGHT 5 COLUMNS: The Documentary Diptych & Live Stewardship Voucher */}
//           <div className="hidden lg:flex lg:col-span-5 relative items-center justify-center">
//             <div className="relative w-full max-w-[460px] sm:max-w-[500px] lg:max-w-[560px] xl:max-w-[600px] mx-auto">
//               {/* Rotating Verification Stamp (Top-Left of Arch) */}
//               <div
//                 ref={sealRef}
//                 style={{ opacity: 0 }}
//                 // className="absolute -top-6 -left-4 sm:-top-7 sm:-left-6 z-30 w-24 h-24 sm:w-28 sm:h-28 bg-background rounded-full border border-border/80 p-1.5 shadow-lg overflow-hidden"
//                 className="absolute -top-6 -left-4 sm:-top-7 sm:-left-6 z-30 w-28 h-28 xl:w-32 xl:h-32 bg-background rounded-full border border-border/80 p-1.5 shadow-lg overflow-hidden"
//               >
//                 <DirectArrivalSeal className="w-full h-full" />
//               </div>

//               {/* Layer 1: Primary Documentary Arch Frame */}
//               <div
//                 ref={primaryArchRef}
//                 className="relative overflow-hidden rounded-t-[160px] rounded-b-2xl border border-border/80 bg-card aspect-[4/5] max-h-[340px] sm:max-h-[440px] lg:max-h-[min(68vh,620px)] shadow-2xl [transform:translateZ(0)] isolation-isolate"
//               >
//                 {/* <EditorialImage
//                   ref={primaryImgRef} */}
//                 <div ref={archClipRef} className="absolute inset-0">
//                 <EditorialImage
//                   ref={primaryImgRef}
//                   src={EDITORIAL_ASSETS.hero.primaryPortrait}
//                   enableFilmGrade={false}
//                   alt={t(
//                     "hero.imageAlt",
//                     "Children smiling in a community supported by Amana in Addis Ababa"
//                   )}
//                   subcaption="Field Dispatch · Kirkos Sub-City"
//                   // caption="Addis Ababa Neighborhood Edir Network"
//                   containerClassName="w-full h-full"
//                   // className="w-full h-[112%]  object-cover"
//                   className="absolute inset-0 w-full h-full object-cover object-top"
//                 />
//                 </div>
//               </div>

//               {/* Layer 2: Overlapping Field Polaroid Snapshot (Bottom-Left) */}
//               <div
//                 ref={polaroidRef}
//                 className="hidden sm:block absolute -bottom-5 -left-5 xl:-left-7 z-20 w-32 sm:w-36 xl:w-40 -rotate-3"
//               >
//                 <div
//                   ref={polaroidInnerRef}
//                   className="w-full rounded-xl bg-card border border-border p-2 sm:p-2.5 shadow-xl will-change-transform [transform:translateZ(0)]"
//                 >
//                   <div className="relative aspect-[4/3] rounded-lg overflow-hidden mb-1.5">
//                     <EditorialImage
//                       src={EDITORIAL_ASSETS.hero.secondaryDetail}
//                       alt="Direct household distribution"
//                       fallbackIndex={1}
//                       containerClassName="w-full h-full"
//                       className="w-full h-full object-cover"
//                     />
//                   </div>
//                   <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-medium text-foreground">
//                     <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-primary shrink-0" />
//                     <span className="truncate">Verified Handover</span>
//                   </div>
//                   <p className="font-serif italic text-[10px] sm:text-[11px] text-muted-foreground leading-tight mt-0.5">
//                     Zero intermediaries
//                   </p>
//                 </div>
//               </div>

//               {/* Layer 3: Floating Community Stewardship Voucher Card (Bottom-Right) */}
//               <div
//                 ref={voucherCardRef}
//                 className="relative sm:absolute mt-4 sm:mt-0 sm:-bottom-5 sm:-right-3 xl:-right-5 z-20 w-48 sm:w-52 xl:w-56 rounded-2xl bg-card  border border-border/90 p-3 sm:p-3.5 shadow-2xl overflow-hidden flex flex-col justify-between"
//               >
//                 {/* Bespoke Engraved Watermark Behind Voucher Content */}
//                 <div
//                   aria-hidden="true"
//                   className="pointer-events-none absolute -right-4 -bottom-4 text-primary/15"
//                 >
//                   <BotanicalBranchSVG className="w-20 h-20 sm:w-24 sm:h-24" />
//                 </div>
//                 <div
//                   aria-hidden="true"
//                   className="pointer-events-none absolute -left-5 -top-5 text-accent/10"
//                 >
//                   <ClayVesselSVG className="w-16 h-16 sm:w-20 sm:h-20" />
//                 </div>

//                 <div className="relative z-10 flex items-center justify-between gap-2 mb-2">
//                   <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
//                     <HeartHandshake className="w-4 h-4 text-primary shrink-0" />
//                     <span>
//                       {t("hero.counters.fundProgress", "Community Fund")}
//                     </span>
//                   </span>
//                   <span className="font-serif italic text-sm font-semibold text-primary">
//                     {progressPercent}%
//                   </span>
//                 </div>

//                 {/* Tactile Progress Bar */}
//                 {/* <div className="relative z-10 h-2 w-full bg-muted rounded-full overflow-hidden mb-2">
//                   <div
//                     className="h-full bg-primary rounded-full transition-[width] duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]"
//                     style={{
//                       width: countersActive ? `${progressPercent}%` : "0%",
//                     }}
//                   />
//                 </div> */}
//                 {/* <div ref={progressFillRef} className="h-full w-full bg-primary rounded-full" /> */}
//                 <div className="relative z-10 h-2 w-full bg-muted rounded-full overflow-hidden mb-2">
//                   <div ref={progressFillRef} className="h-full w-full bg-primary rounded-full" />
//                 </div>

//                 <div className="relative z-10 flex items-center justify-between text-[11px] text-muted-foreground">
//                   <span>
//                     {t(
//                       "hero.counters.raisedOf",
//                       "ETB {{raised}}K of {{goal}}K",
//                       {
//                         raised: raisedK,
//                         goal: goalK,
//                       }
//                     )}
//                   </span>
//                   <Link
//                     to="/payment"
//                     className="font-semibold text-primary hover:underline"
//                   >
//                     Contribute →
//                   </Link>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* ── Bottom Community Ribbon of Gratitude (Ticker) ───────────────── */}
//       <div
//         ref={tickerWrapperRef}
//         className="relative z-10 border-t border-border/70 bg-card/45 overflow-hidden select-none"
//         aria-hidden="true"
//       >
//         <div
//           className="absolute left-0 top-0 bottom-0 w-16 z-10 pointer-events-none"
//           style={{
//             background:
//               "linear-gradient(to right, hsl(var(--background)), transparent)",
//           }}
//         />
//         <div
//           className="absolute right-0 top-0 bottom-0 w-16 z-10 pointer-events-none"
//           style={{
//             background:
//               "linear-gradient(to left, hsl(var(--background)), transparent)",
//           }}
//         />

//         {/* <div
//           ref={tickerRef}
//           className="flex items-center will-change-transform py-2 sm:py-2.5"
//           style={{ width: "max-content" }}
//         >
//           <div ref={tickerInnerRef} className="flex items-center gap-0 shrink-0">
//             {TICKER_ITEMS.map((item, i) => {
//               const isAmharicGlyph = /^[\u1200-\u137F]+$/.test(item);
//               return (
//                 <div
//                   key={i}
//                   ref={(el) => {
//                     if (el) tickerItemRefs.current[i] = el;
//                   }}
//                   className="flex items-center shrink-0 overflow-hidden"
//                 >
//                   <span
//                     className={`ticker-item-span whitespace-nowrap px-3 inline-block will-change-transform ${
//                       isAmharicGlyph
//                         ? "font-serif italic text-sm text-primary font-semibold"
//                         : "text-xs font-medium tracking-wide text-foreground/80"
//                     }`}
//                   >
//                     {item}
//                   </span>
//                   <StarOrnament />
//                 </div>
//               );
//             })}
//           </div>
//         </div> */}
//         <div ref={tickerRef} className="flex items-center w-max py-2 sm:py-2.5">
//           {[0, 1].map((group) => (
//             <div key={group} className="flex items-center shrink-0" aria-hidden="true">
//               {[0, 1, 2].flatMap((rep) =>
//                 TICKER_ITEMS.map((item, i) => {
//                   const isAmharicGlyph = /^[\u1200-\u137F]+$/.test(item);
//                   return (
//                     <div key={`${rep}-${i}`} className="flex items-center shrink-0">
//                       <span
//                         className={`whitespace-nowrap px-3 inline-block ${
//                           isAmharicGlyph
//                             ? "font-serif italic text-sm text-primary font-semibold"
//                             : "text-xs font-medium tracking-wide text-foreground/80"
//                         }`}
//                       >
//                         {item}
//                       </span>
//                       <StarOrnament />
//                     </div>
//                   );
//                 })
//               )}
//             </div>
//           ))}
//         </div>
//       </div>
//     </section>
//   );
// }

//proper proper replacement hopefully
import React, {
  useRef,
  useLayoutEffect,
  useEffect,
  useState,
  useMemo,
} from "react";
import { Link } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { TransitionLink } from "@/components/ViewTransition";
import { useTranslation } from "react-i18next";
import { useLenis } from "lenis/react";
import { ArrowRight, ArrowDownRight, HeartHandshake, CheckCircle2 } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  useAnimationCoordinator,
  type AnimationMode,
} from "@/components/AnimationCoordinator";
import { heroApi } from "@/services/api.service";
import type { HeroStats } from "@/types/api";
import {
  EDITORIAL_ASSETS,
  EditorialImage,
  ClayVesselSVG,
  BotanicalBranchSVG,
} from "@/components/ui/EditorialMedia";
import { LOAD_KIND } from "@/lib/loadKind";

gsap.registerPlugin(ScrollTrigger);

// Reload / return-to-home (any non-"reveal" mode) lands on the final state with one short fade.
// When true, repeat visits and reloads are instant (no waiting for slow entrance),
// while cold preloader reveal plays the full cinematic choreography.
// const LITE_ON_FADE = true;
// One choreography, three speeds:
//   cold    – first hero of a fresh document load, after the preloader: full cinematic
//   nav     – client navigation, or a fresh load where the preloader didn't play: same
//             choreography + same curve in compressed time; starts when the view transition is ready
//   instant – reload / back-forward / reduced motion: final state, no motion
type Tier = "cold" | "nav" | "instant";

// Module scope survives unmount/remount: the first hero mount in a document is the "entry".
let heroSeenInDocument = false;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const NUMBER_FORMAT = new Intl.NumberFormat();

const sameStats = (a: HeroStats | null, b: HeroStats | null) =>
  !!a && !!b && JSON.stringify(a) === JSON.stringify(b);

// ─────────────────────────────────────────────────────────────────────────────
// Bespoke Humanitarian & Ethiopian Highland SVGs
// ─────────────────────────────────────────────────────────────────────────────

/** Topographical Contour Map of the Ethiopian Highlands (Background Atmosphere) */
const HighlandContoursSVG = () => (
  <svg
    viewBox="0 0 1440 900"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="absolute inset-0 w-full h-full object-cover pointer-events-none opacity-[0.07] dark:opacity-[0.09] [transform:translateZ(0)]"
    aria-hidden="true"
  >
    <path
      d="M-120 180C140 90 380 290 690 210C1000 130 1210 40 1560 150"
      stroke="currentColor"
      strokeWidth="1.2"
    />
    <path
      d="M-120 310C190 210 420 410 740 320C1060 230 1240 160 1560 280"
      stroke="currentColor"
      strokeWidth="1"
      strokeDasharray="8 6"
    />
    <path
      d="M-120 460C220 380 490 560 810 450C1130 340 1290 290 1560 430"
      stroke="currentColor"
      strokeWidth="1.2"
    />
    <path
      d="M-120 620C260 540 560 700 880 590C1200 480 1340 460 1560 590"
      stroke="currentColor"
      strokeWidth="1"
    />
    <path
      d="M-120 770C310 690 610 830 950 730C1290 630 1390 640 1560 760"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeDasharray="4 8"
    />
    <ellipse
      cx="1050"
      cy="420"
      rx="340"
      ry="220"
      transform="rotate(-14 1050 420)"
      stroke="currentColor"
      strokeWidth="1"
    />
    <ellipse
      cx="1050"
      cy="420"
      rx="240"
      ry="145"
      transform="rotate(-14 1050 420)"
      stroke="currentColor"
      strokeWidth="1"
      strokeDasharray="6 6"
    />
    <ellipse
      cx="1050"
      cy="420"
      rx="130"
      ry="75"
      transform="rotate(-14 1050 420)"
      stroke="currentColor"
      strokeWidth="1.2"
    />
  </svg>
);

/** Hand-Brushed Organic Ink Underline under "actually" */
const HandBrushedUnderline = ({
  pathRef,
}: {
  pathRef: React.RefObject<SVGPathElement>;
}) => (
  <svg
    viewBox="0 0 320 26"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    preserveAspectRatio="none"
    shapeRendering="geometricPrecision"
    className="absolute -bottom-2 sm:-bottom-3 left-0 w-full h-3 sm:h-5 pointer-events-none overflow-visible"
    aria-hidden="true"
  >
    <path
      ref={pathRef}
      d="M4 18C68 6 154 4 316 14C224 19 112 20 28 23"
      stroke="currentColor"
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-primary"
      style={{ strokeDasharray: 650, strokeDashoffset: 650 }}
    />
  </svg>
);

/** Rotating Hand-Stamped Humanitarian Seal */
const DirectArrivalSeal = ({ className = "" }: { className?: string }) => (
  <div className={`relative ${className}`}>
    {/* Ring: the <svg> element itself rotates (composited), text rasterizes once */}
    <svg
      viewBox="0 0 140 140"
      shapeRendering="geometricPrecision"
      textRendering="geometricPrecision"
      className="absolute inset-0 w-full h-full animate-[spin_24s_linear_infinite] motion-reduce:animate-none group-data-[paused=true]/hero:[animation-play-state:paused]"
      aria-hidden="true"
    >
      <defs>
        {/* 4-quadrant closed circular path: avoids the chord=2r singularity */}
        <path
          id="heroStampCircle"
          d="M 18,70 A 52,52 0 0,1 70,18 A 52,52 0 0,1 122,70 A 52,52 0 0,1 70,122 A 52,52 0 0,1 18,70 Z"
          fill="none"
          stroke="none"
        />
      </defs>
      <circle
        cx="70"
        cy="70"
        r="64"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="4 4"
        className="text-primary/40"
      />
      <text
        className="fill-current text-[10.5px] uppercase tracking-[0.12em] font-semibold text-foreground/80"
        style={{
          fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        }}
      >
        <textPath href="#heroStampCircle" startOffset="0%">
          • 100% DIRECT TO FAMILIES • ZERO BLACK BOX
        </textPath>
      </text>
    </svg>
    {/* Centered stationary Ethiopian star: explicit dimensions + overflow-hidden prevent FOUC / crosshair expansion */}
    <div
      className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 28 28"
        width="24"
        height="24"
        style={{ width: "24px", height: "24px", maxWidth: "24px", maxHeight: "24px" }}
        className="w-5 h-5 sm:w-6 sm:h-6 text-primary fill-current shrink-0"
        fill="currentColor"
        stroke="none"
      >
        <path
          d="M14 0L17.2 9.8L28 14L17.2 18.2L14 28L10.8 18.2L0 14L10.8 9.8L14 0Z"
          fill="currentColor"
          stroke="none"
        />
      </svg>
    </div>
  </div>
);

/** 8-Point Ethiopian Tibeb Star Divider for Ribbon */
const StarOrnament = () => (
  <svg
    viewBox="0 0 16 16"
    fill="currentColor"
    className="w-3 h-3 text-primary/70 shrink-0 mx-3"
    aria-hidden="true"
  >
    <path d="M8 0L10 6L16 8L10 10L8 16L6 10L0 8L6 6L8 0Z" />
  </svg>
);

// ─────────────────────────────────────────────────────────────────────────────
// Editorial Footnote Stat Cell (GSAP owns the number's text node)
// ─────────────────────────────────────────────────────────────────────────────
function EditorialCounterCell({
  item,
  numRef,
}: {
  item: {
    value: number;
    labelKey: string;
    label: string;
    sublabelKey: string;
    sublabel: string;
  };
  numRef: (el: HTMLSpanElement | null) => void;
}) {
  const { t } = useTranslation();
  const label = t(item.labelKey, item.label);
  const sublabel = t(item.sublabelKey, item.sublabel);

  return (
    <div className="relative pt-2.5 sm:pt-3 border-t border-border/80 group">
      <span className="absolute -top-px left-0 h-[2px] w-full origin-left scale-x-[0.16] bg-primary transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)]:group-hover:scale-x-100" />
      <div className="flex items-baseline gap-1">
        {/* Constant child "0": React never rewrites it, GSAP owns the text node */}
        <span
          ref={numRef}
          style={{ minWidth: `${item.value.toLocaleString().length}ch` }}
          className="inline-block font-display font-black text-2xl sm:text-2xl xl:text-3xl tracking-[-0.03em] tabular-nums text-foreground leading-none"
        >
          0
        </span>
        {item.label === "ETB (K)" && (
          <span className="font-serif italic text-base sm:text-lg text-primary font-normal">
            K+
          </span>
        )}
      </div>
      <div className="mt-1 text-[11px] sm:text-xs font-semibold text-foreground/90 tracking-tight">
        {label}
      </div>
      <div className="font-serif italic text-[10px] sm:text-[11px] text-muted-foreground leading-snug">
        {sublabel}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Masked Word Helper for Staggered Editorial Reveal
// ─────────────────────────────────────────────────────────────────────────────
function MaskedWords({
  text,
  className = "",
  wordRefs,
}: {
  text: string;
  className?: string;
  wordRefs: React.MutableRefObject<HTMLSpanElement[]>;
}) {
  const words = text.split(" ");
  return (
    <span className="inline-flex flex-wrap gap-x-[0.28em] overflow-hidden pb-4 -mb-4 pt-1 -mt-1 align-top">
      {words.map((word, i) => (
        <span
          key={i}
          className="inline-block overflow-hidden pb-4 -mb-4 pt-1 -mt-1 align-top"
        >
          <span
            ref={(el) => {
              if (el) wordRefs.current[i] = el;
            }}
            className={`inline-block ${className}`}
          >
            {word}
          </span>
        </span>
      ))}
    </span>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Stale-While-Revalidate Hero Stats Cache
// ─────────────────────────────────────────────────────────────────────────────
const CACHE_KEY = "amana_hero_stats_cache_v1";
const SEEN_KEY = "amana_hero_stats_seen";

const readStatsCache = (): { data: HeroStats; cachedAt: number } | null => {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.cachedAt === "number" && parsed.data) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
};

const writeStatsCache = (data: HeroStats) => {
  try {
    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ data, cachedAt: Date.now() })
    );
  } catch {}
};

export default function HeroSection() {
  const { t } = useTranslation();
  const lenis = useLenis();
  // const location = useLocation();
    // Read during render, written in the layout effect: StrictMode's double render and
  // simulated remount both see the same answer.
  const isEntryMount = useRef(!heroSeenInDocument).current;

  // The preloader is active when it hasn't yet set its session key.
  // On a reload, if the preloader will run (key not yet set), the hero must stay hidden
  // and wait for the coordinator trigger — not snap to final state underneath the preloader.
  const preloaderWillRun = (() => {
    try { return !sessionStorage.getItem("amana-preloader-v5-shown"); } catch { return false; }
  })();

  const startsFinal = useMemo(
    () => prefersReducedMotion() || (isEntryMount && LOAD_KIND === "reload" && !preloaderWillRun),
    [isEntryMount, preloaderWillRun]
  );

  const resolveTier = (mode: AnimationMode): Tier => {
    if (prefersReducedMotion()) return "instant";
    // Only snap to instant on reload if the preloader is NOT running this session.
    // If the preloader is running (cold load), use the normal cold/nav tier so the
    // coordinator-gated animation plays correctly.
    if (LOAD_KIND === "reload" && isEntryMount && !preloaderWillRun) return "instant";
    // "cold" = full cinematic reveal (first-ever entry mount in this session).
    // "nav"  = fast but complete reveal (SPA return visits — already seen the brand moment).
    // We gate "cold" on isEntryMount so returning home after navigating away
    // doesn't replay the slow 0.85s cold choreography (which causes a blank gap
    // while PREP_CAP_MS waits for fonts/image before tl.play()).
    if (mode === "reveal") return isEntryMount ? "cold" : "nav";
    return "nav";
  };
  const { registerAnimation, heroStats: coordinatorStats } =
    useAnimationCoordinator();

  const isReturningVisit = useMemo(() => {
    if (typeof window === "undefined") return false;
    try {
      const navType = (
        performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined
      )?.type;
      const seen =
        sessionStorage.getItem(SEEN_KEY) === "1" ||
        sessionStorage.getItem("amana-preloader-v5-shown") === "1";
      const isClientNav = location.key !== "default";
      const isReload = navType === "reload" || navType === "back_forward";
      return Boolean(seen || isClientNav || isReload);
    } catch {
      return false;
    }
  }, [location.key]);

  const [heroStats, setHeroStats] = useState<HeroStats | null>(() => {
    const cached = readStatsCache();
    return cached?.data ?? null;
  });

  // Latest stats for equality checks inside effects / runAnimation
  const statsRef = useRef<HeroStats | null>(heroStats);
  statsRef.current = heroStats;

  // Keep heroStats in sync with the animation coordinator (skip identical data: no re-render)
  useEffect(() => {
    if (!coordinatorStats) return;
    if (!sameStats(coordinatorStats, statsRef.current)) setHeroStats(coordinatorStats);
    writeStatsCache(coordinatorStats);
  }, [coordinatorStats]);

  // Fetch fresh stats on load (stale-while-revalidate)
  useEffect(() => {
    if (coordinatorStats) return;

    heroApi
      .getStats()
      .then((res) => {
        if (!res?.data) return;
        writeStatsCache(res.data);
        if (sameStats(res.data, statsRef.current)) return;
        if (introActiveRef.current) pendingStatsRef.current = res.data;
        else setHeroStats(res.data);
      })
      .catch((err) => console.warn("Hero stats fetch failed:", err));
  }, [coordinatorStats]);

  // ── Community Ribbon of Gratitude Items
  const TICKER_ITEMS = useMemo(() => {
    const glyphs = ["ቤተሰቦች", "ምሕረት", "ተስፋ", "ሰላም", "ፍቅር", "አሚን"];
    const pickGlyph = (idx: number) => glyphs[idx % glyphs.length];

    if (!heroStats) {
      return [
        "100% Direct-to-Family Relief — Addis Ababa",
        "ተስፋ",
        "Every Birr Tracked to a Named Household",
        "ሰላም",
        "Verified Neighborhood Edir Stewardship",
        "ፍቅር",
      ];
    }

    const items: string[] = [];
    let gIdx = 0;

    heroStats.ticker?.donations?.forEach((d) => {
      items.push(
        t("ticker.donation", "{{name}} contributed ETB {{amount}}", {
          name: d.donorName?.split(" ")[0] || t("ticker.someone", "A supporter"),
          amount: d.etbEquivalent.toLocaleString(),
        })
      );
      items.push(pickGlyph(gIdx++));
    });

    heroStats.ticker?.support?.forEach((s) => {
      const typeLabel = t(`ticker.supportType.${s.supportType}`, s.supportType);
      items.push(
        t("ticker.support", "{{type}} delivered to {{family}}", {
          type: typeLabel,
          family: s.familyCode || t("ticker.aFamily", "a local family"),
        })
      );
      items.push(pickGlyph(gIdx++));
    });

    if (heroStats.ticker?.aggregates?.raisedThisMonth > 0) {
      items.push(
        t("ticker.raisedThisMonth", "ETB {{amount}} shared this month", {
          amount: heroStats.ticker.aggregates.raisedThisMonth.toLocaleString(),
        })
      );
      items.push(pickGlyph(gIdx++));
    }

    if (heroStats.ticker?.aggregates?.urgentFamilies > 0) {
      items.push(
        t("ticker.urgentFamilies", "{{count}} households awaiting sponsorship", {
          count: heroStats.ticker.aggregates.urgentFamilies,
        })
      );
      items.push(pickGlyph(gIdx++));
    }

    items.push(t("ticker.dispatch", "Addis Ababa Community Stewardship"));
    items.push(pickGlyph(gIdx++));

    return items;
  }, [heroStats, t]);

  const COUNTER_TARGETS = useMemo(() => {
    return [
      {
        value: heroStats?.counters?.familiesSupported ?? 78,
        labelKey: "hero.counters.families",
        label: "Families",
        sublabelKey: "hero.counters.familiesSub",
        sublabel: "directly supported",
      },
      {
        value: heroStats?.counters?.eventsThisYear ?? 24,
        labelKey: "hero.counters.events",
        label: "Events",
        sublabelKey: "hero.counters.eventsSub",
        sublabel: "completed this year",
      },
      {
        value: Math.round((heroStats?.counters?.raisedEtb ?? 2750000) / 1000),
        labelKey: "hero.counters.raised",
        label: "ETB (K)",
        sublabelKey: "hero.counters.raisedSub",
        sublabel: "delivered to date",
      },
    ];
  }, [heroStats]);

  // ── Refs for Choreography
  const sectionRef = useRef<HTMLElement>(null);
  const eyebrowRef = useRef<HTMLDivElement>(null);
  const line1WordRefs = useRef<HTMLSpanElement[]>([]);
  const line2WordRefs = useRef<HTMLSpanElement[]>([]);
  const line3WordRefs = useRef<HTMLSpanElement[]>([]);
  const brushPathRef = useRef<SVGPathElement>(null);
  const subRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const statsGridRef = useRef<HTMLDivElement>(null);

  // Diptych Visual Refs
  const primaryArchRef = useRef<HTMLDivElement>(null);
  const archClipRef = useRef<HTMLDivElement>(null);
  const primaryImgRef = useRef<HTMLImageElement>(null);
  const polaroidRef = useRef<HTMLDivElement>(null);
  const polaroidInnerRef = useRef<HTMLDivElement>(null);
  const voucherCardRef = useRef<HTMLDivElement>(null);
  const sealRef = useRef<HTMLDivElement>(null);

  // Counters + progress: driven by GSAP, never by React state
  const counterElsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const counterProxiesRef = useRef<{ v: number }[]>([]);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const liveRef = useRef({ counters: [] as number[], progress: 0 });
  const countersPlayedRef = useRef(false);
  const prevCounterTargetsRef = useRef<number[]>([]);
  const prevProgressRef = useRef<number>(-1);

  // Ticker
  const tickerWrapperRef = useRef<HTMLDivElement>(null);
  const tickerRef = useRef<HTMLDivElement>(null);
  const tickerAnimRef = useRef<Animation | null>(null);
  const tickerSectionVisibleRef = useRef(true);
  const prevItemsKeyRef = useRef("");

  const introTlRef = useRef<gsap.core.Timeline | null>(null);
  const hasRunRef = useRef(false);
    const playedRef = useRef(false);

  const introActiveRef = useRef(false);
  const pendingStatsRef = useRef<HeroStats | null>(null);

  // Latest targets, read by runAnimation (registered once, so it must not close over render values)
  liveRef.current.counters = COUNTER_TARGETS.map((c) => c.value);
  liveRef.current.progress = heroStats?.progress?.percent ?? 68;

  // ── Scroll parallax + pause looping motion when the hero is offscreen
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const updatePlayState = (isVisible: boolean) => {
      tickerSectionVisibleRef.current = isVisible;
      section.dataset.paused = isVisible ? "false" : "true";
      if (isVisible) {
        tickerAnimRef.current?.play();
      } else {
        tickerAnimRef.current?.pause();
      }
    };

    // Always considers the hero visible near the top of the page (scrollY < 120),
    // preventing a stationary freeze during new-tab init or preloader reveals.
    const observer = new IntersectionObserver(
      ([entry]) => {
        const isVisible = entry.isIntersecting || window.scrollY < 120;
        updatePlayState(isVisible);
      },
      { threshold: 0 }
    );
    observer.observe(section);

    const handleTabChange = () => {
      if (document.visibilityState === "visible") {
        const rect = section.getBoundingClientRect();
        const inView = window.scrollY < 120 || (rect.bottom > 0 && rect.top < window.innerHeight);
        if (inView) updatePlayState(true);
      }
    };

    document.addEventListener("visibilitychange", handleTabChange);
    window.addEventListener("focus", handleTabChange);

    // scrub: true — Lenis already smooths; scrub: 1 would smooth twice
    // const mm = gsap.matchMedia();
    // mm.add("(min-width: 1024px)", () => {

    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px)", () => {    
      if (primaryImgRef.current) {
        gsap.to(primaryImgRef.current, {
          yPercent: 8,
          ease: "none",
          force3D: true,
          scrollTrigger: { trigger: section, start: "top top", end: "bottom top", scrub: 1 },
        });
      }

      if (polaroidInnerRef.current) {
        gsap.to(polaroidInnerRef.current, {
          y: -28,
          rotate: -2,
          ease: "none",
          force3D: true,
          scrollTrigger: { trigger: section, start: "top top", end: "bottom top", scrub: 1 },
        });
      }
    }, section);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", handleTabChange);
      window.removeEventListener("focus", handleTabChange);
      mm.revert();
    };
  }, []);

  // ── Ribbon marquee: WAAPI (compositor), no clones, no rAF, no resize handling
  useEffect(() => {
    const track = tickerRef.current;
    if (!track) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const currentKey = TICKER_ITEMS.join("|||");
    // Items unchanged and an animation is already active: don't restart it
    if (tickerAnimRef.current && prevItemsKeyRef.current === currentKey) {
      return;
    }
    prevItemsKeyRef.current = currentKey;

    let cancelled = false;
    const PX_PER_SEC = 36;

    const start = () => {
      if (cancelled) return;
      const distance = track.scrollWidth / 2; // two identical groups
      if (distance <= 0) {
        requestAnimationFrame(start);
        return;
      }

      // Preserve progress when replacing a running animation
      let startProgress = 0;
      if (tickerAnimRef.current) {
        const currentTime = (tickerAnimRef.current.currentTime as number) || 0;
        const duration = (tickerAnimRef.current.effect as any)?.getComputedTiming?.()?.duration || 1;
        startProgress = duration > 0 ? (currentTime / duration) % 1 : 0;
        tickerAnimRef.current.cancel();
      }

      const durationMs = (distance / PX_PER_SEC) * 1000;
      const anim = track.animate(
        [
          { transform: "translate3d(0,0,0)" },
          { transform: `translate3d(${-distance}px,0,0)` },
        ],
        { duration: durationMs, iterations: Infinity, easing: "linear" }
      );

      if (startProgress > 0) {
        anim.currentTime = startProgress * durationMs;
      }

      const isNearTop = window.scrollY < 120;
      const shouldPlay = tickerSectionVisibleRef.current || isNearTop;

      if (!shouldPlay) {
        anim.pause();
      } else {
        anim.play();
        tickerSectionVisibleRef.current = true;
        if (sectionRef.current) sectionRef.current.dataset.paused = "false";
      }
      tickerAnimRef.current = anim;
    };

    if (document.fonts?.status === "loaded") {
      start();
    } else {
      (document.fonts?.ready ?? Promise.resolve()).then(start);
    }

    return () => {
      cancelled = true;
    };
  }, [TICKER_ITEMS]);

  // Clean up ticker animation on unmount
  useEffect(() => {
    return () => {
      tickerAnimRef.current?.cancel();
      tickerAnimRef.current = null;
    };
  }, []);

  // ── Choreography helpers
  const getWords = () =>
    [...line1WordRefs.current, ...line2WordRefs.current, ...line3WordRefs.current].filter(
      (el): el is HTMLSpanElement => !!el && el.isConnected
    );

  const setHiddenState = () => {
    prevProgressRef.current = -1;
    gsap.set([eyebrowRef.current, subRef.current, ctaRef.current, statsGridRef.current], {
      y: 26,
      opacity: 0,
    });
    gsap.set(getWords(), { yPercent: 115, opacity: 0 });
    gsap.set(primaryArchRef.current, { opacity: 0 });
    gsap.set(archClipRef.current, { clipPath: "inset(8% 0% 8% 0%)" });
    // gsap.set(primaryImgRef.current, { scale: 1.08 });
    gsap.set([voucherCardRef.current, sealRef.current], {
      y: 32,
      opacity: 0,
      scale: 0.92,
    });
    gsap.set(polaroidRef.current, {
      y: 32,
      opacity: 0,
      scale: 0.92,
      rotate: -1.5,
    });
    gsap.set(tickerWrapperRef.current, { yPercent: 100 });
    gsap.set(progressFillRef.current, { xPercent: -100 });
  };

  // Everything at its resting state, counters at their targets (reduced-motion + lite path)
  const applyFinalState = () => {
    gsap.set([eyebrowRef.current, subRef.current, ctaRef.current, statsGridRef.current], {
      y: 0,
      opacity: 1,
    });
    gsap.set(getWords(), { yPercent: 0, opacity: 1 });
    gsap.set(primaryArchRef.current, { opacity: 1 });
    gsap.set(archClipRef.current, { clipPath: "none" });
    gsap.set(primaryImgRef.current, { scale: 1 });
    gsap.set([voucherCardRef.current, sealRef.current], {
      y: 0,
      opacity: 1,
      scale: 1,
    });
    gsap.set(polaroidRef.current, {
      y: 0,
      opacity: 1,
      scale: 1,
      rotate: -3,
      clearProps: "transform",
    });
    gsap.set(tickerWrapperRef.current, { yPercent: 0 });
    gsap.set(progressFillRef.current, { xPercent: -(100 - liveRef.current.progress) });
    if (brushPathRef.current) gsap.set(brushPathRef.current, { strokeDashoffset: 0 });

    // Record what's on screen so a late stats update tweens from it, not from 0
    counterElsRef.current.forEach((el, i) => {
      const target = liveRef.current.counters[i] ?? 0;
      (counterProxiesRef.current[i] ??= { v: 0 }).v = target;
      prevCounterTargetsRef.current[i] = target;
      if (el?.firstChild) el.firstChild.nodeValue = NUMBER_FORMAT.format(target);
    });
    prevProgressRef.current = liveRef.current.progress;
    countersPlayedRef.current = true;
  };

  // Layers worth promoting during the intro (paint-heavy ones). GSAP's default force3D
  // already promotes plain transform tweens on the text blocks.
  const setWillChange = (on: boolean) => {
    const set = (el: HTMLElement | null, v: string) => {
      if (el) el.style.willChange = on ? v : "auto";
    };
    getWords().forEach((el) => set(el, "transform, opacity"));
    [polaroidRef, voucherCardRef, sealRef].forEach((r) => set(r.current, "transform, opacity"));
    set(primaryArchRef.current, "opacity");
    set(archClipRef.current, "clip-path");
    set(primaryImgRef.current, "transform");
  };

  // const animateCounters = (delay = 0) => {
  const animateCounters = (delay = 0, speed = 1) => {
    counterElsRef.current.forEach((el, i) => {
      if (!el) return;
      const target = liveRef.current.counters[i] ?? 0;
      const prevTarget = prevCounterTargetsRef.current[i];
      const proxy = (counterProxiesRef.current[i] ??= { v: 0 });

      // Already at / tweening to this exact target: don't interrupt or restart
      if (prevTarget !== undefined && prevTarget === target && proxy.v > 0) {
        return;
      }
      prevCounterTargetsRef.current[i] = target;

      gsap.to(proxy, {
        v: target,
        // duration: 1.1 + i * 0.15,
        duration: (1.1 + i * 0.15) * speed,
        delay,
        ease: "expo.out",
        overwrite: "auto",
        onUpdate: () => {
          // Only touch the DOM when the visible text actually changes
          const text = NUMBER_FORMAT.format(Math.round(proxy.v));
          if (el.firstChild && el.firstChild.nodeValue !== text) el.firstChild.nodeValue = text;
        },
      });
    });
  };

  const animateProgress = (delay = 0, duration = 1.2) => {
    if (!progressFillRef.current) return;
    const target = liveRef.current.progress;
    if (prevProgressRef.current === target && prevProgressRef.current !== -1) {
      return;
    }
    prevProgressRef.current = target;

    gsap.to(progressFillRef.current, {
      xPercent: -(100 - target),
      duration,
      delay,
      ease: "expo.out",
      overwrite: "auto",
    });
  };

  // ── Master Entrance Choreography (Hooked into AnimationCoordinator)
  // const runAnimation = (mode: AnimationMode, payload?: HeroStats | null) => {
  //   if (payload && !sameStats(payload, statsRef.current)) setHeroStats(payload);
  //   hasRunRef.current = true;
    const runAnimation = (mode: AnimationMode, payload?: HeroStats | null, forceTier?: Tier) => {
    if (payload && !sameStats(payload, statsRef.current)) setHeroStats(payload);
    // One entrance per mount: a late or duplicate trigger must never replay it
    if (playedRef.current) return;
    playedRef.current = true;
    hasRunRef.current = true;
    introTlRef.current?.kill();
    introActiveRef.current = true;

    // Hero is being revealed: guarantee ticker & seal are active
    tickerSectionVisibleRef.current = true;
    if (sectionRef.current) sectionRef.current.dataset.paused = "false";
    tickerAnimRef.current?.play();

    const flushPendingStats = () => {
      if (pendingStatsRef.current) {
        setHeroStats(pendingStatsRef.current);
        pendingStatsRef.current = null;
      }
    };

    const tier = forceTier ?? resolveTier(mode);

    if (tier === "instant") {
      applyFinalState();
      if (sectionRef.current) {
        gsap.set(sectionRef.current, { clearProps: "opacity" });
      }
      introActiveRef.current = false;
      flushPendingStats();
      if (prefersReducedMotion()) requestAnimationFrame(() => ScrollTrigger.refresh());
      return;
    }

    const isReveal = tier === "cold";
    const ease = "expo.out"; // nav is the cold choreography in compressed time: same curve (matches the CSS cubic-bezier(0.23,1,0.32,1) family)
    const baseDuration = isReveal ? 0.85 : 0.45;
    const baseDelay = isReveal ? 0.05 : 0.02;
    const lineDelay = baseDelay + (isReveal ? 0.15 : 0.05);
    const archAt = lineDelay + (isReveal ? 0.1 : 0.04);
    const cardsAt = lineDelay + (isReveal ? 0.42 : 0.14);
    const copyAt = lineDelay + (isReveal ? 0.28 : 0.08);
    const tickerAt = lineDelay + (isReveal ? 0.45 : 0.16);
    const PREP_CAP_MS = 800;

    // Promote layers BEFORE the hidden state lands so the first write hits composited layers
    setWillChange(true);
    setHiddenState();

    const tl = gsap.timeline({
      paused: true,
      // Single onComplete: eventCallback() would REPLACE this, so everything lives here.
      onComplete: () => {
        introActiveRef.current = false;
        tickerSectionVisibleRef.current = true;
        if (sectionRef.current) sectionRef.current.dataset.paused = "false";
        tickerAnimRef.current?.play();
        setWillChange(false);
        flushPendingStats();
      },
    });
    introTlRef.current = tl;

    // 1. Kicker
    tl.to(
      eyebrowRef.current,
      { y: 0, opacity: 1, duration: isReveal ? baseDuration * 0.7 : 0.35, ease, clearProps: "transform" },
      baseDelay
    );

    // 2. Headline words
    tl.to(
      getWords(),
      {
        yPercent: 0,
        opacity: 1,
        duration: isReveal ? 0.8 : 0.45,
        stagger: isReveal ? 0.06 : 0.05,
        ease,
        clearProps: "transform",
      },
      lineDelay
    );

    // 3. Brush underline
    if (brushPathRef.current) {
      tl.to(
        brushPathRef.current,
        { strokeDashoffset: 0, duration: 0.9, ease: "power3.out" },
        lineDelay + (isReveal ? 0.5 : 0.2)
      );
    }

    // 4. Arch: frame fades, photo unmasks inside it, image settles
    tl.to(
      primaryArchRef.current,
      { opacity: 1, duration: isReveal ? 0.5 : 0.3, ease: "power2.out" },
      archAt
    );
    tl.to(
      archClipRef.current,
      {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: isReveal ? 0.7 : 0.5,
        ease: "expo.out",
        clearProps: "clipPath",
      },
      archAt
    );
    // tl.to(
    //   primaryImgRef.current,
    //   { scale: 1, duration: isReveal ? 0.9 : 0.6, ease: "expo.out" },
    //   archAt
    // );

    // 5. Polaroid, voucher, seal
    tl.to(
      polaroidRef.current,
      {
        y: 0,
        opacity: 1,
        scale: 1,
        rotate: -3,
        duration: isReveal ? 0.85 : 0.55,
        ease,
        clearProps: "transform",
      },
      cardsAt
    );
    tl.to(
      [voucherCardRef.current, sealRef.current],
      {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: isReveal ? 0.85 : 0.55,
        stagger: isReveal ? 0.09 : 0.05,
        ease,
        clearProps: "transform",
      },
      cardsAt + (isReveal ? 0.09 : 0.05)
    );
    tl.call(() => animateProgress(0, isReveal ? 1.2 : 0.7), [], cardsAt + 0.15);

    // 6. Copy, CTAs, counters
    tl.to(
      [subRef.current, ctaRef.current, statsGridRef.current],
      {
        y: 0,
        opacity: 1,
        duration: isReveal ? baseDuration * 0.85 : 0.45,
        stagger: isReveal ? 0.09 : 0.05,
        ease,
        clearProps: "transform",
      },
      copyAt
    );
    tl.call(
      () => {
        countersPlayedRef.current = true;
        // animateCounters(isReveal ? 0.22 : 0.08);
        animateCounters(isReveal ? 0.22 : 0.08, isReveal ? 1 : 0.55);
      },
      [],
      copyAt + 0.15
    );

    // 7. Ribbon rises as ONE element
    tl.to(tickerWrapperRef.current, { yPercent: 0, duration: isReveal ? 0.8 : 0.4, ease }, tickerAt);
    tl.call(
      () => {
        tickerSectionVisibleRef.current = true;
        if (sectionRef.current) sectionRef.current.dataset.paused = "false";
        tickerAnimRef.current?.play();
      },
      [],
      tickerAt
    );

    // For cold (first entry) tier: wait for fonts + photo so text renders crisply.
    // For nav (SPA return) tier: skip the wait — assets are already cached, play immediately
    // so the animation is well underway by the time the page fades back in.
    if (isReveal) {
      Promise.race([
        Promise.all([
          document.fonts?.ready,
          primaryImgRef.current?.decode?.().catch(() => {}),
        ]),
        new Promise((r) => setTimeout(r, PREP_CAP_MS)),
      ]).then(() => {
        if (introTlRef.current === tl) tl.play();
      });
    } else {
      // nav tier: play synchronously (assets cached from cold load)
      requestAnimationFrame(() => {
        if (introTlRef.current === tl) tl.play();
      });
    }

    try {
      if (sessionStorage.getItem(SEEN_KEY) !== "1") sessionStorage.setItem(SEEN_KEY, "1");
    } catch {}
  };

  // useLayoutEffect(() => {
  //   if (isReturningVisit) {
  //     applyFinalState();
  //     hasRunRef.current = true;
  //   }
  //   // Don't re-hide a hero that already played if registerAnimation's identity changes
  //   if (!hasRunRef.current) setHiddenState();
  //   const unsub = registerAnimation(runAnimation);
  //   return unsub;
  // }, [registerAnimation, isReturningVisit]);

  // Safety net: if coordinator never triggers within 8000ms (catastrophic failure), guarantee hero is revealed
  useLayoutEffect(() => {
    heroSeenInDocument = true;
    if (startsFinal) {
      applyFinalState();
      hasRunRef.current = true;
    }
    if (!hasRunRef.current) setHiddenState();
    const unsub = registerAnimation(runAnimation);
    return unsub;
  }, [registerAnimation]); // eslint-disable-line react-hooks/exhaustive-deps

  // Safety net: if coordinator never triggers within 17000ms (catastrophic failure), guarantee hero is revealed.
  // MUST be > IMAGE_WARM_TIMEOUT_MS (15000) + coord.claim() (15000) so it never fires during normal
  // slow-network image loading. 8000ms was too short — it fired before images finished on cold incognito loads.
  useEffect(() => {
    const safetyTimer = window.setTimeout(() => {
      if (!hasRunRef.current) {
        console.warn("[hero] coordinator trigger timeout fallback activated");
        runAnimation("reveal");
      }
    }, 17000);
    return () => clearTimeout(safetyTimer);
  }, []);
  
  useEffect(() => {
    const urls = [
      EDITORIAL_ASSETS.hero.primaryPortrait,
      EDITORIAL_ASSETS.hero.secondaryDetail,
    ];
    urls.forEach((src) => {
      if (typeof src !== "string") return;
      const img = new Image();
      img.src = src;
      img.decode?.().catch(() => {});
    });
  }, []);

  // useEffect(() => () => introTlRef.current?.kill(), []);
  useEffect(() => {
    return () => {
      introTlRef.current?.kill();
    };
  }, []);

  // Late/fresh stats tween from the value on screen
  useEffect(() => {
    if (!countersPlayedRef.current) return;
    animateCounters();
    animateProgress(0, 0.8);
  }, [heroStats]); // eslint-disable-line react-hooks/exhaustive-deps

  // Menu open → nothing animates behind the glass
  useEffect(() => {
    const onNav = (e: Event) => {
      const open = Boolean((e as CustomEvent<{ open: boolean }>).detail?.open);
      const section = sectionRef.current;
      if (open) {
        tickerAnimRef.current?.pause();
        if (section) section.dataset.paused = "true";
      } else if (tickerSectionVisibleRef.current) {
        tickerAnimRef.current?.play();
        if (section) section.dataset.paused = "false";
      }
    };
    window.addEventListener("navmenu:toggle", onNav);
    return () => window.removeEventListener("navmenu:toggle", onNav);
  }, []);

  const progressPercent = heroStats?.progress?.percent ?? 68;
  const raisedK = Math.round((heroStats?.progress?.raised ?? 2750000) / 1000);
  const goalK = Math.round((heroStats?.progress?.goal ?? 4000000) / 1000);

  // return (
  //   <section
  //     ref={sectionRef}
  //     data-paused="false"
  //     className="group/hero relative min-h-svh flex flex-col justify-between overflow-hidden bg-background text-foreground pt-14 sm:pt-[3.75rem] select-none"
  //   >
  //     {/* ── Warm Sunlight Aura + Ethiopian Highland Topographic Contours ── */}
  //     <div
  //       aria-hidden="true"
  //       className="absolute inset-0 pointer-events-none"
  //       style={{
  //         background:
  //           "radial-gradient(ellipse 65% 55% at 72% 38%, hsl(var(--primary) / 0.11), transparent 70%), radial-gradient(ellipse 50% 45% at 20% 75%, hsl(var(--accent) / 0.08), transparent 65%)",
  //       }}
  //     />
  //     <HighlandContoursSVG />

  //     {/* ── Main 12-Column Editorial Spread ─────────────────────────────── */}
  //     <div className="flex-1 min-h-0 container mx-auto px-5 sm:px-6 lg:px-8 py-3 sm:py-5 lg:py-4 flex flex-col justify-between lg:justify-center relative z-10">
  //       <div className="w-full flex-1 flex flex-col justify-between lg:grid lg:grid-cols-12 gap-5 lg:gap-8 xl:gap-12 lg:items-center">
  //         {/* LEFT 7 COLUMNS: Human Editorial Narrative & Archival Counters */}
  //         <div className="lg:col-span-7 flex flex-col justify-between sm:justify-evenly lg:justify-center h-full lg:h-auto py-1 sm:py-2">
  //           {/* Editorial Issue Kicker */}
  //           <div
  //             ref={eyebrowRef}
  //             className="inline-flex flex-wrap items-center gap-2 sm:gap-2.5 mb-3 sm:mb-3.5"
  //           >
  //             <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/12 border border-primary/30 text-primary text-xs font-medium">
  //               <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse motion-reduce:animate-none" />
  //               {t("hero.eyebrow", "Aid dispatch — Addis Ababa")}
  //             </span>
  //           </div>

  //           {/* Monumental Editorial Serif + Display Headline */}
  //           <div className="relative mb-2 sm:mb-3">
  //             <h1 className="font-display font-black leading-[0.98] tracking-[-0.035em] text-[clamp(3.85rem,min(9.8vw,12svh),5.5rem)] text-foreground">
  //               {/* Line 1: "Aid that" */}
  //               <span className="block">
  //                 <MaskedWords
  //                   text={t("hero.line1", "Aid that")}
  //                   className="text-foreground"
  //                   wordRefs={line1WordRefs}
  //                 />
  //               </span>

  //               {/* Line 2: "actually" (Italic Editorial Serif + Hand-Brushed SVG Underline) */}
  //               <span className="block my-1 sm:my-1.5">
  //                 <span className="relative inline-block pb-1 -mb-3 pt-1 -mt-1">
  //                   <MaskedWords
  //                     text={t("hero.line2", "actually")}
  //                     className="font-serif italic font-normal tracking-[-0.01em] text-foreground pr-2"
  //                     wordRefs={line2WordRefs}
  //                   />
  //                   <HandBrushedUnderline pathRef={brushPathRef} />
  //                 </span>
  //               </span>

  //               {/* Line 3: "arrives." */}
  //               <span className="flex items-center gap-4 sm:gap-6 mt-1 sm:mt-1.5 pt-2">
  //                 <MaskedWords
  //                   text={t("hero.line3", "arrives.")}
  //                   className="text-primary"
  //                   wordRefs={line3WordRefs}
  //                 />
  //               </span>
  //             </h1>
  //           </div>

  //           {/* Editorial Lead Paragraph */}
  //           <p
  //             ref={subRef}
  //             className="text-[15px] sm:text-base xl:text-lg leading-[1.65] text-muted-foreground/90 max-w-[48ch] mt-1 mb-4 sm:my-5 font-normal"
  //           >
  //             {t(
  //               "hero.subtitle",
  //               "Amana connects donors directly with families in Addis Ababa. No black box. Every birr tracked, every family named."
  //             )}
  //           </p>

  //           {/* Tactile CTAs */}
  //           <div
  //             ref={ctaRef}
  //             className="flex flex-wrap items-center gap-3.5 sm:gap-4 mt-5 mb-3.5 sm:my-4"
  //           >
  //             <TransitionLink to="/payment">
  //               <button
  //                 type="button"
  //                 className="group relative inline-flex items-center gap-2.5 bg-primary text-primary-foreground font-semibold text-[13px] sm:text-sm px-6 sm:px-7 h-11 sm:h-12 min-h-[44px] rounded-full shadow-md [@media(hover:hover)]:hover:shadow-glow transition-[transform,box-shadow,background-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)]:hover:scale-[1.02] active:scale-[0.96]"
  //               >
  //                 <span>{t("hero.ctaPrimary", "Donate now")}</span>
  //                 <span className="w-6 h-6 rounded-full bg-primary-foreground/15 flex items-center justify-center transition-transform duration-300 [@media(hover:hover)]:group-hover:translate-x-1">
  //                   <ArrowRight className="w-3.5 h-3.5" />
  //                 </span>
  //               </button>
  //             </TransitionLink>

  //             <button
  //               type="button"
  //               onClick={(e) => {
  //                 e.preventDefault();
  //                 lenis?.scrollTo("#impact");
  //               }}
  //               className="group inline-flex items-center gap-2 px-[18px] sm:px-[22px] h-11 sm:h-12 min-h-[44px] rounded-full border border-border/90 bg-card/50 [@media(hover:hover)]:hover:bg-card [@media(hover:hover)]:hover:border-primary/50 text-foreground font-medium text-[13px] sm:text-sm transition-[background-color,border-color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96]"
  //             >
  //               <span className="font-serif italic text-sm sm:text-base text-primary">
  //                 See
  //               </span>
  //               <span>{t("hero.ctaSecondary", "See our impact")}</span>
  //               <ArrowDownRight className="w-3.5 h-3.5 text-muted-foreground [@media(hover:hover)]:group-hover:text-primary [@media(hover:hover)]:group-hover:translate-x-0.5 [@media(hover:hover)]:group-hover:translate-y-0.5 transition-transform" />
  //             </button>
  //           </div>

  //           {/* 3-Column Archival Footnote Counters */}
  //           <div
  //             ref={statsGridRef}
  //             className="grid grid-cols-3 gap-3.5 sm:gap-6 max-w-lg mt-8 sm:mt-5"
  //           >
  //             {COUNTER_TARGETS.map((item, i) => (
  //               <EditorialCounterCell
  //                 key={item.label}
  //                 item={item}
  //                 numRef={(el) => {
  //                   counterElsRef.current[i] = el;
  //                 }}
  //               />
  //             ))}
  //           </div>
  //         </div>

  //         {/* RIGHT 5 COLUMNS: The Documentary Diptych & Live Stewardship Voucher */}
  //         <div className="hidden lg:flex lg:col-span-5 relative items-center justify-center">
  //           <div className="relative w-full max-w-[460px] sm:max-w-[500px] lg:max-w-[560px] xl:max-w-[600px] mx-auto">
  //             {/* Rotating Verification Stamp (Top-Left of Arch) */}
  //             <div
  //               ref={sealRef}
  //               style={{ opacity: 0 }}
  //               className="absolute -top-6 -left-4 sm:-top-7 sm:-left-6 z-30 w-28 h-28 xl:w-32 xl:h-32 bg-background rounded-full border border-border/80 p-1.5 shadow-lg overflow-hidden"
  //             >
  //               <DirectArrivalSeal className="w-full h-full" />
  //             </div>

  //             {/* Layer 1: Primary Documentary Arch Frame */}
  //             <div
  //               ref={primaryArchRef}
  //               className="relative overflow-hidden rounded-t-[160px] rounded-b-2xl border border-border/80 bg-card aspect-[4/5] max-h-[340px] sm:max-h-[440px] lg:max-h-[min(68vh,620px)] shadow-2xl [transform:translateZ(0)] isolation-isolate"
  //             >
  //               <div ref={archClipRef} className="absolute inset-0">
  //                 <EditorialImage
  //                   ref={primaryImgRef}
  //                   src={EDITORIAL_ASSETS.hero.primaryPortrait}
  //                   enableFilmGrade={false}
  //                   alt={t(
  //                     "hero.imageAlt",
  //                     "Children smiling in a community supported by Amana in Addis Ababa"
  //                   )}
  //                   subcaption="Field Dispatch · Kirkos Sub-City"
  //                   containerClassName="w-full h-full"
  //                   // Overscan so the 8% parallax shift never exposes an empty band at the top
  //                   className="absolute inset-x-0 -top-[10%] w-full h-[120%] object-cover object-top"
  //                 />
  //               </div>
  //             </div>

  //             {/* Layer 2: Overlapping Field Polaroid Snapshot (Bottom-Left) */}
  //             <div
  //               ref={polaroidRef}
  //               className="hidden sm:block absolute -bottom-5 -left-5 xl:-left-7 z-20 w-32 sm:w-36 xl:w-40 -rotate-3"
  //             >
  //               <div
  //                 ref={polaroidInnerRef}
  //                 className="w-full rounded-xl bg-card border border-border p-2 sm:p-2.5 shadow-xl will-change-transform [transform:translateZ(0)]"
  //               >
  //                 <div className="relative aspect-[4/3] rounded-lg overflow-hidden mb-1.5">
  //                   <EditorialImage
  //                     src={EDITORIAL_ASSETS.hero.secondaryDetail}
  //                     alt="Direct household distribution"
  //                     fallbackIndex={1}
  //                     containerClassName="w-full h-full"
  //                     className="w-full h-full object-cover"
  //                   />
  //                 </div>
  //                 <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-medium text-foreground">
  //                   <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-primary shrink-0" />
  //                   <span className="truncate">Verified Handover</span>
  //                 </div>
  //                 <p className="font-serif italic text-[10px] sm:text-[11px] text-muted-foreground leading-tight mt-0.5">
  //                   Zero intermediaries
  //                 </p>
  //               </div>
  //             </div>

  //             {/* Layer 3: Floating Community Stewardship Voucher Card (Bottom-Right) */}
  //             <div
  //               ref={voucherCardRef}
  //               className="relative sm:absolute mt-4 sm:mt-0 sm:-bottom-5 sm:-right-3 xl:-right-5 z-20 w-48 sm:w-52 xl:w-56 rounded-2xl bg-card  border border-border/90 p-3 sm:p-3.5 shadow-2xl overflow-hidden flex flex-col justify-between"
  //             >
  //               {/* Bespoke Engraved Watermark Behind Voucher Content */}
  //               <div
  //                 aria-hidden="true"
  //                 className="pointer-events-none absolute -right-4 -bottom-4 text-primary/15"
  //               >
  //                 <BotanicalBranchSVG className="w-20 h-20 sm:w-24 sm:h-24" />
  //               </div>
  //               <div
  //                 aria-hidden="true"
  //                 className="pointer-events-none absolute -left-5 -top-5 text-accent/10"
  //               >
  //                 <ClayVesselSVG className="w-16 h-16 sm:w-20 sm:h-20" />
  //               </div>

  //               <div className="relative z-10 flex items-center justify-between gap-2 mb-2">
  //                 <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
  //                   <HeartHandshake className="w-4 h-4 text-primary shrink-0" />
  //                   <span>
  //                     {t("hero.counters.fundProgress", "Community Fund")}
  //                   </span>
  //                 </span>
  //                 <span className="font-serif italic text-sm font-semibold text-primary">
  //                   {progressPercent}%
  //                 </span>
  //               </div>

  //               {/* Tactile Progress Bar */}
  //               <div className="relative z-10 h-2 w-full bg-muted rounded-full overflow-hidden mb-2">
  //                 <div ref={progressFillRef} className="h-full w-full bg-primary rounded-full" />
  //               </div>

  //               <div className="relative z-10 flex items-center justify-between text-[11px] text-muted-foreground">
  //                 <span>
  //                   {t(
  //                     "hero.counters.raisedOf",
  //                     "ETB {{raised}}K of {{goal}}K",
  //                     {
  //                       raised: raisedK,
  //                       goal: goalK,
  //                     }
  //                   )}
  //                 </span>
  //                 <TransitionLink
  //                   to="/payment"
  //                   className="font-semibold text-primary hover:underline"
  //                 >
  //                   Contribute →
  //                 </TransitionLink>
  //               </div>
  //             </div>
  //           </div>
  //         </div>
  //       </div>
  //     </div>

  //     {/* ── Bottom Community Ribbon of Gratitude (Ticker) ───────────────── */}
  //     <div
  //       ref={tickerWrapperRef}
  //       className="relative z-10 border-t border-border/70 bg-card/45 overflow-hidden select-none"
  //       aria-hidden="true"
  //     >
  //       <div
  //         className="absolute left-0 top-0 bottom-0 w-16 z-10 pointer-events-none"
  //         style={{
  //           background:
  //             "linear-gradient(to right, hsl(var(--background)), transparent)",
  //         }}
  //       />
  //       <div
  //         className="absolute right-0 top-0 bottom-0 w-16 z-10 pointer-events-none"
  //         style={{
  //           background:
  //             "linear-gradient(to left, hsl(var(--background)), transparent)",
  //         }}
  //       />

  //       {/* Two identical groups (the loop needs exactly two); 2 reps each covers viewports up to ~2600px */}
  //       <div ref={tickerRef} className="flex items-center w-max py-2 sm:py-2.5">
  //         {[0, 1].map((group) => (
  //           <div key={group} className="flex items-center shrink-0" aria-hidden="true">
  //             {[0, 1].flatMap((rep) =>
  //               TICKER_ITEMS.map((item, i) => {
  //                 const isAmharicGlyph = /^[\u1200-\u137F]+$/.test(item);
  //                 return (
  //                   <div key={`${rep}-${i}`} className="flex items-center shrink-0">
  //                     <span
  //                       className={`whitespace-nowrap px-3 inline-block ${
  //                         isAmharicGlyph
  //                           ? "font-serif italic text-sm text-primary font-semibold"
  //                           : "text-xs font-medium tracking-wide text-foreground/80"
  //                       }`}
  //                     >
  //                       {item}
  //                     </span>
  //                     <StarOrnament />
  //                   </div>
  //                 );
  //               })
  //             )}
  //           </div>
  //         ))}
  //       </div>
  //     </div>
  //   </section>
  // );
  //?}  
  return (
    <section
      ref={sectionRef}
      data-paused="false"
      className="group/hero relative h-svh min-h-svh lg:h-svh flex flex-col justify-between overflow-hidden bg-background text-foreground pt-14 sm:pt-[3.75rem] select-none"
    >
      {/* ── Warm Sunlight Aura + Ethiopian Highland Topographic Contours ── */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 65% 55% at 72% 38%, hsl(var(--primary) / 0.11), transparent 70%), radial-gradient(ellipse 50% 45% at 20% 75%, hsl(var(--accent) / 0.08), transparent 65%)",
        }}
      />
      <HighlandContoursSVG />

      {/* ── Main Editorial Spread ───────────────────────────────────────────
          ≥900px: 12-col grid (text 7 / visual 5).
          <900px: text on top, "stage" fills whatever height is left. */}
      <div className="flex-1 min-h-0 container mx-auto px-5 sm:px-6 lg:px-8 py-3 sm:py-5 lg:py-4 flex flex-col justify-between lg:justify-center relative z-10">
        <div className="w-full flex-1 flex flex-col gap-5 min-[900px]:grid min-[900px]:grid-cols-12 min-[900px]:gap-8 xl:gap-12 min-[900px]:items-center">
          {/* TEXT: natural height, never stretched */}
          <div className="min-[900px]:col-span-7 flex flex-col min-[900px]:justify-center py-1 sm:py-2">
            {/* Editorial Issue Kicker */}
            <div
              ref={eyebrowRef}
              className="inline-flex flex-wrap items-center gap-2 sm:gap-2.5 mb-3 sm:mb-3.5"
            >
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/12 border border-primary/30 text-primary text-xs font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse motion-reduce:animate-none" />
                {t("hero.eyebrow", "Aid dispatch — Addis Ababa")}
              </span>
            </div>

            {/* Monumental Editorial Serif + Display Headline */}
            <div className="relative mb-2 sm:mb-3">
              <h1 className="font-display font-black leading-[0.98] tracking-[-0.035em] text-[clamp(3.85rem,min(9.8vw,12svh),5.5rem)] text-foreground">
                <span className="block">
                  <MaskedWords
                    text={t("hero.line1", "Aid that")}
                    className="text-foreground"
                    wordRefs={line1WordRefs}
                  />
                </span>

                <span className="block my-1 sm:my-1.5">
                  <span className="relative inline-block pb-1 -mb-3 pt-1 -mt-1">
                    <MaskedWords
                      text={t("hero.line2", "actually")}
                      className="font-serif italic font-normal tracking-[-0.01em] text-foreground pr-2"
                      wordRefs={line2WordRefs}
                    />
                    <HandBrushedUnderline pathRef={brushPathRef} />
                  </span>
                </span>

                <span className="flex items-center gap-4 sm:gap-6 mt-1 sm:mt-1.5 pt-2">
                  <MaskedWords
                    text={t("hero.line3", "arrives.")}
                    className="text-primary"
                    wordRefs={line3WordRefs}
                  />
                </span>
              </h1>
            </div>

            {/* Editorial Lead Paragraph */}
            <p
              ref={subRef}
              className="text-[15px] sm:text-base xl:text-lg leading-[1.65] text-muted-foreground/90 max-w-[48ch] mt-1 mb-4 sm:my-5 font-normal"
            >
              {t(
                "hero.subtitle",
                "Amana connects donors directly with families in Addis Ababa. No black box. Every birr tracked, every family named."
              )}
            </p>

            {/* Tactile CTAs */}
            <div
              ref={ctaRef}
              className="flex flex-wrap items-center gap-3.5 sm:gap-4 mt-5 mb-3.5 sm:my-4"
            >
              <TransitionLink to="/payment">
                <button
                  type="button"
                  className="group relative inline-flex items-center gap-2.5 bg-primary text-primary-foreground font-semibold text-[13px] sm:text-sm px-6 sm:px-7 h-11 sm:h-12 min-h-[44px] rounded-full shadow-md [@media(hover:hover)]:hover:shadow-glow transition-[transform,box-shadow,background-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)]:hover:scale-[1.02] active:scale-[0.96]"
                >
                  <span>{t("hero.ctaPrimary", "Donate now")}</span>
                  <span className="w-6 h-6 rounded-full bg-primary-foreground/15 flex items-center justify-center transition-transform duration-300 [@media(hover:hover)]:group-hover:translate-x-1">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              </TransitionLink>

              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  lenis?.scrollTo("#impact");
                }}
                className="group inline-flex items-center gap-2 px-[18px] sm:px-[22px] h-11 sm:h-12 min-h-[44px] rounded-full border border-border/90 bg-card/50 [@media(hover:hover)]:hover:bg-card [@media(hover:hover)]:hover:border-primary/50 text-foreground font-medium text-[13px] sm:text-sm transition-[background-color,border-color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96]"
              >
                <span className="font-serif italic text-sm sm:text-base text-primary">
                  See
                </span>
                <span>{t("hero.ctaSecondary", "See our impact")}</span>
                <ArrowDownRight className="w-3.5 h-3.5 text-muted-foreground [@media(hover:hover)]:group-hover:text-primary [@media(hover:hover)]:group-hover:translate-x-0.5 [@media(hover:hover)]:group-hover:translate-y-0.5 transition-transform" />
              </button>
            </div>

            {/* 3-Column Archival Footnote Counters */}
            <div
              ref={statsGridRef}
              className="grid grid-cols-3 gap-3.5 sm:gap-6 max-w-lg mt-4 sm:mt-5"
            >
              {COUNTER_TARGETS.map((item, i) => (
                <EditorialCounterCell
                  key={item.label}
                  item={item}
                  numRef={(el) => {
                    counterElsRef.current[i] = el;
                  }}
                />
              ))}
            </div>
          </div>

          {/* STAGE
              <900px: flex-1 slot under the text. It is a size container, so each piece
                      only appears when the slot is tall enough to hold it:
                        ≥100px  fund card as a band
                        ≥260px  arch window + seal, card moves onto the photo
                        ≥360px  + polaroid
              ≥900px: container-type resets and this is the 5-col diptych, as before. */}
          <div className="relative flex-1 min-h-0 [container-type:size] min-[900px]:flex min-[900px]:flex-none min-[900px]:[container-type:normal] min-[900px]:col-span-5 min-[900px]:items-center min-[900px]:justify-center">
            <div className="absolute inset-x-0 top-7 bottom-0 min-[900px]:relative min-[900px]:inset-auto w-full min-[900px]:max-w-[500px] lg:max-w-[560px] xl:max-w-[600px] mx-auto">
              {/* Rotating Verification Stamp */}
              <div
                ref={sealRef}
                style={{ opacity: 0 }}
                className="hidden [@container(min-height:260px)]:block min-[900px]:block absolute -top-6 -left-4 sm:-top-7 sm:-left-6 z-30 w-24 h-24 sm:w-28 sm:h-28 bg-background rounded-full border border-border/80 p-1.5 shadow-lg overflow-hidden"
              >
                <DirectArrivalSeal className="w-full h-full" />
              </div>

              {/* Layer 1: Arch frame (fills the slot when stacked, 4:5 when spread) */}
              <div
                ref={primaryArchRef}
                className="hidden [@container(min-height:260px)]:block min-[900px]:block absolute inset-0 min-[900px]:relative min-[900px]:inset-auto overflow-hidden rounded-t-[160px] rounded-b-2xl border border-border/80 bg-card min-[900px]:aspect-[4/5] min-[900px]:max-h-[min(68vh,620px)] shadow-2xl [transform:translateZ(0)] isolation-isolate"
              >
                <div ref={archClipRef} className="absolute inset-0">
                  <EditorialImage
                    ref={primaryImgRef}
                    src={EDITORIAL_ASSETS.hero.primaryPortrait}
                    enableFilmGrade={false}
                    alt={t(
                      "hero.imageAlt",
                      "Children smiling in a community supported by Amana in Addis Ababa"
                    )}
                    subcaption="Field Dispatch · Kirkos Sub-City"
                    containerClassName="w-full h-full"
                    // Stacked: plain cover crop, tune the focal point via object-[x%_y%].
                    // ≥900px: 120% overscan so the 8% parallax never exposes an empty band.
                    className="absolute inset-x-0 top-0 w-full h-full min-[900px]:-top-[10%] min-[900px]:h-[120%] object-cover object-[50%_22%] min-[900px]:object-top"
                  />
                </div>
              </div>

              {/* Layer 2: Field polaroid */}
              <div
                ref={polaroidRef}
                className="hidden [@container(min-height:360px)]:block min-[900px]:block absolute bottom-4 left-4 min-[900px]:-bottom-5 min-[900px]:-left-5 xl:-left-7 z-20 w-32 sm:w-36 xl:w-40 -rotate-3"
              >
                <div
                  ref={polaroidInnerRef}
                  className="w-full rounded-xl bg-card border border-border p-2 sm:p-2.5 shadow-xl will-change-transform [transform:translateZ(0)]"
                >
                  <div className="relative aspect-[4/3] rounded-lg overflow-hidden mb-1.5">
                    <EditorialImage
                      src={EDITORIAL_ASSETS.hero.secondaryDetail}
                      alt="Direct household distribution"
                      fallbackIndex={1}
                      containerClassName="w-full h-full"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-medium text-foreground">
                    <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-primary shrink-0" />
                    <span className="truncate">Verified Handover</span>
                  </div>
                  <p className="font-serif italic text-[10px] sm:text-[11px] text-muted-foreground leading-tight mt-0.5">
                    Zero intermediaries
                  </p>
                </div>
              </div>

              {/* Layer 3: Fund card.
                  Wrapper (not GSAP-targeted) handles placement per tier so no CSS transform
                  ever fights the card's own tweens. ≥900px it disappears via `contents`. */}
              <div className="pointer-events-none absolute inset-0 z-20 hidden items-center [@container(min-height:100px)]:flex [@container(min-height:260px)]:items-end [@container(min-height:260px)]:justify-end [@container(min-height:260px)]:p-4 min-[900px]:contents">
                <div
                  ref={voucherCardRef}
                  className="pointer-events-auto relative z-20 w-full max-w-sm [@container(min-height:260px)]:w-52 min-[900px]:absolute min-[900px]:-bottom-5 min-[900px]:-right-3 xl:-right-5 min-[900px]:w-52 xl:w-56 min-[900px]:max-w-none rounded-2xl bg-card border border-border/90 p-3 sm:p-3.5 shadow-2xl overflow-hidden flex flex-col justify-between"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-4 -bottom-4 text-primary/15"
                  >
                    <BotanicalBranchSVG className="w-20 h-20 sm:w-24 sm:h-24" />
                  </div>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-5 -top-5 text-accent/10"
                  >
                    <ClayVesselSVG className="w-16 h-16 sm:w-20 sm:h-20" />
                  </div>

                  <div className="relative z-10 flex items-center justify-between gap-2 mb-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
                      <HeartHandshake className="w-4 h-4 text-primary shrink-0" />
                      <span>
                        {t("hero.counters.fundProgress", "Community Fund")}
                      </span>
                    </span>
                    <span className="font-serif italic text-sm font-semibold text-primary">
                      {progressPercent}%
                    </span>
                  </div>

                  <div className="relative z-10 h-2 w-full bg-muted rounded-full overflow-hidden mb-2">
                    <div ref={progressFillRef} className="h-full w-full bg-primary rounded-full" />
                  </div>

                  <div className="relative z-10 flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>
                      {t("hero.counters.raisedOf", "ETB {{raised}}K of {{goal}}K", {
                        raised: raisedK,
                        goal: goalK,
                      })}
                    </span>
                    <TransitionLink
                      to="/payment"
                      className="font-semibold text-primary hover:underline"
                    >
                      Contribute →
                    </TransitionLink>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom Community Ribbon of Gratitude (Ticker) ───────────────── */}
      <div
        ref={tickerWrapperRef}
        className="relative z-10 border-t border-border/70 bg-card/45 overflow-hidden select-none"
        aria-hidden="true"
      >
        <div
          className="absolute left-0 top-0 bottom-0 w-16 z-10 pointer-events-none"
          style={{
            background:
              "linear-gradient(to right, hsl(var(--background)), transparent)",
          }}
        />
        <div
          className="absolute right-0 top-0 bottom-0 w-16 z-10 pointer-events-none"
          style={{
            background:
              "linear-gradient(to left, hsl(var(--background)), transparent)",
          }}
        />

        {/* Two identical groups (the loop needs exactly two); 2 reps each covers viewports up to ~2600px */}
        <div ref={tickerRef} className="flex items-center w-max py-2 sm:py-2.5">
          {[0, 1].map((group) => (
            <div key={group} className="flex items-center shrink-0" aria-hidden="true">
              {[0, 1].flatMap((rep) =>
                TICKER_ITEMS.map((item, i) => {
                  const isAmharicGlyph = /^[\u1200-\u137F]+$/.test(item);
                  return (
                    <div key={`${rep}-${i}`} className="flex items-center shrink-0">
                      <span
                        className={`whitespace-nowrap px-3 inline-block ${
                          isAmharicGlyph
                            ? "font-serif italic text-sm text-primary font-semibold"
                            : "text-xs font-medium tracking-wide text-foreground/80"
                        }`}
                      >
                        {item}
                      </span>
                      <StarOrnament />
                    </div>
                  );
                })
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}


// import React, {
//   useEffect,
//   useLayoutEffect,
//   useMemo,
//   useRef,
//   useState,
// } from "react";
// import { Link, useLocation } from "react-router-dom";
// import { useTranslation } from "react-i18next";
// import { useLenis } from "lenis/react";
// import { ArrowDown, ArrowRight } from "lucide-react";
// import gsap from "gsap";
// import { ScrollTrigger } from "gsap/ScrollTrigger";
// import {
//   useAnimationCoordinator,
//   type AnimationMode,
// } from "@/components/AnimationCoordinator";
// import { heroApi } from "@/services/api.service";
// import type { HeroStats } from "@/types/api";
// import {
//   EDITORIAL_ASSETS,
//   EditorialFilmFilter,
//   EditorialImage,
// } from "@/components/ui/EditorialMedia";
// import {
//   EatClock,
//   FIELD_COORDS,
//   FIELD_VARS,
//   FieldKitStyles,
//   GridLines,
//   Magnetic,
//   Marquee,
//   PulseDot,
//   usePrefersReducedMotion,
// } from "@/components/ui/FieldKit";

// gsap.registerPlugin(ScrollTrigger);

// // ─────────────────────────────────────────────────────────────────────────────
// // Constants
// // ─────────────────────────────────────────────────────────────────────────────
// const SEGMENTS = 32;

// const LIT_MASK =
//   "radial-gradient(340px circle at var(--mx, 50%) var(--my, 50%), #000 0%, transparent 72%)";

// // Authored film-grain texture (feTurbulence), 5% opacity.
// const GRAIN =
//   "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.5'/%3E%3C/svg%3E\")";

// const GLYPHS = ["ቤተሰቦች", "ምሕረት", "ተስፋ", "ሰላም", "ፍቅር", "አሚን"];

// const CORNERS = [
//   "-left-2 -top-2 border-l border-t",
//   "-right-2 -top-2 border-r border-t",
//   "-bottom-2 -left-2 border-b border-l",
//   "-bottom-2 -right-2 border-b border-r",
// ];

// // ─────────────────────────────────────────────────────────────────────────────
// // Cache layer (shared LocalStorage contract with ImpactSection1 + Navbar)
// // ─────────────────────────────────────────────────────────────────────────────
// const CACHE_KEY = "amana_hero_stats_cache_v1";
// const SEEN_KEY = "amana_hero_stats_seen";
// const STALE_MS = 5 * 60 * 1000;

// const readStatsCache = (): { data: HeroStats; cachedAt: number } | null => {
//   try {
//     const raw = localStorage.getItem(CACHE_KEY);
//     if (!raw) return null;
//     const parsed = JSON.parse(raw);
//     if (
//       !parsed?.data?.counters ||
//       !parsed?.data?.progress ||
//       !parsed?.data?.ticker
//     )
//       return null;
//     return parsed;
//   } catch {
//     return null;
//   }
// };

// const writeStatsCache = (data: HeroStats) => {
//   try {
//     localStorage.setItem(
//       CACHE_KEY,
//       JSON.stringify({ data, cachedAt: Date.now() })
//     );
//     sessionStorage.setItem(SEEN_KEY, "1");
//   } catch {
//     /* ignore */
//   }
// };

// // ─────────────────────────────────────────────────────────────────────────────
// // Headline word mask. Words are decorative — the accessible name lives in an
// // sr-only span inside the <h1>, and the visible split is aria-hidden.
// // ─────────────────────────────────────────────────────────────────────────────
// function MaskedWords({ text }: { text: string }) {
//   const words = text.split(" ");
//   return (
//     <>
//       {words.map((word, i) => (
//         <span
//           key={i}
//           className="-my-[0.12em] inline-block overflow-hidden py-[0.12em] align-bottom"
//         >
//           <span data-hb="word" className="inline-block will-change-transform">
//             {word}
//             {i < words.length - 1 ? "\u00A0" : ""}
//           </span>
//         </span>
//       ))}
//     </>
//   );
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // Counter cell. Counts via direct DOM writes (no React state per frame).
// // ─────────────────────────────────────────────────────────────────────────────
// interface CounterItem {
//   value: number;
//   labelKey: string;
//   label: string;
//   sublabelKey: string;
//   sublabel: string;
// }

// function CounterCell({
//   item,
//   active,
//   reduced,
//   index,
// }: {
//   item: CounterItem;
//   active: boolean;
//   reduced: boolean;
//   index: number;
// }) {
//   const { t } = useTranslation();
//   const numRef = useRef<HTMLSpanElement>(null);
//   const shownRef = useRef(0);

//   useEffect(() => {
//     const el = numRef.current;
//     if (!el) return;
//     if (!active) {
//       shownRef.current = 0;
//       el.textContent = "0";
//       return;
//     }
//     if (reduced) {
//       shownRef.current = item.value;
//       el.textContent = item.value.toLocaleString();
//       return;
//     }
//     const o = { v: shownRef.current };
//     const tween = gsap.to(o, {
//       v: item.value,
//       duration: 1.6 + index * 0.2,
//       ease: "expo.out",
//       onUpdate: () => {
//         shownRef.current = o.v;
//         el.textContent = Math.round(o.v).toLocaleString();
//       },
//     });
//     return () => {
//       tween.kill();
//     };
//   }, [active, item.value, index, reduced]);

//   return (
//     <div className="relative border-l border-white/[0.07] pl-4 first:border-l-0 first:pl-0 sm:pl-6">
//       <div className="flex items-baseline gap-1">
//         <span
//           ref={numRef}
//           className="font-display text-[clamp(1.75rem,3.4vw,2.9rem)] font-semibold leading-none tracking-[-0.03em] tabular-nums text-[#F3F6F4]"
//         />
//         {item.label === "ETB (K)" && (
//           <span className="font-mono text-xs text-[#10B981]">K+</span>
//         )}
//       </div>
//       <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#F3F6F4] sm:text-[11px]">
//         {t(item.labelKey, item.label)}
//       </div>
//       <div className="mt-0.5 text-xs leading-snug text-[#8A9992]">
//         {t(item.sublabelKey, item.sublabel)}
//       </div>
//     </div>
//   );
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // Ledger entry type
// // ─────────────────────────────────────────────────────────────────────────────
// interface LedgerEntry {
//   tag: string;
//   text: string;
//   tone?: "amber";
// }

// // ─────────────────────────────────────────────────────────────────────────────
// // HeroSection
// // ─────────────────────────────────────────────────────────────────────────────
// export default function HeroSection() {
//   const { t } = useTranslation();
//   const lenis = useLenis();
//   const reduced = usePrefersReducedMotion();
//   const { registerAnimation, heroStats: coordinatorStats } =
//     useAnimationCoordinator();

//   const hasSeenBefore = (() => {
//     try {
//       return sessionStorage.getItem(SEEN_KEY) === "1";
//     } catch {
//       return false;
//     }
//   })();

//   const [heroStats, setHeroStats] = useState<HeroStats | null>(() => {
//     const cached = readStatsCache();
//     return cached?.data ?? null;
//   });
//   const [countersActive, setCountersActive] = useState(false);

//   useEffect(() => {
//     if (coordinatorStats) {
//       setHeroStats(coordinatorStats);
//       writeStatsCache(coordinatorStats);
//     }
//   }, [coordinatorStats]);

//   useEffect(() => {
//     if (coordinatorStats) return;
//     const cached = readStatsCache();
//     const isFresh = cached && Date.now() - cached.cachedAt < STALE_MS;
//     if (isFresh) return;
//     if (hasSeenBefore && cached) return;

//     heroApi
//       .getStats()
//       .then((res) => {
//         setHeroStats(res.data);
//         writeStatsCache(res.data);
//       })
//       .catch((err) => console.warn("Hero stats fetch failed:", err));
//   }, [coordinatorStats, hasSeenBefore]);

//   // ── Ledger (top row): real dispatch data only. Per-entry timestamps / donor
//   // hashes are intentionally absent — the payload doesn't carry them.
//   const LEDGER = useMemo<LedgerEntry[]>(() => {
//     if (!heroStats) {
//       return [
//         { tag: t("ticker.tag.dispatch", "Dispatch"), text: "100% Direct-to-Family Relief — Addis Ababa" },
//         { tag: t("ticker.tag.tracked", "Tracked"), text: "Every Birr Tracked to a Named Household" },
//         { tag: t("ticker.tag.verified", "Verified"), text: "Verified Neighborhood Edir Stewardship" },
//       ];
//     }

//     const items: LedgerEntry[] = [];

//     heroStats.ticker.donations?.forEach((d) => {
//       items.push({
//         tag: t("ticker.tag.donation", "Donation"),
//         text: t("ticker.donation", "{{name}} contributed ETB {{amount}}", {
//           name: d.donorName?.split(" ")[0] || t("ticker.someone", "A supporter"),
//           amount: d.etbEquivalent.toLocaleString(),
//         }),
//       });
//     });

//     heroStats.ticker.support?.forEach((s) => {
//       const typeLabel = t(`ticker.supportType.${s.supportType}`, s.supportType);
//       items.push({
//         tag: t("ticker.tag.delivered", "Delivered"),
//         text: t("ticker.support", "{{type}} delivered to {{family}}", {
//           type: typeLabel,
//           family: s.familyCode || t("ticker.aFamily", "a local family"),
//         }),
//       });
//     });

//     if (heroStats.ticker.aggregates.raisedThisMonth > 0) {
//       items.push({
//         tag: t("ticker.tag.month", "This month"),
//         text: t("ticker.raisedThisMonth", "ETB {{amount}} shared this month", {
//           amount: heroStats.ticker.aggregates.raisedThisMonth.toLocaleString(),
//         }),
//       });
//     }

//     if (heroStats.ticker.aggregates.urgentFamilies > 0) {
//       items.push({
//         tag: t("ticker.tag.awaiting", "Awaiting"),
//         tone: "amber",
//         text: t("ticker.urgentFamilies", "{{count}} households awaiting sponsorship", {
//           count: heroStats.ticker.aggregates.urgentFamilies,
//         }),
//       });
//     }

//     items.push({
//       tag: t("ticker.tag.dispatch", "Dispatch"),
//       text: t("ticker.dispatch", "Addis Ababa Community Stewardship"),
//     });

//     return items;
//   }, [heroStats, t]);

//   // ── Field notes (bottom row, slower, opposite direction)
//   const FIELD_NOTES = useMemo(() => {
//     const notes = [
//       t("ticker.noteDirect", "100% direct-to-family relief"),
//       t("ticker.noteTracked", "Every birr tracked to a named household"),
//       t("ticker.noteEdir", "Verified neighborhood Edir stewardship"),
//     ];
//     const out: { kind: "glyph" | "note"; text: string }[] = [];
//     GLYPHS.forEach((g, i) => {
//       out.push({ kind: "glyph", text: g });
//       if (i % 2 === 0) out.push({ kind: "note", text: notes[i / 2] });
//     });
//     return out;
//   }, [t]);

//   const COUNTER_TARGETS = useMemo<CounterItem[]>(() => {
//     return [
//       {
//         value: heroStats?.counters?.familiesSupported ?? 78,
//         labelKey: "hero.counters.families",
//         label: "Families",
//         sublabelKey: "hero.counters.familiesSub",
//         sublabel: "directly supported",
//       },
//       {
//         value: heroStats?.counters?.eventsThisYear ?? 24,
//         labelKey: "hero.counters.events",
//         label: "Events",
//         sublabelKey: "hero.counters.eventsSub",
//         sublabel: "completed this year",
//       },
//       {
//         value: Math.round((heroStats?.counters?.raisedEtb ?? 2750000) / 1000),
//         labelKey: "hero.counters.raised",
//         label: "ETB (K)",
//         sublabelKey: "hero.counters.raisedSub",
//         sublabel: "delivered to date",
//       },
//     ];
//   }, [heroStats]);

//   const progressPercent = heroStats?.progress?.percent ?? 68;
//   const raisedK = Math.round((heroStats?.progress?.raised ?? 2750000) / 1000);
//   const goalK = Math.round((heroStats?.progress?.goal ?? 4000000) / 1000);
//   const filledSegments = Math.round(
//     (Math.min(Math.max(progressPercent, 0), 100) / 100) * SEGMENTS
//   );

//   // ── Refs
//   const sectionRef = useRef<HTMLElement>(null);
//   const litRef = useRef<HTMLDivElement>(null);
//   const frameOuterRef = useRef<HTMLDivElement>(null);
//   const frameRef = useRef<HTMLDivElement>(null);
//   const primaryImgRef = useRef<HTMLImageElement>(null);
//   const reticleVRef = useRef<HTMLSpanElement>(null);
//   const reticleHRef = useRef<HTMLSpanElement>(null);
//   const reticleLabelRef = useRef<HTMLSpanElement>(null);
//   const tlRef = useRef<gsap.core.Timeline | null>(null);
//   const revealedRef = useRef(false);
//   const forceRevealRef = useRef<(() => void) | null>(null);
//   const pointerRaf = useRef(0);
//   const pointerPos = useRef({ x: 0, y: 0 });

//   // ── Headline copy (kept as plain strings so the sr-only name matches)
//   const line1 = t("hero.line1", "Aid that");
//   const line2 = t("hero.line2", "actually");
//   const line3 = t("hero.line3", "arrives.");

//   // ── Master entrance (hooked into AnimationCoordinator)
//   useLayoutEffect(() => {
//     const section = sectionRef.current;
//     if (!section) return;

//     const q = (sel: string) =>
//       Array.from(section.querySelectorAll<HTMLElement>(sel));
//     const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");

//     const targets = () => ({
//       grid: q(".hb-gl"),
//       tele: q('[data-hb="tele"]'),
//       words: q('[data-hb="word"]'),
//       rules: q('[data-hb="rule"]'),
//       rise: q('[data-hb="rise"]'),
//       frame: q('[data-hb="frame"]'),
//       frameImg: q('[data-hb="frame-img"]'),
//       chrome: q('[data-hb="chrome"]'),
//       proof: q('[data-hb="proof"]'),
//       ledger: q('[data-hb="ledger"]'),
//     });

//     const hide = () => {
//       const g = targets();
//       gsap.set(g.grid, { scaleY: 0 });
//       gsap.set(g.tele, { opacity: 0, y: -10 });
//       gsap.set(g.words, { yPercent: 115 });
//       gsap.set(g.rules, { scaleX: 0 });
//       gsap.set(g.rise, { opacity: 0, y: 24 });
//       gsap.set(g.frame, { clipPath: "inset(100% 0% 0% 0%)" });
//       gsap.set(g.frameImg, { scale: 1.25 });
//       gsap.set(g.chrome, { opacity: 0 });
//       gsap.set(g.proof, { opacity: 0, y: 36 });
//       gsap.set(g.ledger, { clipPath: "inset(0% 100% 0% 0%)" });
//     };

//     const showAll = () => {
//       const g = targets();
//       gsap.set(
//         [
//           ...g.grid,
//           ...g.tele,
//           ...g.words,
//           ...g.rules,
//           ...g.rise,
//           ...g.frame,
//           ...g.frameImg,
//           ...g.chrome,
//           ...g.proof,
//           ...g.ledger,
//         ],
//         { clearProps: "all" }
//       );
//     };

//     forceRevealRef.current = () => {
//       tlRef.current?.kill();
//       showAll();
//       setCountersActive(true);
//       revealedRef.current = true;
//     };

//     // Static first frame: with reduced motion nothing is ever hidden.
//     if (mqReduce.matches) setCountersActive(true);
//     else hide();

//     const runAnimation = (mode: AnimationMode, payload?: HeroStats | null) => {
//       if (payload) setHeroStats(payload);
//       revealedRef.current = true;
//       tlRef.current?.kill();

//       if (mqReduce.matches) {
//         showAll();
//         setCountersActive(true);
//         return;
//       }

//       hide();

//       const isReveal = mode === "reveal";
//       const k = isReveal ? 1 : 0.6;
//       const at = (s: number) => s * k;
//       const dur = (s: number) => s * k;
//       const g = targets();

//       const tl = gsap.timeline({
//         onComplete: () => {
//           gsap.set([...g.frame, ...g.ledger], { clearProps: "clipPath" });
//         },
//       });
//       tlRef.current = tl;

//       tl.to(g.grid, { scaleY: 1, duration: dur(1.6), stagger: 0.05, ease: "expo.inOut" }, 0)
//         .to(g.tele, { opacity: 1, y: 0, duration: dur(1.2), ease: "power3.out" }, at(0.25))
//         .to(g.words, { yPercent: 0, duration: dur(1.4), stagger: 0.07, ease: "expo.out" }, at(0.35))
//         .to(g.frame, { clipPath: "inset(0% 0% 0% 0%)", duration: dur(1.8), ease: "expo.inOut" }, at(0.4))
//         .to(g.frameImg, { scale: 1, duration: dur(2.2), ease: "expo.out" }, at(0.4))
//         .to(g.rise, { opacity: 1, y: 0, duration: dur(1.2), stagger: 0.09, ease: "power3.out" }, at(1.0))
//         .to(g.rules, { scaleX: 1, duration: dur(1.6), stagger: 0.09, ease: "expo.inOut" }, at(1.1))
//         .to(g.ledger, { clipPath: "inset(0% 0% 0% 0%)", duration: dur(1.6), ease: "expo.inOut" }, at(1.3))
//         .to(g.chrome, { opacity: 1, duration: dur(1.2), stagger: 0.06, ease: "power2.out" }, at(1.5))
//         .to(g.proof, { opacity: 1, y: 0, duration: dur(1.4), ease: "expo.out" }, at(1.6))
//         .call(() => setCountersActive(true), [], at(1.1));
//     };

//     const unsub = registerAnimation(runAnimation);
//     return () => {
//       unsub();
//       tlRef.current?.kill();
//       forceRevealRef.current = null;
//     };
//   }, [registerAnimation]);

//   // Safety net: if the coordinator never fires, don't leave content hidden.
//   useEffect(() => {
//     const id = window.setTimeout(() => {
//       if (!revealedRef.current) forceRevealRef.current?.();
//     }, 9000);
//     return () => window.clearTimeout(id);
//   }, []);

//   // ── Scroll parallax (desktop + mobile get separate physics; none under reduced motion)
//   useEffect(() => {
//     const section = sectionRef.current;
//     if (!section) return;
//     let cancelled = false;

//     const mm = gsap.matchMedia();
//     mm.add(
//       {
//         desktop: "(min-width: 1024px)",
//         motion: "(prefers-reduced-motion: no-preference)",
//       },
//       (context) => {
//         const { desktop, motion } = context.conditions as {
//           desktop: boolean;
//           motion: boolean;
//         };
//         if (!motion) return;

//         const trigger = {
//           trigger: section,
//           start: "top top",
//           end: "bottom top",
//           scrub: true,
//         };

//         if (primaryImgRef.current) {
//           gsap.to(primaryImgRef.current, {
//             yPercent: desktop ? 5 : 3,
//             ease: "none",
//             scrollTrigger: trigger,
//           });
//         }
//         if (desktop && frameOuterRef.current) {
//           gsap.to(frameOuterRef.current, {
//             y: -56,
//             ease: "none",
//             scrollTrigger: trigger,
//           });
//         }
//       }
//     );

//     document.fonts?.ready?.then(() => {
//       if (!cancelled) ScrollTrigger.refresh();
//     });

//     return () => {
//       cancelled = true;
//       mm.revert();
//     };
//   }, []);

//   // ── Pointer-lit grid (mouse only; resets on leave / blur / tab hide)
//   const onSectionPointerMove = (e: React.PointerEvent<HTMLElement>) => {
//     if (e.pointerType !== "mouse") return;
//     pointerPos.current.x = e.clientX;
//     pointerPos.current.y = e.clientY;
//     if (pointerRaf.current) return;
//     pointerRaf.current = requestAnimationFrame(() => {
//       pointerRaf.current = 0;
//       const sec = sectionRef.current;
//       const lit = litRef.current;
//       if (!sec || !lit) return;
//       const r = sec.getBoundingClientRect();
//       lit.style.setProperty("--mx", `${pointerPos.current.x - r.left}px`);
//       lit.style.setProperty("--my", `${pointerPos.current.y - r.top}px`);
//       lit.style.opacity = "1";
//     });
//   };

//   const hideLit = () => {
//     if (litRef.current) litRef.current.style.opacity = "0";
//   };

//   useEffect(() => {
//     const reset = () => {
//       if (litRef.current) litRef.current.style.opacity = "0";
//     };
//     window.addEventListener("blur", reset);
//     document.addEventListener("visibilitychange", reset);
//     return () => {
//       window.removeEventListener("blur", reset);
//       document.removeEventListener("visibilitychange", reset);
//       cancelAnimationFrame(pointerRaf.current);
//     };
//   }, []);

//   // ── Field reticle on the documentary frame (fine pointers only)
//   useEffect(() => {
//     const frame = frameRef.current;
//     const v = reticleVRef.current;
//     const h = reticleHRef.current;
//     const label = reticleLabelRef.current;
//     if (!frame || !v || !h || !label) return;

//     const mq = window.matchMedia(
//       "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
//     );
//     if (!mq.matches) return;

//     const vx = gsap.quickTo(v, "x", { duration: 0.8, ease: "power3.out" });
//     const hy = gsap.quickTo(h, "y", { duration: 0.8, ease: "power3.out" });
//     const lx = gsap.quickTo(label, "x", { duration: 0.8, ease: "power3.out" });
//     const ly = gsap.quickTo(label, "y", { duration: 0.8, ease: "power3.out" });

//     const setOpacity = (o: string) => {
//       v.style.opacity = o;
//       h.style.opacity = o;
//       label.style.opacity = o;
//     };

//     const onMove = (e: PointerEvent) => {
//       if (e.pointerType !== "mouse") return;
//       const r = frame.getBoundingClientRect();
//       const x = e.clientX - r.left;
//       const y = e.clientY - r.top;
//       vx(x);
//       hy(y);
//       lx(x > r.width - 120 ? x - 108 : x + 12);
//       ly(y > r.height - 32 ? y - 28 : y + 10);
//       const px = String(Math.round((x / r.width) * 100)).padStart(3, "0");
//       const py = String(Math.round((y / r.height) * 100)).padStart(3, "0");
//       label.textContent = `X ${px}  Y ${py}`;
//       setOpacity("1");
//     };
//     const onLeave = () => setOpacity("0");

//     frame.addEventListener("pointermove", onMove);
//     frame.addEventListener("pointerleave", onLeave);
//     window.addEventListener("blur", onLeave);
//     document.addEventListener("visibilitychange", onLeave);

//     return () => {
//       frame.removeEventListener("pointermove", onMove);
//       frame.removeEventListener("pointerleave", onLeave);
//       window.removeEventListener("blur", onLeave);
//       document.removeEventListener("visibilitychange", onLeave);
//       gsap.killTweensOf([v, h, label]);
//     };
//   }, []);

//   const scrollToImpact = () => {
//     if (lenis) lenis.scrollTo("#impact");
//     else
//       document
//         .getElementById("impact")
//         ?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
//   };

//   const ring =
//     "outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070B09]";

//   return (
//     <section
//       ref={sectionRef}
//       onPointerMove={onSectionPointerMove}
//       onPointerLeave={hideLit}
//       style={FIELD_VARS}
//       className="relative isolate flex min-h-svh flex-col overflow-hidden bg-[#070B09] text-[#F3F6F4]"
//     >
//       <FieldKitStyles />
//       {/* Keeps the 35mm film LUT active even if Navbar is not mounted */}
//       <EditorialFilmFilter />

//       {/* Atmosphere: grain + one directional light behind the frame */}
//       <div
//         aria-hidden="true"
//         className="pointer-events-none absolute inset-0 opacity-[0.05]"
//         style={{ backgroundImage: GRAIN, backgroundSize: "160px 160px" }}
//       />
//       <div
//         aria-hidden="true"
//         className="pointer-events-none absolute inset-0"
//         style={{
//           background:
//             "radial-gradient(ellipse 55% 62% at 79% 44%, rgba(16,185,129,0.11), transparent 70%)",
//         }}
//       />

//       {/* Structural grid + pointer-lit copy of it */}
//       <GridLines lineClass="hb-gl" />
//       <div
//         ref={litRef}
//         aria-hidden="true"
//         className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500"
//         style={{ WebkitMaskImage: LIT_MASK, maskImage: LIT_MASK }}
//       >
//         <GridLines tone="lit" />
//       </div>

//       {/* ── Content ─────────────────────────────────────────────────────── */}
//       <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col px-4 pt-24 sm:px-8 sm:pt-28 lg:pt-[7.25rem]">
//         {/* Telemetry header */}
//         <div
//           data-hb="tele"
//           className="flex items-center justify-between gap-4 border-b border-white/[0.07] pb-3 font-mono text-[10px] uppercase tracking-[0.12em] text-[#8A9992] sm:text-[11px]"
//         >
//           <span className="flex items-center gap-2.5 text-[#F3F6F4]">
//             <PulseDot />
//             {t("hero.eyebrow", "Aid dispatch — Addis Ababa")}
//           </span>
//           <span className="hidden md:inline">
//             {FIELD_COORDS.lat} {FIELD_COORDS.lon}
//           </span>
//           <span className="hidden lg:inline">
//             {t("hero.stewardship", "100% Direct-to-Household Stewardship")}
//           </span>
//           <span>
//             <EatClock className="text-[#F3F6F4]" /> EAT
//           </span>
//         </div>

//         <div className="grid flex-1 grid-cols-1 content-center gap-x-8 gap-y-8 py-8 lg:grid-cols-12 lg:py-10">
//           {/* Headline */}
//           <div className="order-1 lg:col-span-7 lg:row-start-1 lg:self-end">
//             <h1 className="font-display text-[clamp(2.75rem,8.4vw,6.5rem)] font-semibold leading-[0.92] tracking-[-0.04em] text-[#F3F6F4]">
//               <span className="sr-only">
//                 {line1} {line2} {line3}
//               </span>
//               <span aria-hidden="true" className="block">
//                 <span className="block">
//                   <MaskedWords text={line1} />
//                 </span>
//                 {/* Staircase: each line steps in by one grid column (desktop) */}
//                 <span className="block lg:pl-[calc((100%+2rem)/7)]">
//                   <MaskedWords text={line2} />
//                 </span>
//                 <span className="flex items-center gap-4 sm:gap-6 lg:pl-[calc((100%+2rem)*2/7)]">
//                   <MaskedWords text={line3} />
//                   <span
//                     data-hb="rule"
//                     className="mt-[0.28em] h-px flex-1 origin-left bg-white/30"
//                   />
//                 </span>
//               </span>
//             </h1>
//           </div>

//           {/* Documentary field viewport */}
//           <div className="order-2 lg:order-none lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:self-center">
//             <div
//               ref={frameOuterRef}
//               className="relative mx-auto w-full max-w-[520px] will-change-transform lg:max-w-none"
//             >
//               {/* Registration corners */}
//               {CORNERS.map((c) => (
//                 <span
//                   key={c}
//                   data-hb="chrome"
//                   aria-hidden="true"
//                   className={`pointer-events-none absolute z-10 h-4 w-4 border-[#10B981] ${c}`}
//                 />
//               ))}

//               <div
//                 ref={frameRef}
//                 data-hb="frame"
//                 className="relative aspect-[10/11] w-full overflow-hidden border border-white/[0.14] bg-[#0E1512] lg:aspect-auto lg:h-[clamp(480px,66svh,680px)]"
//               >
//                 <div data-hb="frame-img" className="absolute inset-0">
//                   <EditorialImage
//                     ref={primaryImgRef}
//                     src={EDITORIAL_ASSETS.hero.primaryPortrait}
//                     alt={t(
//                       "hero.imageAlt",
//                       "Children smiling in a community supported by Amana in Addis Ababa"
//                     )}
//                     containerClassName="h-full w-full"
//                     className="-mt-[6%] h-[112%] w-full object-cover"
//                   />
//                 </div>
//                 <div
//                   aria-hidden="true"
//                   className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070B09]/70 via-transparent to-[#070B09]/25"
//                 />

//                 {/* Reticle (fine pointers) */}
//                 <span
//                   ref={reticleVRef}
//                   aria-hidden="true"
//                   className="pointer-events-none absolute inset-y-0 left-0 w-px bg-[#2DD4BF]/60 opacity-0 transition-opacity duration-300"
//                 />
//                 <span
//                   ref={reticleHRef}
//                   aria-hidden="true"
//                   className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[#2DD4BF]/60 opacity-0 transition-opacity duration-300"
//                 />
//                 <span
//                   ref={reticleLabelRef}
//                   aria-hidden="true"
//                   className="pointer-events-none absolute left-0 top-0 whitespace-pre bg-[#070B09]/80 px-1.5 py-0.5 font-mono text-[10px] tracking-[0.12em] text-[#2DD4BF] opacity-0 transition-opacity duration-300"
//                 />

//                 {/* Corner cutouts */}
//                 <div className="absolute left-0 top-0 z-10 flex items-center gap-2 border-b border-r border-white/[0.14] bg-[#070B09] py-2 pl-3 pr-4 font-mono text-[10px] uppercase tracking-[0.12em] text-[#F3F6F4]">
//                   <span aria-hidden="true" className="h-1.5 w-1.5 bg-[#10B981]" />
//                   {t("hero.figure", "Field dispatch")}
//                 </div>
//                 <div className="absolute bottom-0 right-0 z-10 hidden border-l border-t border-white/[0.14] bg-[#070B09] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#8A9992] lg:block">
//                   {t("hero.figureCaption", "Kirkos Sub-City — Edir network")}
//                 </div>
//               </div>

//               {/* Proof card — the one glass surface on the page */}
//               <div
//                 data-hb="proof"
//                 className="absolute inset-x-3 bottom-3 z-20 border border-white/15 bg-[#0E1512]/80 p-4 backdrop-blur-xl lg:inset-x-auto lg:-bottom-8 lg:-left-8 lg:w-[320px]"
//               >
//                 <div className="hidden items-center gap-3 sm:flex">
//                   <div className="relative h-14 w-14 shrink-0 overflow-hidden border border-white/15">
//                     <EditorialImage
//                       src={EDITORIAL_ASSETS.hero.secondaryDetail}
//                       alt={t("hero.proofAlt", "A household receiving a direct handover")}
//                       fallbackIndex={1}
//                       containerClassName="h-full w-full"
//                       className="h-full w-full object-cover"
//                     />
//                   </div>
//                   <div className="min-w-0">
//                     <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#10B981]">
//                       <PulseDot still />
//                       {t("hero.proofTitle", "Verified handover")}
//                     </div>
//                     <p className="mt-1 text-sm leading-snug text-[#F3F6F4]/80">
//                       {t("hero.proofSub", "Zero intermediaries")}
//                     </p>
//                   </div>
//                 </div>

//                 <div className="flex items-baseline justify-between font-mono text-[10px] uppercase tracking-[0.12em] sm:mt-4">
//                   <span className="text-[#8A9992]">
//                     {t("hero.counters.fundProgress", "Community Fund")}
//                   </span>
//                   <span className="tabular-nums text-[#F3F6F4]">{progressPercent}%</span>
//                 </div>

//                 <div
//                   role="img"
//                   aria-label={`${progressPercent}%`}
//                   className="mt-2 flex gap-[3px]"
//                 >
//                   {Array.from({ length: SEGMENTS }, (_, i) => (
//                     <span
//                       key={i}
//                       className={`h-3 flex-1 transition-colors duration-500 motion-reduce:transition-none ${
//                         countersActive && i < filledSegments ? "bg-[#10B981]" : "bg-white/10"
//                       }`}
//                       style={{ transitionDelay: countersActive ? `${i * 24}ms` : "0ms" }}
//                     />
//                   ))}
//                 </div>

//                 <div className="mt-2.5 flex items-center justify-between gap-3 text-[11px] text-[#8A9992]">
//                   <span>
//                     {t("hero.counters.raisedOf", "ETB {{raised}}K of {{goal}}K", {
//                       raised: raisedK,
//                       goal: goalK,
//                     })}
//                   </span>
//                   <Link
//                     to="/payment"
//                     className="whitespace-nowrap font-semibold text-[#10B981] underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-[#2DD4BF]"
//                   >
//                     {t("hero.contribute", "Contribute")} →
//                   </Link>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Lead, CTAs, counters */}
//           <div className="order-3 lg:order-none lg:col-span-7 lg:row-start-2 lg:self-start">
//             <p
//               data-hb="rise"
//               className="max-w-[46ch] text-base leading-relaxed text-[#8A9992] sm:text-lg xl:text-xl"
//             >
//               {t(
//                 "hero.subtitle",
//                 "Amana connects donors directly with families in Addis Ababa. No black box. Every birr tracked, every family named."
//               )}
//             </p>

//             <div
//               data-hb="rise"
//               className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-5 sm:mt-9"
//             >
//               <Magnetic strength={0.28}>
//                 <Link
//                   to="/payment"
//                   className={`group relative inline-flex h-14 items-center gap-4 rounded-full bg-[#10B981] pl-7 pr-2 font-medium text-[#04110C] transition-colors duration-300 hover:bg-[#2DD4BF] ${ring}`}
//                 >
//                   <span className="text-sm sm:text-base">
//                     {t("hero.ctaPrimary", "Donate now")}
//                   </span>
//                   <span className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-[#070B09] text-[#F3F6F4]">
//                     <ArrowRight className="absolute h-4 w-4 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-8 motion-reduce:transition-none" />
//                     <ArrowRight className="absolute h-4 w-4 -translate-x-8 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0 motion-reduce:transition-none" />
//                   </span>
//                 </Link>
//               </Magnetic>

//               <button
//                 type="button"
//                 onClick={scrollToImpact}
//                 className="group inline-flex h-14 items-center gap-4 rounded-full pr-2 text-sm font-medium text-[#F3F6F4]/85 outline-none transition-colors duration-300 hover:text-[#F3F6F4] focus-visible:ring-2 focus-visible:ring-[#2DD4BF] sm:text-base"
//               >
//                 <span
//                   aria-hidden="true"
//                   className="relative h-10 w-px overflow-hidden bg-white/20"
//                 >
//                   <span className="hb-scroll-cue absolute inset-x-0 top-0 h-1/2 bg-[#10B981]" />
//                 </span>
//                 <span>{t("hero.ctaSecondary", "See our impact")}</span>
//                 <ArrowDown className="h-4 w-4 text-[#8A9992] transition-transform duration-300 group-hover:translate-y-0.5 group-hover:text-[#10B981] motion-reduce:transition-none" />
//               </button>
//             </div>

//             <div
//               data-hb="rise"
//               className="mt-9 grid max-w-xl grid-cols-3 border-t border-white/[0.07] pt-5 sm:mt-12"
//             >
//               {COUNTER_TARGETS.map((item, i) => (
//                 <CounterCell
//                   key={item.label}
//                   item={item}
//                   active={countersActive}
//                   reduced={reduced}
//                   index={i}
//                 />
//               ))}
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* ── Dual-speed ledger ───────────────────────────────────────────── */}
//       <div
//         data-hb="ledger"
//         aria-hidden="true"
//         className="relative z-10 border-t border-white/[0.14] bg-[#070B09]"
//       >
//         <div className="flex items-stretch">
//           <div className="relative z-10 flex shrink-0 flex-col justify-center gap-1 border-r border-white/[0.14] bg-[#070B09] px-4 font-mono text-[10px] uppercase tracking-[0.12em] sm:px-8">
//             <span className="flex items-center gap-2 text-[#F3F6F4]">
//               <PulseDot still />
//               {t("hero.ledger", "Ledger")}
//             </span>
//             <span className="hidden text-[#8A9992] sm:block">ETB</span>
//           </div>

//           <div className="relative min-w-0 flex-1">
//             <Marquee
//               speed={46}
//               pauseOnHover
//               className="h-11 border-b border-white/[0.07]"
//             >
//               {LEDGER.map((entry, i) => (
//                 <span
//                   key={i}
//                   className="flex shrink-0 items-center gap-3 whitespace-nowrap pl-8"
//                 >
//                   <span className="font-mono text-[10px] tabular-nums tracking-[0.12em] text-[#8A9992]">
//                     {String(i + 1).padStart(2, "0")}
//                   </span>
//                   <span
//                     className={`border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] ${
//                       entry.tone === "amber"
//                         ? "border-[#F59E0B]/50 text-[#F59E0B]"
//                         : "border-[#10B981]/40 text-[#10B981]"
//                     }`}
//                   >
//                     {entry.tag}
//                   </span>
//                   <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#F3F6F4]/85">
//                     {entry.text}
//                   </span>
//                 </span>
//               ))}
//             </Marquee>

//             <Marquee speed={24} reverse className="h-9">
//               {FIELD_NOTES.map((n, i) => (
//                 <span
//                   key={i}
//                   className="flex shrink-0 items-center gap-8 whitespace-nowrap pl-8"
//                 >
//                   {n.kind === "glyph" ? (
//                     <span className="text-sm font-semibold text-[#10B981]">{n.text}</span>
//                   ) : (
//                     <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8A9992]">
//                       {n.text}
//                     </span>
//                   )}
//                   <span className="text-[#8A9992]/40">/</span>
//                 </span>
//               ))}
//             </Marquee>

//             <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#070B09] to-transparent" />
//             <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#070B09] to-transparent" />
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }
