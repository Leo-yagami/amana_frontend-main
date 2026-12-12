// import gsap from "gsap";
// import { clamp, lerp, smoothstep, resolveColor, springTween, type Box } from "./search-motion";

// /* ════════════════════════════════════════════════════════════════════════════
//    The pull-down drop. One job: draw the liquid silhouette that hangs from the top edge of the screen
//    while the search is pulled down, then lets go of it.

//    · a drop forms at the top edge, follows the finger on a loose spring, and stretches on a thinning neck
//    · at the arm point the neck snaps, the ceiling recoils, and the drop springs up into the slot and
//      widens into the field's pill (that is "release to search")
//    · if the sheet is closed it folds back into the slot and the drop is drawn up into the ceiling
//    · the pill's own text and icon stay DOM; this canvas only draws the surface behind them

//    Rendering: Three.js (lazy, imported on idle on touch devices), one full-screen triangle, one fragment
//    shader (a 2D signed-distance field with smooth-min joins). The canvas is a short band along the top of
//    the screen, device pixel ratio capped at 2, drawn only while a pull, a fold or a retract is running
//    (gsap.ticker, paused when the tab is hidden), no per-frame allocation. It is never the only thing on
//    screen: on reduced motion, no WebGL, a lost context or any failure here the DOM pill is the fallback.
//    ════════════════════════════════════════════════════════════════════════════ */

// export interface LiquidSlot {
//   left: number;
//   top: number;
//   width: number;
//   height: number;
// }

// export interface LiquidOptions {
//   canvas: HTMLCanvasElement;
//   /** elements that carry the theme: their resolved colours are the drop's surface, accent and edge */
//   probes: { surface: Element | null; accent: Element | null; foreground: Element | null };
//   /** every frame: how far the drop is from its slot (px), so the pill's own content rides with it */
//   onPillOffset?: (dy: number) => void;
//   onLost?: () => void;
//   onRestored?: () => void;
// }

// export interface LiquidPull {
//   /** false once the context is lost or the renderer is disposed: use the DOM pill */
//   readonly alive: boolean;
//   /** a pull has started: measure, resolve the theme colours, size the canvas. false = cannot draw */
//   begin(slot: LiquidSlot, viewportWidth: number): boolean;
//   /** every touchmove: how far the pill has been pulled (after resistance), the finger's x, and whether it is armed */
//   pull(offset: number, travel: number, fingerX: number, armed: boolean): void;
//   /** the drop's silhouette right now, in viewport px: the sheet grows out of this box */
//   box(): Box;
//   /** the sheet takes over: the canvas fades out */
//   commit(): void;
//   /** let go without opening: the drop is drawn back up into the ceiling */
//   cancel(): void;
//   /** the sheet has folded back into its slot: the drop shrinks and is drawn up into the ceiling */
//   retract(slot: LiquidSlot, viewportWidth: number): void;
//   /** stop at once */
//   stop(): void;
//   dispose(): void;
// }

// const MAX_DPR = 2;
// /** how far below its slot the drop is pulled before it lets go */
// const STRETCH_PX = 38;
// /** the drop's centre while it is still above the screen */
// const HIDDEN_Y = -26;
// const R_MIN = 7;
// const R_MAX = 21;
// /** room the canvas keeps under the slot: the longest over-pull plus the shadow */
// const BAND_PAD = 28 + 56;
// /** the drop's height follows the finger on a spring: snappy while the finger leads, loose once it lets go */
// const OMEGA_FOLLOW = 32;
// const ZETA_FOLLOW = 0.86;
// const OMEGA_SNAP = 26;
// const ZETA_SNAP = 0.46;

// const VERT = /* glsl */ `
// void main() {
//   gl_Position = vec4(position.xy, 0.0, 1.0);
// }
// `;

// // All distances are CSS px, y down from the top of the viewport. Three prepends the precision and the
// // attribute/varying declarations, and converts gl_FragColor for WebGL2.
// const FRAG = /* glsl */ `
// uniform vec2  uRes;       // canvas size, css px
// uniform float uDpr;
// uniform vec4  uDrop;      // centre x, centre y, half width, half height
// uniform vec4  uNeck;      // ceiling anchor (x, y) and the end of the thread (x, y)
// uniform float uNeckR;     // thread radius
// uniform float uK;         // smooth-min radius: how fat the joins are
// uniform float uShadow;
// uniform float uArm;
// uniform float uDark;
// uniform vec3  uSurface;
// uniform vec3  uEdge;
// uniform vec3  uAccent;

// float sdRoundBox(vec2 p, vec2 b, float r) {
//   vec2 q = abs(p) - b + r;
//   return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
// }

// float sdSegment(vec2 p, vec2 a, vec2 b) {
//   vec2 pa = p - a;
//   vec2 ba = b - a;
//   float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.001), 0.0, 1.0);
//   return length(pa - ba * h);
// }

// float smin(float a, float b, float k) {
//   float h = max(k - abs(a - b), 0.0) / k;
//   return min(a, b) - h * h * k * 0.25;
// }

// // the drop and its thread
// float body(vec2 p) {
//   float drop = sdRoundBox(p - uDrop.xy, uDrop.zw, min(uDrop.z, uDrop.w));
//   float neck = sdSegment(p, uNeck.xy, uNeck.zw) - uNeckR;
//   return smin(drop, neck, uK);
// }

// // ...joined to the top edge of the screen, which is a slab one pixel above the canvas
// float scene(vec2 p) {
//   return smin(body(p), p.y + 1.0, uK);
// }

// void main() {
//   vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
//   float aa = 0.6 / uDpr;
//   float d = scene(p);
//   float cov = 1.0 - smoothstep(-aa, aa, d);

//   // a soft shadow under the drop and its thread (never under the ceiling)
//   float ds = body(p - vec2(0.0, 10.0));
//   float sh = uShadow * (0.30 + 0.12 * uDark) * exp(-max(ds, 0.0) / 15.0);

//   // the surface normal, for a sheen on the upper-left rim
//   vec2 e = vec2(1.0, 0.0);
//   vec2 n = vec2(scene(p + e.xy) - scene(p - e.xy), scene(p + e.yx) - scene(p - e.yx));
//   n = n / max(length(n), 0.0001);
//   float band = smoothstep(-4.0, -0.5, d);
//   float lit = clamp(dot(n, normalize(vec2(-0.55, -0.85))), 0.0, 1.0);
//   float shade = clamp(dot(n, normalize(vec2(0.55, 0.85))), 0.0, 1.0);

//   vec3 col = uSurface;
//   col += uDark * 0.10 * pow(lit, 2.5) * band;
//   col -= (1.0 - uDark) * 0.05 * shade * shade * band;

//   // the 1px edge turns to the accent as the pull arms
//   float edge = smoothstep(-1.5, -0.35, d);
//   col = mix(col, mix(uEdge, uAccent, uArm), edge * (0.65 + 0.35 * uArm));

//   float a = cov + sh * (1.0 - cov);
//   gl_FragColor = vec4(col * cov, a);
// }
// `;

// export async function createLiquidPull(opts: LiquidOptions): Promise<LiquidPull | null> {
//   const { canvas, probes } = opts;

//   let three: typeof import("three");
//   try {
//     three = await import("three");
//   } catch {
//     return null;
//   }
//   const {
//     WebGLRenderer,
//     Scene,
//     OrthographicCamera,
//     BufferGeometry,
//     BufferAttribute,
//     Mesh,
//     ShaderMaterial,
//     NoBlending,
//     Vector2,
//     Vector3,
//     Vector4,
//   } = three;

//   let renderer: InstanceType<typeof WebGLRenderer>;
//   try {
//     renderer = new WebGLRenderer({
//       canvas,
//       alpha: true,
//       antialias: false,
//       depth: false,
//       stencil: false,
//       powerPreference: "low-power",
//       premultipliedAlpha: true,
//     });
//   } catch {
//     return null; // no WebGL: the DOM pill is the fallback
//   }
//   renderer.setClearColor(0x000000, 0);

//   const scene = new Scene();
//   const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
//   const geometry = new BufferGeometry();
//   geometry.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));

//   const uRes = new Vector2(1, 1);
//   const uDrop = new Vector4();
//   const uNeck = new Vector4();
//   const uSurface = new Vector3(0.11, 0.11, 0.12);
//   const uEdge = new Vector3(0.3, 0.3, 0.32);
//   const uAccent = new Vector3(0.4, 0.5, 1);
//   const uniforms = {
//     uRes: { value: uRes },
//     uDpr: { value: 1 },
//     uDrop: { value: uDrop },
//     uNeck: { value: uNeck },
//     uNeckR: { value: 0 },
//     uK: { value: 16 },
//     uShadow: { value: 0 },
//     uArm: { value: 0 },
//     uDark: { value: 1 },
//     uSurface: { value: uSurface },
//     uEdge: { value: uEdge },
//     uAccent: { value: uAccent },
//   };
//   const material = new ShaderMaterial({
//     vertexShader: VERT,
//     fragmentShader: FRAG,
//     uniforms,
//     transparent: false,
//     blending: NoBlending, // the framebuffer takes the premultiplied colour exactly as written
//     depthTest: false,
//     depthWrite: false,
//   });
//   const mesh = new Mesh(geometry, material);
//   mesh.frustumCulled = false;
//   scene.add(mesh);

//   // --- state -----------------------------------------------------------------------------------------
//   const cSurface: [number, number, number] = [0.11, 0.11, 0.12];
//   const cAccent: [number, number, number] = [0.4, 0.5, 1];
//   const cFg: [number, number, number] = [1, 1, 1];

//   /** pT: pull progress asked for (0..1); pf: the same, smoothed; over: px pulled past the arm point;
//    *  x/fx: the thread's anchor and the finger; y/vy: the drop's height and speed;
//    *  snap/recoil/bloom: 0..1 animations that run when the pull arms (bloom is a spring and may overshoot) */
//   const S = { pT: 0, pf: 0, over: 0, armed: false, fx: 0, x: 0, y: HIDDEN_Y, vy: 0, snapped: 0, recoil: 0, bloom: 0 };

//   let slotCx = 0;
//   let slotCy = 0;
//   let slotHW = 0;
//   let slotHH = 0;
//   let width = 0;
//   let height = 0;
//   let dpr = 1;
//   let lastCx = 0;
//   let lastCy = 0;
//   let lastHW = 0;
//   let lastHH = 0;
//   let bloomTween: gsap.core.Tween | null = null;
//   let running = false;
//   let lost = false;
//   let disposed = false;

//   const killTweens = () => {
//     gsap.killTweensOf(S);
//     gsap.killTweensOf(canvas);
//     bloomTween?.kill();
//     bloomTween = null;
//   };

//   // --- frame -----------------------------------------------------------------------------------------
//   const draw = () => {
//     const pf = S.pf;
//     const r = lerp(R_MIN, R_MAX, smoothstep(0, 0.7, pf));
//     const free = 1 - S.snapped;
//     // the drop elongates while it is held by the thread, and squashes or stretches with its own speed
//     const stretch = clamp(free * smoothstep(0.12, 0.9, pf) * 0.6 + clamp(S.vy * 0.00035, -0.15, 0.3), -0.1, 0.9);
//     const hh0 = r * (1 + stretch);
//     const hw0 = r * (1 - 0.16 * Math.max(stretch, 0));
//     const b = Math.max(S.bloom, 0);
//     const bc = Math.min(b, 1);
//     const hw = lerp(hw0, slotHW, b);
//     const hh = lerp(hh0, slotHH, bc) * (1 + clamp(S.vy * 0.00006, -0.05, 0.07) * bc);
//     const cx = lerp(S.x, slotCx, smoothstep(0, 1, bc));
//     const cy = S.y;

//     // the thread runs from the ceiling at the finger's x to the top of the drop; the recoil reels it in
//     const ax = S.x;
//     const ay = -10;
//     const rc = S.recoil;
//     uNeck.set(ax, ay, lerp(cx, ax, rc), lerp(cy - hh * 0.25, ay, rc));
//     uniforms.uNeckR.value = (1 - smoothstep(0.3, 1, pf)) * free * 0.62 * r;
//     uniforms.uK.value = lerp(16, 5, S.snapped);
//     uniforms.uShadow.value = smoothstep(0.05, 0.5, pf);
//     uniforms.uArm.value = S.snapped;
//     uDrop.set(cx, cy, Math.max(hw, 1), Math.max(hh, 1));
//     renderer.render(scene, camera);

//     lastCx = cx;
//     lastCy = cy;
//     lastHW = hw;
//     lastHH = hh;
//     opts.onPillOffset?.(cy - slotCy);
//   };

//   const frame = (_time: number, deltaMs: number) => {
//     if (lost || disposed) return;
//     const dt = Math.min(deltaMs, 50) / 1000;

//     // where the drop wants to be: below its slot while it is held by the thread, in the slot once it has let go
//     const ty = S.armed ? slotCy + S.over : lerp(HIDDEN_Y, slotCy + STRETCH_PX, S.pT);
//     const omega = S.armed ? OMEGA_SNAP : OMEGA_FOLLOW;
//     const zeta = S.armed ? ZETA_SNAP : ZETA_FOLLOW;
//     const k = omega * omega;
//     const c = 2 * zeta * omega;
//     let left = dt;
//     while (left > 0) {
//       const h = Math.min(left, 1 / 240);
//       S.vy += (k * (ty - S.y) - c * S.vy) * h;
//       S.y += S.vy * h;
//       left -= h;
//     }
//     S.x += (S.fx - S.x) * (1 - Math.exp(-dt / 0.09));
//     S.pf += (S.pT - S.pf) * (1 - Math.exp(-dt / 0.055));
//     draw();
//   };

//   const startTicker = () => {
//     if (running || disposed) return;
//     running = true;
//     gsap.ticker.add(frame);
//   };
//   const stopTicker = () => {
//     if (!running) return;
//     running = false;
//     gsap.ticker.remove(frame);
//   };
//   const hideNow = () => {
//     canvas.style.visibility = "hidden";
//     canvas.style.opacity = "1";
//     stopTicker();
//   };
//   const fadeOut = (seconds: number) => {
//     gsap.to(canvas, { opacity: 0, duration: seconds, ease: "power2.out", overwrite: true, onComplete: hideNow });
//   };

//   // --- arm and disarm --------------------------------------------------------------------------------
//   const arm = () => {
//     gsap.to(S, { snapedp: 1, duration: 0.14, ease: "power2.out", overwrite: "auto" });
//     gsap.to(S, { recoil: 1, duration: 0.3, ease: "power3.out", overwrite: "auto" });
//     bloomTween?.kill();
//     bloomTween = springTween({
//       from: S.bloom,
//       to: 1,
//       duration: 0.5,
//       bounce: 0.3,
//       onUpdate: (v) => {
//         S.bloom = v;
//       },
//     });
//   };
//   const disarm = () => {
//     gsap.to(S, { snapped: 0, duration: 0.22, ease: "power2.out", overwrite: "auto" });
//     gsap.to(S, { recoil: 0, duration: 0.26, ease: "power2.out", overwrite: "auto" });
//     bloomTween?.kill();
//     bloomTween = springTween({
//       from: S.bloom,
//       to: 0,
//       duration: 0.4,
//       bounce: 0.1,
//       onUpdate: (v) => {
//         S.bloom = v;
//       },
//     });
//   };

//   // --- public ----------------------------------------------------------------------------------------
//   const begin = (slot: LiquidSlot, vw: number): boolean => {
//     if (disposed || lost) return false;
//     killTweens();
//     slotCx = slot.left + slot.width / 2;
//     slotCy = slot.top + slot.height / 2;
//     slotHW = slot.width / 2;
//     slotHH = slot.height / 2;

//     const h = Math.ceil(slotCy + slotHH + BAND_PAD);
//     const ratio = Math.min(window.devicePixelRatio || 1, MAX_DPR);
//     if (vw !== width || h !== height || ratio !== dpr) {
//       width = vw;
//       height = h;
//       dpr = ratio;
//       renderer.setPixelRatio(dpr);
//       renderer.setSize(width, height, false);
//       canvas.style.width = `${width}px`;
//       canvas.style.height = `${height}px`;
//       uRes.set(width, height);
//       uniforms.uDpr.value = dpr;
//     }

//     // the theme colours, resolved now (never at load: the theme class has to be on <html> first)
//     resolveColor(probes.surface, "backgroundColor", cSurface);
//     resolveColor(probes.accent, "color", cAccent);
//     resolveColor(probes.foreground, "color", cFg);
//     uSurface.set(cSurface[0], cSurface[1], cSurface[2]);
//     uAccent.set(cAccent[0], cAccent[1], cAccent[2]);
//     uEdge.set(
//       lerp(cSurface[0], cFg[0], 0.16),
//       lerp(cSurface[1], cFg[1], 0.16),
//       lerp(cSurface[2], cFg[2], 0.16),
//     );
//     uniforms.uDark.value = 0.2126 * cSurface[0] + 0.7152 * cSurface[1] + 0.0722 * cSurface[2] < 0.5 ? 1 : 0;

//     S.pT = 0;
//     S.pf = 0;
//     S.over = 0;
//     S.armed = false;
//     S.fx = vw / 2;
//     S.x = vw / 2;
//     S.y = HIDDEN_Y;
//     S.vy = 0;
//     S.snapped = 0;
//     S.recoil = 0;
//     S.bloom = 0;
//     lastCx = slotCx;
//     lastCy = slotCy;
//     lastHW = slotHW;
//     lastHH = slotHH;

//     canvas.style.opacity = "1";
//     canvas.style.visibility = "visible";
//     startTicker();
//     return true;
//   };

//   const pull = (offset: number, travel: number, fingerX: number, armed: boolean) => {
//     S.fx = fingerX;
//     S.pT = armed ? 1 : clamp(offset / travel, 0, 1);
//     S.over = Math.max(0, offset - travel);
//     if (armed !== S.armed) {
//       S.armed = armed;
//       if (armed) arm();
//       else disarm();
//     }
//   };

//   const box = (): Box => ({ left: lastCx - lastHW, top: lastCy - lastHH, width: lastHW * 2, height: lastHH * 2 });

//   const commit = () => {
//     // freeze the shape the sheet is about to grow out of, and let the canvas go
//     gsap.killTweensOf(S);
//     bloomTween?.kill();
//     bloomTween = null;
//     fadeOut(0.2);
//   };

//   const cancel = () => {
//     S.armed = false;
//     bloomTween?.kill();
//     bloomTween = null;
//     gsap.to(S, {
//       pT: 0,
//       snapped: 0,
//       recoil: 0,
//       bloom: 0,
//       duration: 0.45,
//       ease: "power3.out",
//       overwrite: true,
//       onComplete: () => fadeOut(0.12),
//     });
//   };

//   const retract = (slot: LiquidSlot, vw: number) => {
//     if (!begin(slot, vw)) return;
//     // start from the pill sitting in its slot, exactly where the sheet's fold ended
//     const pSlot = (slotCy - HIDDEN_Y) / (slotCy + STRETCH_PX - HIDDEN_Y);
//     S.armed = true;
//     S.over = 0;
//     S.pT = 1;
//     S.pf = 1;
//     S.snapped = 1;
//     S.recoil = 1;
//     S.bloom = 1;
//     S.x = slotCx;
//     S.fx = slotCx;
//     S.y = slotCy;
//     S.vy = 0;
//     draw();
//     // the pill closes up into a drop; then the thread re-forms and draws it up into the ceiling
//     bloomTween = springTween({
//       from: 1,
//       to: 0,
//       duration: 0.42,
//       bounce: 0.12,
//       onUpdate: (v) => {
//         S.bloom = v;
//       },
//     });
//     gsap
//       .timeline({ onComplete: () => fadeOut(0.12) })
//       .call(
//         () => {
//           S.armed = false;
//           S.pT = pSlot;
//           S.pf = pSlot;
//         },
//         [],
//         0.12,
//       )
//       .to(S, { pT: 0, snapped: 0, recoil: 0, duration: 0.62, ease: "power3.out" }, 0.12);
//   };

//   const stop = () => {
//     killTweens();
//     hideNow();
//   };

//   // --- housekeeping ----------------------------------------------------------------------------------
//   const onVisibility = () => {
//     if (document.hidden) stop();
//   };
//   const onContextLost = (e: Event) => {
//     e.preventDefault();
//     if (disposed) return;
//     lost = true;
//     stop();
//     opts.onLost?.();
//   };
//   const onContextRestored = () => {
//     if (disposed) return;
//     lost = false;
//     opts.onRestored?.();
//   };
//   document.addEventListener("visibilitychange", onVisibility);
//   canvas.addEventListener("webglcontextlost", onContextLost);
//   canvas.addEventListener("webglcontextrestored", onContextRestored);

//   const dispose = () => {
//     if (disposed) return;
//     disposed = true;
//     killTweens();
//     stopTicker();
//     document.removeEventListener("visibilitychange", onVisibility);
//     canvas.removeEventListener("webglcontextlost", onContextLost);
//     canvas.removeEventListener("webglcontextrestored", onContextRestored);
//     scene.remove(mesh);
//     geometry.dispose();
//     material.dispose();
//     renderer.dispose();
//     renderer.forceContextLoss();
//   };

//   return {
//     get alive() {
//       return !lost && !disposed;
//     },
//     begin,
//     pull,
//     box,
//     commit,
//     cancel,
//     retract,
//     stop,
//     dispose,
//   };
// }

// import gsap from "gsap";
// import { clamp, lerp, smoothstep, resolveColor, springTween, type Box } from "./search-motion";

// /* ════════════════════════════════════════════════════════════════════════════
//    The pull-down drop. One job: draw the liquid silhouette that hangs from the top edge of the screen
//    while the search is pulled down, then lets go of it.

//    · a drop forms at the top edge, follows the finger on a loose spring, and stretches on a thinning neck
//    · at the arm point the neck snaps, the ceiling recoils, and the drop springs up into the slot and
//      widens into the field's pill (that is "release to search")
//    · if the sheet is closed it folds back into the slot and the drop is drawn up into the ceiling
//    · the pill's own text and icon stay DOM; this canvas only draws the surface behind them

//    Rendering: Three.js (lazy, imported on idle on touch devices), one full-screen triangle, one fragment
//    shader (a 2D signed-distance field with smooth-min joins). The canvas is a short band along the top of
//    the screen, device pixel ratio capped at 2, drawn only while a pull, a fold or a retract is running
//    (gsap.ticker, paused when the tab is hidden), no per-frame allocation. It is never the only thing on
//    screen: on reduced motion, no WebGL, a lost context or any failure here the DOM pill is the fallback.
//    ════════════════════════════════════════════════════════════════════════════ */

// export interface LiquidSlot {
//   left: number;
//   top: number;
//   width: number;
//   height: number;
// }

// export interface LiquidOptions {
//   canvas: HTMLCanvasElement;
//   /** elements that carry the theme: their resolved colours are the drop's surface, accent and edge */
//   probes: { surface: Element | null; accent: Element | null; foreground: Element | null };
//   /** every frame: how far the drop is from its slot (px), so the pill's own content rides with it */
//   onPillOffset?: (dy: number) => void;
//   onLost?: () => void;
//   onRestored?: () => void;
// }

// export interface LiquidPull {
//   /** false once the context is lost or the renderer is disposed: use the DOM pill */
//   readonly alive: boolean;
//   /** a pull has started: measure, resolve the theme colours, size the canvas. false = cannot draw */
//   begin(slot: LiquidSlot, viewportWidth: number): boolean;
//   /** every touchmove: how far the pill has been pulled (after resistance), the finger's x, and whether it is armed */
//   pull(offset: number, travel: number, fingerX: number, armed: boolean): void;
//   /** the drop's silhouette right now, in viewport px: the sheet grows out of this box */
//   box(): Box;
//   /** the sheet takes over: the canvas fades out */
//   commit(): void;
//   /** let go without opening: the drop is drawn back up into the ceiling */
//   cancel(): void;
//   /** the sheet has folded back into its slot: the drop shrinks and is drawn up into the ceiling */
//   retract(slot: LiquidSlot, viewportWidth: number): void;
//   /** stop at once */
//   stop(): void;
//   dispose(): void;
// }

// const MAX_DPR = 2;
// /** how far below its slot the drop is pulled before it lets go */
// const STRETCH_PX = 38;
// /** the drop's centre while it is still above the screen */
// const HIDDEN_Y = -26;
// const R_MIN = 7;
// const R_MAX = 21;
// /** room the canvas keeps under the slot: the longest over-pull plus the shadow */
// const BAND_PAD = 28 + 56;
// /** the drop's height follows the finger on a spring: snappy while the finger leads, loose once it lets go */
// const OMEGA_FOLLOW = 32;
// const ZETA_FOLLOW = 0.86;
// const OMEGA_SNAP = 26;
// const ZETA_SNAP = 0.46;

// const VERT = /* glsl */ `
// void main() {
//   gl_Position = vec4(position.xy, 0.0, 1.0);
// }
// `;

// // All distances are CSS px, y down from the top of the viewport. Three prepends the precision and the
// // attribute/varying declarations, and converts gl_FragColor for WebGL2.
// const FRAG = /* glsl */ `
// uniform vec2  uRes;       // canvas size, css px
// uniform float uDpr;
// uniform vec4  uDrop;      // centre x, centre y, half width, half height
// uniform vec4  uNeck;      // ceiling anchor (x, y) and the end of the thread (x, y)
// uniform float uNeckR;     // thread radius
// uniform float uK;         // smooth-min radius: how fat the joins are
// uniform float uShadow;
// uniform float uArm;
// uniform float uDark;
// uniform vec3  uSurface;
// uniform vec3  uEdge;
// uniform vec3  uAccent;

// float sdRoundBox(vec2 p, vec2 b, float r) {
//   vec2 q = abs(p) - b + r;
//   return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
// }

// float sdSegment(vec2 p, vec2 a, vec2 b) {
//   vec2 pa = p - a;
//   vec2 ba = b - a;
//   float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.001), 0.0, 1.0);
//   return length(pa - ba * h);
// }

// float smin(float a, float b, float k) {
//   float h = max(k - abs(a - b), 0.0) / k;
//   return min(a, b) - h * h * k * 0.25;
// }

// // the drop and its thread
// float body(vec2 p) {
//   float drop = sdRoundBox(p - uDrop.xy, uDrop.zw, min(uDrop.z, uDrop.w));
//   float neck = sdSegment(p, uNeck.xy, uNeck.zw) - uNeckR;
//   return smin(drop, neck, uK);
// }

// // ...joined to the top edge of the screen, which is a slab one pixel above the canvas
// float scene(vec2 p) {
//   return smin(body(p), p.y + 1.0, uK);
// }

// void main() {
//   vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
//   float aa = 0.6 / uDpr;
//   float d = scene(p);
//   float cov = 1.0 - smoothstep(-aa, aa, d);

//   // a soft shadow under the drop and its thread (never under the ceiling)
//   float ds = body(p - vec2(0.0, 10.0));
//   float sh = uShadow * (0.30 + 0.12 * uDark) * exp(-max(ds, 0.0) / 15.0);

//   // the surface normal, for a sheen on the upper-left rim
//   vec2 e = vec2(1.0, 0.0);
//   vec2 n = vec2(scene(p + e.xy) - scene(p - e.xy), scene(p + e.yx) - scene(p - e.yx));
//   n = n / max(length(n), 0.0001);
//   float band = smoothstep(-4.0, -0.5, d);
//   float lit = clamp(dot(n, normalize(vec2(-0.55, -0.85))), 0.0, 1.0);
//   float shade = clamp(dot(n, normalize(vec2(0.55, 0.85))), 0.0, 1.0);

//   vec3 col = uSurface;
//   col += uDark * 0.10 * pow(lit, 2.5) * band;
//   col -= (1.0 - uDark) * 0.05 * shade * shade * band;

//   // the 1px edge turns to the accent as the pull arms
//   float edge = smoothstep(-1.5, -0.35, d);
//   col = mix(col, mix(uEdge, uAccent, uArm), edge * (0.65 + 0.35 * uArm));

//   float a = cov + sh * (1.0 - cov);
//   gl_FragColor = vec4(col * cov, a);
// }
// `;

// export async function createLiquidPull(opts: LiquidOptions): Promise<LiquidPull | null> {
//   const { canvas, probes } = opts;

//   let three: typeof import("three");
//   try {
//     three = await import("three");
//   } catch {
//     return null;
//   }
//   const {
//     WebGLRenderer,
//     Scene,
//     OrthographicCamera,
//     BufferGeometry,
//     BufferAttribute,
//     Mesh,
//     ShaderMaterial,
//     NoBlending,
//     Vector2,
//     Vector3,
//     Vector4,
//   } = three;

//   let renderer: InstanceType<typeof WebGLRenderer>;
//   try {
//     renderer = new WebGLRenderer({
//       canvas,
//       alpha: true,
//       antialias: false,
//       depth: false,
//       stencil: false,
//       powerPreference: "low-power",
//       premultipliedAlpha: true,
//     });
//   } catch {
//     return null; // no WebGL: the DOM pill is the fallback
//   }
//   renderer.setClearColor(0x000000, 0);

//   const scene = new Scene();
//   const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
//   const geometry = new BufferGeometry();
//   geometry.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));

//   const uRes = new Vector2(1, 1);
//   const uDrop = new Vector4();
//   const uNeck = new Vector4();
//   const uSurface = new Vector3(0.11, 0.11, 0.12);
//   const uEdge = new Vector3(0.3, 0.3, 0.32);
//   const uAccent = new Vector3(0.4, 0.5, 1);
//   const uniforms = {
//     uRes: { value: uRes },
//     uDpr: { value: 1 },
//     uDrop: { value: uDrop },
//     uNeck: { value: uNeck },
//     uNeckR: { value: 0 },
//     uK: { value: 16 },
//     uShadow: { value: 0 },
//     uArm: { value: 0 },
//     uDark: { value: 1 },
//     uSurface: { value: uSurface },
//     uEdge: { value: uEdge },
//     uAccent: { value: uAccent },
//   };
//   const material = new ShaderMaterial({
//     vertexShader: VERT,
//     fragmentShader: FRAG,
//     uniforms,
//     transparent: false,
//     blending: NoBlending, // the framebuffer takes the premultiplied colour exactly as written
//     depthTest: false,
//     depthWrite: false,
//   });
//   const mesh = new Mesh(geometry, material);
//   mesh.frustumCulled = false;
//   scene.add(mesh);

//   // --- state -----------------------------------------------------------------------------------------
//   const cSurface: [number, number, number] = [0.11, 0.11, 0.12];
//   const cAccent: [number, number, number] = [0.4, 0.5, 1];
//   const cFg: [number, number, number] = [1, 1, 1];

//   /** pT: pull progress asked for (0..1); pf: the same, smoothed; over: px pulled past the arm point;
//    *  x/fx: the thread's anchor and the finger; y/vy: the drop's height and speed;
//    *  pinch/recoil/bloom: 0..1 animations that run when the pull arms (bloom is a spring and may overshoot) */
//   const S = { pT: 0, pf: 0, over: 0, armed: false, fx: 0, x: 0, y: HIDDEN_Y, vy: 0, pinch: 0, recoil: 0, bloom: 0 };

//   let slotCx = 0;
//   let slotCy = 0;
//   let slotHW = 0;
//   let slotHH = 0;
//   let width = 0;
//   let height = 0;
//   let dpr = 1;
//   let lastCx = 0;
//   let lastCy = 0;
//   let lastHW = 0;
//   let lastHH = 0;
//   let bloomTween: gsap.core.Tween | null = null;
//   let retractTl: gsap.core.Timeline | null = null;
//   let running = false;
//   let lost = false;
//   let disposed = false;

//   const killTweens = () => {
//     gsap.killTweensOf(S);
//     gsap.killTweensOf(canvas);
//     bloomTween?.kill();
//     bloomTween = null;
//     retractTl?.kill();
//     retractTl = null;
//   };

//   // --- frame -----------------------------------------------------------------------------------------
//   const draw = () => {
//     const pf = S.pf;
//     const r = lerp(R_MIN, R_MAX, smoothstep(0, 0.7, pf));
//     const free = 1 - S.pinch;
//     // the drop elongates while it is held by the thread, and squashes or stretches with its own speed
//     const stretch = clamp(free * smoothstep(0.12, 0.9, pf) * 0.6 + clamp(S.vy * 0.00035, -0.15, 0.3), -0.1, 0.9);
//     const hh0 = r * (1 + stretch);
//     const hw0 = r * (1 - 0.16 * Math.max(stretch, 0));
//     const b = Math.max(S.bloom, 0);
//     const bc = Math.min(b, 1);
//     const hw = lerp(hw0, slotHW, b);
//     const hh = lerp(hh0, slotHH, bc) * (1 + clamp(S.vy * 0.00006, -0.05, 0.07) * bc);
//     const cx = lerp(S.x, slotCx, smoothstep(0, 1, bc));
//     const cy = S.y;

//     // the thread runs from the ceiling at the finger's x to the top of the drop; the recoil reels it in
//     const ax = S.x;
//     const ay = -10;
//     const rc = S.recoil;
//     uNeck.set(ax, ay, lerp(cx, ax, rc), lerp(cy - hh * 0.25, ay, rc));
//     uniforms.uNeckR.value = (1 - smoothstep(0.3, 1, pf)) * free * 0.62 * r;
//     uniforms.uK.value = lerp(16, 5, S.pinch);
//     uniforms.uShadow.value = smoothstep(0.05, 0.5, pf);
//     uniforms.uArm.value = S.pinch;
//     uDrop.set(cx, cy, Math.max(hw, 1), Math.max(hh, 1));
//     renderer.render(scene, camera);

//     lastCx = cx;
//     lastCy = cy;
//     lastHW = hw;
//     lastHH = hh;
//     opts.onPillOffset?.(cy - slotCy);
//   };

//   const frame = (_time: number, deltaMs: number) => {
//     if (lost || disposed) return;
//     const dt = Math.min(deltaMs, 50) / 1000;

//     // where the drop wants to be: below its slot while it is held by the thread, in the slot once it has let go
//     const ty = S.armed ? slotCy + S.over : lerp(HIDDEN_Y, slotCy + STRETCH_PX, S.pT);
//     const omega = S.armed ? OMEGA_SNAP : OMEGA_FOLLOW;
//     const zeta = S.armed ? ZETA_SNAP : ZETA_FOLLOW;
//     const k = omega * omega;
//     const c = 2 * zeta * omega;
//     let left = dt;
//     while (left > 0) {
//       const h = Math.min(left, 1 / 240);
//       S.vy += (k * (ty - S.y) - c * S.vy) * h;
//       S.y += S.vy * h;
//       left -= h;
//     }
//     S.x += (S.fx - S.x) * (1 - Math.exp(-dt / 0.09));
//     S.pf += (S.pT - S.pf) * (1 - Math.exp(-dt / 0.055));
//     draw();
//   };

//   const startTicker = () => {
//     if (running || disposed) return;
//     running = true;
//     gsap.ticker.add(frame);
//   };
//   const stopTicker = () => {
//     if (!running) return;
//     running = false;
//     gsap.ticker.remove(frame);
//   };
//   const hideNow = () => {
//     canvas.style.visibility = "hidden";
//     canvas.style.opacity = "1";
//     stopTicker();
//   };
//   const fadeOut = (seconds: number) => {
//     gsap.to(canvas, { opacity: 0, duration: seconds, ease: "power2.out", overwrite: true, onComplete: hideNow });
//   };

//   // --- arm and disarm --------------------------------------------------------------------------------
//   const arm = () => {
//     gsap.to(S, { pinch: 1, duration: 0.14, ease: "power2.out", overwrite: "auto" });
//     gsap.to(S, { recoil: 1, duration: 0.3, ease: "power3.out", overwrite: "auto" });
//     bloomTween?.kill();
//     bloomTween = springTween({
//       from: S.bloom,
//       to: 1,
//       duration: 0.5,
//       bounce: 0.3,
//       onUpdate: (v) => {
//         S.bloom = v;
//       },
//     });
//   };
//   const disarm = () => {
//     gsap.to(S, { pinch: 0, duration: 0.22, ease: "power2.out", overwrite: "auto" });
//     gsap.to(S, { recoil: 0, duration: 0.26, ease: "power2.out", overwrite: "auto" });
//     bloomTween?.kill();
//     bloomTween = springTween({
//       from: S.bloom,
//       to: 0,
//       duration: 0.4,
//       bounce: 0.1,
//       onUpdate: (v) => {
//         S.bloom = v;
//       },
//     });
//   };

//   // --- public ----------------------------------------------------------------------------------------
//   const begin = (slot: LiquidSlot, vw: number): boolean => {
//     if (disposed || lost) return false;
//     killTweens();
//     slotCx = slot.left + slot.width / 2;
//     slotCy = slot.top + slot.height / 2;
//     slotHW = slot.width / 2;
//     slotHH = slot.height / 2;

//     const h = Math.ceil(slotCy + slotHH + BAND_PAD);
//     const ratio = Math.min(window.devicePixelRatio || 1, MAX_DPR);
//     if (vw !== width || h !== height || ratio !== dpr) {
//       width = vw;
//       height = h;
//       dpr = ratio;
//       renderer.setPixelRatio(dpr);
//       renderer.setSize(width, height, false);
//       canvas.style.width = `${width}px`;
//       canvas.style.height = `${height}px`;
//       uRes.set(width, height);
//       uniforms.uDpr.value = dpr;
//     }

//     // the theme colours, resolved now (never at load: the theme class has to be on <html> first)
//     resolveColor(probes.surface, "backgroundColor", cSurface);
//     resolveColor(probes.accent, "color", cAccent);
//     resolveColor(probes.foreground, "color", cFg);
//     uSurface.set(cSurface[0], cSurface[1], cSurface[2]);
//     uAccent.set(cAccent[0], cAccent[1], cAccent[2]);
//     uEdge.set(
//       lerp(cSurface[0], cFg[0], 0.16),
//       lerp(cSurface[1], cFg[1], 0.16),
//       lerp(cSurface[2], cFg[2], 0.16),
//     );
//     uniforms.uDark.value = 0.2126 * cSurface[0] + 0.7152 * cSurface[1] + 0.0722 * cSurface[2] < 0.5 ? 1 : 0;

//     S.pT = 0;
//     S.pf = 0;
//     S.over = 0;
//     S.armed = false;
//     S.fx = vw / 2;
//     S.x = vw / 2;
//     S.y = HIDDEN_Y;
//     S.vy = 0;
//     S.pinch = 0;
//     S.recoil = 0;
//     S.bloom = 0;
//     lastCx = slotCx;
//     lastCy = slotCy;
//     lastHW = slotHW;
//     lastHH = slotHH;

//     canvas.style.opacity = "1";
//     canvas.style.visibility = "visible";
//     startTicker();
//     return true;
//   };

//   const pull = (offset: number, travel: number, fingerX: number, armed: boolean) => {
//     S.fx = fingerX;
//     S.pT = armed ? 1 : clamp(offset / travel, 0, 1);
//     S.over = Math.max(0, offset - travel);
//     if (armed !== S.armed) {
//       S.armed = armed;
//       if (armed) arm();
//       else disarm();
//     }
//   };

//   const box = (): Box => ({ left: lastCx - lastHW, top: lastCy - lastHH, width: lastHW * 2, height: lastHH * 2 });

//   const commit = () => {
//     // freeze the shape the sheet is about to grow out of, and let the canvas go
//     gsap.killTweensOf(S);
//     bloomTween?.kill();
//     bloomTween = null;
//     fadeOut(0.2);
//   };

//   const cancel = () => {
//     S.armed = false;
//     bloomTween?.kill();
//     bloomTween = null;
//     gsap.to(S, {
//       pT: 0,
//       pinch: 0,
//       recoil: 0,
//       bloom: 0,
//       duration: 0.45,
//       ease: "power3.out",
//       overwrite: true,
//       onComplete: () => fadeOut(0.12),
//     });
//   };

//   const retract = (slot: LiquidSlot, vw: number) => {
//     if (!begin(slot, vw)) return;
//     // start from the pill sitting in its slot, exactly where the sheet's fold ended
//     const pSlot = (slotCy - HIDDEN_Y) / (slotCy + STRETCH_PX - HIDDEN_Y);
//     S.armed = true;
//     S.over = 0;
//     S.pT = 1;
//     S.pf = 1;
//     S.pinch = 1;
//     S.recoil = 1;
//     S.bloom = 1;
//     S.x = slotCx;
//     S.fx = slotCx;
//     S.y = slotCy;
//     S.vy = 0;
//     draw();
//     // the pill closes up into a drop; then the thread re-forms and draws it up into the ceiling
//     bloomTween = springTween({
//       from: 1,
//       to: 0,
//       duration: 0.42,
//       bounce: 0.12,
//       onUpdate: (v) => {
//         S.bloom = v;
//       },
//     });
//     retractTl = gsap
//       .timeline({ onComplete: () => fadeOut(0.12) })
//       .call(
//         () => {
//           S.armed = false;
//           S.pT = pSlot;
//           S.pf = pSlot;
//         },
//         [],
//         0.12,
//       )
//       .to(S, { pT: 0, pinch: 0, recoil: 0, duration: 0.62, ease: "power3.out" }, 0.12);
//   };

//   const stop = () => {
//     killTweens();
//     hideNow();
//   };

//   // --- housekeeping ----------------------------------------------------------------------------------
//   const onVisibility = () => {
//     if (document.hidden) stop();
//   };
//   const onContextLost = (e: Event) => {
//     e.preventDefault();
//     if (disposed) return;
//     lost = true;
//     stop();
//     opts.onLost?.();
//   };
//   const onContextRestored = () => {
//     if (disposed) return;
//     lost = false;
//     opts.onRestored?.();
//   };
//   document.addEventListener("visibilitychange", onVisibility);
//   canvas.addEventListener("webglcontextlost", onContextLost);
//   canvas.addEventListener("webglcontextrestored", onContextRestored);

//   const dispose = () => {
//     if (disposed) return;
//     disposed = true;
//     killTweens();
//     stopTicker();
//     document.removeEventListener("visibilitychange", onVisibility);
//     canvas.removeEventListener("webglcontextlost", onContextLost);
//     canvas.removeEventListener("webglcontextrestored", onContextRestored);
//     scene.remove(mesh);
//     geometry.dispose();
//     material.dispose();
//     renderer.dispose();
//     renderer.forceContextLoss();
//   };

//   return {
//     get alive() {
//       return !lost && !disposed;
//     },
//     begin,
//     pull,
//     box,
//     commit,
//     cancel,
//     retract,
//     stop,
//     dispose,
//   };
// }

// import gsap from "gsap";
// import { clamp, lerp, smoothstep, resolveColor, springTween, type Box } from "./search-motion";

// /* ════════════════════════════════════════════════════════════════════════════
//    The pull-down drop. One job: draw the liquid silhouette that hangs from the top edge of the screen
//    while the search is pulled down, then lets go of it.

//    · a drop forms at the top edge, follows the finger on a loose spring, and stretches on a thinning neck
//    · at the arm point the neck snaps, the ceiling recoils, and the drop springs up into the slot and
//      widens into the field's pill (that is "release to search")
//    · the pill's own text and icon stay DOM; this canvas only draws the surface behind them

//    Rendering: Three.js (lazy, imported on idle on touch devices), one full-screen triangle, one fragment
//    shader (a 2D signed-distance field with smooth-min joins). The canvas is a short band along the top of
//    the screen, device pixel ratio capped at 2, drawn only while a pull (or its letting go) is running
//    (gsap.ticker, paused when the tab is hidden), no per-frame allocation. It is never the only thing on
//    screen: on reduced motion, no WebGL, a lost context or any failure here the DOM pill is the fallback.
//    ════════════════════════════════════════════════════════════════════════════ */

// export interface LiquidSlot {
//   left: number;
//   top: number;
//   width: number;
//   height: number;
// }

// export interface LiquidOptions {
//   canvas: HTMLCanvasElement;
//   /** elements that carry the theme: their resolved colours are the drop's surface, accent and edge */
//   probes: { surface: Element | null; accent: Element | null; foreground: Element | null };
//   /** every frame: how far the drop is from its slot (px), so the pill's own content rides with it */
//   onPillOffset?: (dy: number) => void;
//   onLost?: () => void;
//   onRestored?: () => void;
// }

// export interface LiquidPull {
//   /** false once the context is lost or the renderer is disposed: use the DOM pill */
//   readonly alive: boolean;
//   /** a pull has started: measure, resolve the theme colours, size the canvas. false = cannot draw */
//   begin(slot: LiquidSlot, viewportWidth: number): boolean;
//   /** every touchmove: how far the pill has been pulled (after resistance), the finger's x, and whether it is armed */
//   pull(offset: number, travel: number, fingerX: number, armed: boolean): void;
//   /** the drop's silhouette right now, in viewport px: the sheet grows out of this box */
//   box(): Box;
//   /** the sheet takes over: the canvas fades out */
//   commit(): void;
//   /** let go without opening: the drop is drawn back up into the ceiling */
//   cancel(): void;
//   /** stop at once */
//   stop(): void;
//   dispose(): void;
// }

// const MAX_DPR = 2;
// /** how far below its slot the drop is pulled before it lets go */
// const STRETCH_PX = 38;
// /** the drop's centre while it is still above the screen */
// const HIDDEN_Y = -26;
// const R_MIN = 7;
// const R_MAX = 21;
// /** room the canvas keeps under the slot: the longest over-pull plus the shadow */
// const BAND_PAD = 28 + 56;
// /** nothing may leave the drop on screen: this long after the finger has let go, the canvas goes whatever else happened */
// const IDLE_HIDE_MS = 1500;
// /** the drop's height follows the finger on a spring: snappy while the finger leads, loose once it lets go */
// const OMEGA_FOLLOW = 32;
// const ZETA_FOLLOW = 0.86;
// const OMEGA_SNAP = 26;
// const ZETA_SNAP = 0.46;

// const VERT = /* glsl */ `
// void main() {
//   gl_Position = vec4(position.xy, 0.0, 1.0);
// }
// `;

// // All distances are CSS px, y down from the top of the viewport. Three prepends the precision and the
// // attribute/varying declarations, and converts gl_FragColor for WebGL2.
// const FRAG = /* glsl */ `
// uniform vec2  uRes;       // canvas size, css px
// uniform float uDpr;
// uniform vec4  uDrop;      // centre x, centre y, half width, half height
// uniform vec4  uNeck;      // ceiling anchor (x, y) and the end of the thread (x, y)
// uniform float uNeckR;     // thread radius
// uniform float uK;         // smooth-min radius: how fat the joins are
// uniform float uShadow;
// uniform float uArm;
// uniform float uDark;
// uniform vec3  uSurface;
// uniform vec3  uEdge;
// uniform vec3  uAccent;

// float sdRoundBox(vec2 p, vec2 b, float r) {
//   vec2 q = abs(p) - b + r;
//   return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
// }

// float sdSegment(vec2 p, vec2 a, vec2 b) {
//   vec2 pa = p - a;
//   vec2 ba = b - a;
//   float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.001), 0.0, 1.0);
//   return length(pa - ba * h);
// }

// float smin(float a, float b, float k) {
//   float h = max(k - abs(a - b), 0.0) / k;
//   return min(a, b) - h * h * k * 0.25;
// }

// // the drop and its thread
// float body(vec2 p) {
//   float drop = sdRoundBox(p - uDrop.xy, uDrop.zw, min(uDrop.z, uDrop.w));
//   float neck = sdSegment(p, uNeck.xy, uNeck.zw) - uNeckR;
//   return smin(drop, neck, uK);
// }

// // ...joined to the top edge of the screen, which is a slab one pixel above the canvas
// float scene(vec2 p) {
//   return smin(body(p), p.y + 1.0, uK);
// }

// void main() {
//   vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
//   float aa = 0.6 / uDpr;
//   float d = scene(p);
//   float cov = 1.0 - smoothstep(-aa, aa, d);

//   // a soft shadow under the drop and its thread (never under the ceiling)
//   float ds = body(p - vec2(0.0, 10.0));
//   float sh = uShadow * (0.30 + 0.12 * uDark) * exp(-max(ds, 0.0) / 15.0);

//   // the surface normal, for a sheen on the upper-left rim
//   vec2 e = vec2(1.0, 0.0);
//   vec2 n = vec2(scene(p + e.xy) - scene(p - e.xy), scene(p + e.yx) - scene(p - e.yx));
//   n = n / max(length(n), 0.0001);
//   float band = smoothstep(-4.0, -0.5, d);
//   float lit = clamp(dot(n, normalize(vec2(-0.55, -0.85))), 0.0, 1.0);
//   float shade = clamp(dot(n, normalize(vec2(0.55, 0.85))), 0.0, 1.0);

//   vec3 col = uSurface;
//   col += uDark * 0.10 * pow(lit, 2.5) * band;
//   col -= (1.0 - uDark) * 0.05 * shade * shade * band;

//   // the 1px edge turns to the accent as the pull arms
//   float edge = smoothstep(-1.5, -0.35, d);
//   col = mix(col, mix(uEdge, uAccent, uArm), edge * (0.65 + 0.35 * uArm));

//   float a = cov + sh * (1.0 - cov);
//   gl_FragColor = vec4(col * cov, a);
// }
// `;

// export async function createLiquidPull(opts: LiquidOptions): Promise<LiquidPull | null> {
//   const { canvas, probes } = opts;

//   let three: typeof import("three");
//   try {
//     three = await import("three");
//   } catch {
//     return null;
//   }
//   const {
//     WebGLRenderer,
//     Scene,
//     OrthographicCamera,
//     BufferGeometry,
//     BufferAttribute,
//     Mesh,
//     ShaderMaterial,
//     NoBlending,
//     Vector2,
//     Vector3,
//     Vector4,
//   } = three;

//   let renderer: InstanceType<typeof WebGLRenderer>;
//   try {
//     renderer = new WebGLRenderer({
//       canvas,
//       alpha: true,
//       antialias: false,
//       depth: false,
//       stencil: false,
//       powerPreference: "low-power",
//       premultipliedAlpha: true,
//     });
//   } catch {
//     return null; // no WebGL: the DOM pill is the fallback
//   }
//   renderer.setClearColor(0x000000, 0);

//   const scene = new Scene();
//   const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
//   const geometry = new BufferGeometry();
//   geometry.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));

//   const uRes = new Vector2(1, 1);
//   const uDrop = new Vector4();
//   const uNeck = new Vector4();
//   const uSurface = new Vector3(0.11, 0.11, 0.12);
//   const uEdge = new Vector3(0.3, 0.3, 0.32);
//   const uAccent = new Vector3(0.4, 0.5, 1);
//   const uniforms = {
//     uRes: { value: uRes },
//     uDpr: { value: 1 },
//     uDrop: { value: uDrop },
//     uNeck: { value: uNeck },
//     uNeckR: { value: 0 },
//     uK: { value: 16 },
//     uShadow: { value: 0 },
//     uArm: { value: 0 },
//     uDark: { value: 1 },
//     uSurface: { value: uSurface },
//     uEdge: { value: uEdge },
//     uAccent: { value: uAccent },
//   };
//   const material = new ShaderMaterial({
//     vertexShader: VERT,
//     fragmentShader: FRAG,
//     uniforms,
//     transparent: false,
//     blending: NoBlending, // the framebuffer takes the premultiplied colour exactly as written
//     depthTest: false,
//     depthWrite: false,
//   });
//   const mesh = new Mesh(geometry, material);
//   mesh.frustumCulled = false;
//   scene.add(mesh);

//   // --- state -----------------------------------------------------------------------------------------
//   const cSurface: [number, number, number] = [0.11, 0.11, 0.12];
//   const cAccent: [number, number, number] = [0.4, 0.5, 1];
//   const cFg: [number, number, number] = [1, 1, 1];

//   /** pT: pull progress asked for (0..1); pf: the same, smoothed; over: px pulled past the arm point;
//    *  x/fx: the thread's anchor and the finger; y/vy: the drop's height and speed;
//    *  pinch/recoil/bloom: 0..1 animations that run when the pull arms (bloom is a spring and may overshoot) */
//   const S = { pT: 0, pf: 0, over: 0, armed: false, fx: 0, x: 0, y: HIDDEN_Y, vy: 0, pinch: 0, recoil: 0, bloom: 0 };

//   let slotCx = 0;
//   let slotCy = 0;
//   let slotHW = 0;
//   let slotHH = 0;
//   let width = 0;
//   let height = 0;
//   let dpr = 1;
//   let lastCx = 0;
//   let lastCy = 0;
//   let lastHW = 0;
//   let lastHH = 0;
//   let bloomTween: gsap.core.Tween | null = null;
//   let running = false;
//   /** a finger is down (the pull has not been let go yet) */
//   let holding = false;
//   let idleSince = 0;
//   let lost = false;
//   let disposed = false;

//   const killTweens = () => {
//     gsap.killTweensOf(S);
//     gsap.killTweensOf(canvas);
//     bloomTween?.kill();
//     bloomTween = null;
//   };

//   // --- frame -----------------------------------------------------------------------------------------
//   const draw = () => {
//     const pf = S.pf;
//     const r = lerp(R_MIN, R_MAX, smoothstep(0, 0.7, pf));
//     const free = 1 - S.pinch;
//     // the drop elongates while it is held by the thread, and squashes or stretches with its own speed
//     const stretch = clamp(free * smoothstep(0.12, 0.9, pf) * 0.6 + clamp(S.vy * 0.00035, -0.15, 0.3), -0.1, 0.9);
//     const hh0 = r * (1 + stretch);
//     const hw0 = r * (1 - 0.16 * Math.max(stretch, 0));
//     const b = Math.max(S.bloom, 0);
//     const bc = Math.min(b, 1);
//     const hw = lerp(hw0, slotHW, b);
//     const hh = lerp(hh0, slotHH, bc) * (1 + clamp(S.vy * 0.00006, -0.05, 0.07) * bc);
//     const cx = lerp(S.x, slotCx, smoothstep(0, 1, bc));
//     const cy = S.y;

//     // the thread runs from the ceiling at the finger's x to the top of the drop; the recoil reels it in
//     const ax = S.x;
//     const ay = -10;
//     const rc = S.recoil;
//     uNeck.set(ax, ay, lerp(cx, ax, rc), lerp(cy - hh * 0.25, ay, rc));
//     uniforms.uNeckR.value = (1 - smoothstep(0.3, 1, pf)) * free * 0.62 * r;
//     uniforms.uK.value = lerp(16, 5, S.pinch);
//     uniforms.uShadow.value = smoothstep(0.05, 0.5, pf);
//     uniforms.uArm.value = S.pinch;
//     uDrop.set(cx, cy, Math.max(hw, 1), Math.max(hh, 1));
//     renderer.render(scene, camera);

//     lastCx = cx;
//     lastCy = cy;
//     lastHW = hw;
//     lastHH = hh;
//     opts.onPillOffset?.(cy - slotCy);
//   };

//   const frame = (_time: number, deltaMs: number) => {
//     if (lost || disposed) return;
//     // the safety net: if a letting-go animation ever dies, the canvas still goes
//     if (!holding && performance.now() - idleSince > IDLE_HIDE_MS) {
//       stop();
//       return;
//     }
//     const dt = Math.min(deltaMs, 50) / 1000;

//     // where the drop wants to be: below its slot while it is held by the thread, in the slot once it has let go
//     const ty = S.armed ? slotCy + S.over : lerp(HIDDEN_Y, slotCy + STRETCH_PX, S.pT);
//     const omega = S.armed ? OMEGA_SNAP : OMEGA_FOLLOW;
//     const zeta = S.armed ? ZETA_SNAP : ZETA_FOLLOW;
//     const k = omega * omega;
//     const c = 2 * zeta * omega;
//     let left = dt;
//     while (left > 0) {
//       const h = Math.min(left, 1 / 240);
//       S.vy += (k * (ty - S.y) - c * S.vy) * h;
//       S.y += S.vy * h;
//       left -= h;
//     }
//     S.x += (S.fx - S.x) * (1 - Math.exp(-dt / 0.09));
//     S.pf += (S.pT - S.pf) * (1 - Math.exp(-dt / 0.055));
//     draw();
//   };

//   const startTicker = () => {
//     if (running || disposed) return;
//     running = true;
//     gsap.ticker.add(frame);
//   };
//   const stopTicker = () => {
//     if (!running) return;
//     running = false;
//     gsap.ticker.remove(frame);
//   };
//   const hideNow = () => {
//     canvas.style.visibility = "hidden";
//     canvas.style.opacity = "1";
//     stopTicker();
//   };
//   const fadeOut = (seconds: number) => {
//     gsap.to(canvas, { opacity: 0, duration: seconds, ease: "power2.out", overwrite: true, onComplete: hideNow });
//   };

//   // --- arm and disarm --------------------------------------------------------------------------------
//   const arm = () => {
//     gsap.to(S, { pinch: 1, duration: 0.14, ease: "power2.out", overwrite: "auto" });
//     gsap.to(S, { recoil: 1, duration: 0.3, ease: "power3.out", overwrite: "auto" });
//     bloomTween?.kill();
//     bloomTween = springTween({
//       from: S.bloom,
//       to: 1,
//       duration: 0.5,
//       bounce: 0.3,
//       onUpdate: (v) => {
//         S.bloom = v;
//       },
//     });
//   };
//   const disarm = () => {
//     gsap.to(S, { pinch: 0, duration: 0.22, ease: "power2.out", overwrite: "auto" });
//     gsap.to(S, { recoil: 0, duration: 0.26, ease: "power2.out", overwrite: "auto" });
//     bloomTween?.kill();
//     bloomTween = springTween({
//       from: S.bloom,
//       to: 0,
//       duration: 0.4,
//       bounce: 0.1,
//       onUpdate: (v) => {
//         S.bloom = v;
//       },
//     });
//   };

//   // --- public ----------------------------------------------------------------------------------------
//   const begin = (slot: LiquidSlot, vw: number): boolean => {
//     if (disposed || lost) return false;
//     killTweens();
//     slotCx = slot.left + slot.width / 2;
//     slotCy = slot.top + slot.height / 2;
//     slotHW = slot.width / 2;
//     slotHH = slot.height / 2;

//     const h = Math.ceil(slotCy + slotHH + BAND_PAD);
//     const ratio = Math.min(window.devicePixelRatio || 1, MAX_DPR);
//     if (vw !== width || h !== height || ratio !== dpr) {
//       width = vw;
//       height = h;
//       dpr = ratio;
//       renderer.setPixelRatio(dpr);
//       renderer.setSize(width, height, false);
//       canvas.style.width = `${width}px`;
//       canvas.style.height = `${height}px`;
//       uRes.set(width, height);
//       uniforms.uDpr.value = dpr;
//     }

//     // the theme colours, resolved now (never at load: the theme class has to be on <html> first)
//     resolveColor(probes.surface, "backgroundColor", cSurface);
//     resolveColor(probes.accent, "color", cAccent);
//     resolveColor(probes.foreground, "color", cFg);
//     uSurface.set(cSurface[0], cSurface[1], cSurface[2]);
//     uAccent.set(cAccent[0], cAccent[1], cAccent[2]);
//     uEdge.set(
//       lerp(cSurface[0], cFg[0], 0.16),
//       lerp(cSurface[1], cFg[1], 0.16),
//       lerp(cSurface[2], cFg[2], 0.16),
//     );
//     uniforms.uDark.value = 0.2126 * cSurface[0] + 0.7152 * cSurface[1] + 0.0722 * cSurface[2] < 0.5 ? 1 : 0;

//     S.pT = 0;
//     S.pf = 0;
//     S.over = 0;
//     S.armed = false;
//     S.fx = vw / 2;
//     S.x = vw / 2;
//     S.y = HIDDEN_Y;
//     S.vy = 0;
//     S.pinch = 0;
//     S.recoil = 0;
//     S.bloom = 0;
//     lastCx = slotCx;
//     lastCy = slotCy;
//     lastHW = slotHW;
//     lastHH = slotHH;

//     holding = true;
//     canvas.style.opacity = "1";
//     canvas.style.visibility = "visible";
//     startTicker();
//     return true;
//   };

//   const pull = (offset: number, travel: number, fingerX: number, armed: boolean) => {
//     S.fx = fingerX;
//     S.pT = armed ? 1 : clamp(offset / travel, 0, 1);
//     S.over = Math.max(0, offset - travel);
//     if (armed !== S.armed) {
//       S.armed = armed;
//       if (armed) arm();
//       else disarm();
//     }
//   };

//   const box = (): Box => ({ left: lastCx - lastHW, top: lastCy - lastHH, width: lastHW * 2, height: lastHH * 2 });

//   const commit = () => {
//     // freeze the shape the sheet is about to grow out of, and let the canvas go
//     holding = false;
//     idleSince = performance.now();
//     gsap.killTweensOf(S);
//     bloomTween?.kill();
//     bloomTween = null;
//     fadeOut(0.2);
//   };

//   const cancel = () => {
//     holding = false;
//     idleSince = performance.now();
//     S.armed = false;
//     bloomTween?.kill();
//     bloomTween = null;
//     gsap.to(S, {
//       pT: 0,
//       pinch: 0,
//       recoil: 0,
//       bloom: 0,
//       duration: 0.45,
//       ease: "power3.out",
//       overwrite: true,
//       onComplete: () => fadeOut(0.12),
//     });
//   };

//   const stop = () => {
//     holding = false;
//     killTweens();
//     hideNow();
//   };

//   // --- housekeeping ----------------------------------------------------------------------------------
//   const onVisibility = () => {
//     if (document.hidden) stop();
//   };
//   const onContextLost = (e: Event) => {
//     e.preventDefault();
//     if (disposed) return;
//     lost = true;
//     stop();
//     opts.onLost?.();
//   };
//   const onContextRestored = () => {
//     if (disposed) return;
//     lost = false;
//     opts.onRestored?.();
//   };
//   document.addEventListener("visibilitychange", onVisibility);
//   canvas.addEventListener("webglcontextlost", onContextLost);
//   canvas.addEventListener("webglcontextrestored", onContextRestored);

//   const dispose = () => {
//     if (disposed) return;
//     disposed = true;
//     killTweens();
//     stopTicker();
//     document.removeEventListener("visibilitychange", onVisibility);
//     canvas.removeEventListener("webglcontextlost", onContextLost);
//     canvas.removeEventListener("webglcontextrestored", onContextRestored);
//     scene.remove(mesh);
//     geometry.dispose();
//     material.dispose();
//     renderer.dispose();
//     renderer.forceContextLoss();
//   };

//   return {
//     get alive() {
//       return !lost && !disposed;
//     },
//     begin,
//     pull,
//     box,
//     commit,
//     cancel,
//     stop,
//     dispose,
//   };
// }

import gsap from "gsap";
import { clamp, lerp, smoothstep, resolveColor, springTween, type Box } from "./search-motion";

/* ════════════════════════════════════════════════════════════════════════════
   The pull-down drop. One job: draw the liquid silhouette that hangs from the top edge of the screen
   while the search is pulled down, then lets go of it.

   · a drop forms at the top edge, follows the finger on a loose spring, and stretches on a thinning neck
   · at the arm point the neck snaps, the ceiling recoils, and the drop springs up into the slot and
     widens into the field's pill (that is "release to search")
   · the pill's own text and icon stay DOM; this canvas only draws the surface behind them

   Rendering: Three.js (lazy, imported on idle on touch devices), one full-screen triangle, one fragment
   shader (a 2D signed-distance field with smooth-min joins). The canvas is a short band along the top of
   the screen, device pixel ratio capped at 2, drawn only while a pull (or its letting go) is running
   (gsap.ticker, paused when the tab is hidden), no per-frame allocation. It is never the only thing on
   screen: on reduced motion, no WebGL, a lost context or any failure here the DOM pill is the fallback.
   ════════════════════════════════════════════════════════════════════════════ */

export interface LiquidSlot {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface LiquidOptions {
  canvas: HTMLCanvasElement;
  /** elements that carry the theme: their resolved colours are the drop's surface, accent and edge */
  probes: { surface: Element | null; accent: Element | null; foreground: Element | null };
  /** every frame: how far the drop is from its slot (px), so the pill's own content rides with it */
  onPillOffset?: (dy: number) => void;
  onLost?: () => void;
  onRestored?: () => void;
}

export interface LiquidPull {
  /** false once the context is lost or the renderer is disposed: use the DOM pill */
  readonly alive: boolean;
  /** a pull has started: measure, resolve the theme colours, size the canvas. false = cannot draw */
  begin(slot: LiquidSlot, viewportWidth: number): boolean;
  /** every touchmove: how far the pill has been pulled (after resistance), the finger's x, and whether it is armed */
  pull(offset: number, travel: number, fingerX: number, armed: boolean): void;
  /** the drop's silhouette right now, in viewport px: the sheet grows out of this box */
  box(): Box;
  /** the sheet takes over: the canvas fades out */
  commit(): void;
  /** let go without opening: the drop is drawn back up into the ceiling */
  cancel(): void;
  /** stop at once */
  stop(): void;
  dispose(): void;
}

const MAX_DPR = 2;
/** how far below its slot the drop is pulled before it lets go */
const STRETCH_PX = 38;
/** the drop's centre while it is still above the screen */
const HIDDEN_Y = -26;
const R_MIN = 7;
const R_MAX = 21;
/** room the canvas keeps under the slot: the longest over-pull plus the shadow */
const BAND_PAD = 28 + 56;
/** nothing may leave the drop on screen: this long after the finger has let go, the canvas goes whatever else happened */
const IDLE_HIDE_MS = 1500;
/** the drop's height follows the finger on a spring: snappy while the finger leads, loose once it lets go */
const OMEGA_FOLLOW = 32;
const ZETA_FOLLOW = 0.86;
const OMEGA_SNAP = 26;
const ZETA_SNAP = 0.46;

const VERT = /* glsl */ `
void main() {
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

// All distances are CSS px, y down from the top of the viewport. Three prepends the precision and the
// attribute/varying declarations, and converts gl_FragColor for WebGL2.
const FRAG = /* glsl */ `
uniform vec2  uRes;       // canvas size, css px
uniform float uDpr;
uniform vec4  uDrop;      // centre x, centre y, half width, half height
uniform vec4  uNeck;      // ceiling anchor (x, y) and the end of the thread (x, y)
uniform float uNeckR;     // thread radius
uniform float uK;         // smooth-min radius: how fat the joins are
uniform float uShadow;
uniform float uArm;
uniform float uDark;
uniform vec3  uSurface;
uniform vec3  uEdge;
uniform vec3  uAccent;

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float sdSegment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.001), 0.0, 1.0);
  return length(pa - ba * h);
}

float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}

// the drop and its thread
float body(vec2 p) {
  float drop = sdRoundBox(p - uDrop.xy, uDrop.zw, min(uDrop.z, uDrop.w));
  float neck = sdSegment(p, uNeck.xy, uNeck.zw) - uNeckR;
  return smin(drop, neck, uK);
}

// ...joined to the top edge of the screen, which is a slab one pixel above the canvas
float scene(vec2 p) {
  return smin(body(p), p.y + 1.0, uK);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  float aa = 0.6 / uDpr;
  float d = scene(p);
  float cov = 1.0 - smoothstep(-aa, aa, d);

  // a soft shadow under the drop and its thread (never under the ceiling)
  float ds = body(p - vec2(0.0, 10.0));
  float sh = uShadow * (0.30 + 0.12 * uDark) * exp(-max(ds, 0.0) / 15.0);

  // the surface normal, for a sheen on the upper-left rim
  vec2 e = vec2(1.0, 0.0);
  vec2 n = vec2(scene(p + e.xy) - scene(p - e.xy), scene(p + e.yx) - scene(p - e.yx));
  n = n / max(length(n), 0.0001);
  float band = smoothstep(-4.0, -0.5, d);
  float lit = clamp(dot(n, normalize(vec2(-0.55, -0.85))), 0.0, 1.0);
  float shade = clamp(dot(n, normalize(vec2(0.55, 0.85))), 0.0, 1.0);

  vec3 col = uSurface;
  col += uDark * 0.10 * pow(lit, 2.5) * band;
  col -= (1.0 - uDark) * 0.05 * shade * shade * band;

  // the 1px edge turns to the accent as the pull arms
  float edge = smoothstep(-1.5, -0.35, d);
  col = mix(col, mix(uEdge, uAccent, uArm), edge * (0.65 + 0.35 * uArm));

  float a = cov + sh * (1.0 - cov);
  gl_FragColor = vec4(col * cov, a);
}
`;

export async function createLiquidPull(opts: LiquidOptions): Promise<LiquidPull | null> {
  const { canvas, probes } = opts;

  let three: typeof import("three");
  try {
    three = await import("three");
  } catch {
    return null;
  }
  const {
    WebGLRenderer,
    Scene,
    OrthographicCamera,
    BufferGeometry,
    BufferAttribute,
    Mesh,
    ShaderMaterial,
    NoBlending,
    Vector2,
    Vector3,
    Vector4,
  } = three;

  let renderer: InstanceType<typeof WebGLRenderer>;
  try {
    renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
      premultipliedAlpha: true,
    });
  } catch {
    return null; // no WebGL: the DOM pill is the fallback
  }
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));

  const uRes = new Vector2(1, 1);
  const uDrop = new Vector4();
  const uNeck = new Vector4();
  const uSurface = new Vector3(0.11, 0.11, 0.12);
  const uEdge = new Vector3(0.3, 0.3, 0.32);
  const uAccent = new Vector3(0.4, 0.5, 1);
  const uniforms = {
    uRes: { value: uRes },
    uDpr: { value: 1 },
    uDrop: { value: uDrop },
    uNeck: { value: uNeck },
    uNeckR: { value: 0 },
    uK: { value: 16 },
    uShadow: { value: 0 },
    uArm: { value: 0 },
    uDark: { value: 1 },
    uSurface: { value: uSurface },
    uEdge: { value: uEdge },
    uAccent: { value: uAccent },
  };
  const material = new ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms,
    transparent: false,
    blending: NoBlending, // the framebuffer takes the premultiplied colour exactly as written
    depthTest: false,
    depthWrite: false,
  });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  scene.add(mesh);

  // --- state -----------------------------------------------------------------------------------------
  const cSurface: [number, number, number] = [0.11, 0.11, 0.12];
  const cAccent: [number, number, number] = [0.4, 0.5, 1];
  const cFg: [number, number, number] = [1, 1, 1];

  /** pT: pull progress asked for (0..1); pf: the same, smoothed; over: px pulled past the arm point;
   *  x/fx: the thread's anchor and the finger; y/vy: the drop's height and speed;
   *  pinch/recoil/bloom: 0..1 animations that run when the pull arms (bloom is a spring and may overshoot) */
  const S = { pT: 0, pf: 0, over: 0, armed: false, fx: 0, x: 0, y: HIDDEN_Y, vy: 0, pinch: 0, recoil: 0, bloom: 0 };

  let slotCx = 0;
  let slotCy = 0;
  let slotHW = 0;
  let slotHH = 0;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let lastCx = 0;
  let lastCy = 0;
  let lastHW = 0;
  let lastHH = 0;
  let bloomTween: gsap.core.Tween | null = null;
  let running = false;
  /** a finger is down (the pull has not been let go yet) */
  let holding = false;
  let idleSince = 0;
  let lost = false;
  let disposed = false;

  const killTweens = () => {
    gsap.killTweensOf(S);
    gsap.killTweensOf(canvas);
    bloomTween?.kill();
    bloomTween = null;
  };

  // --- frame -----------------------------------------------------------------------------------------
  const draw = () => {
    const pf = S.pf;
    const r = lerp(R_MIN, R_MAX, smoothstep(0, 0.7, pf));
    const free = 1 - S.pinch;
    // the drop elongates while it is held by the thread, and squashes or stretches with its own speed
    const stretch = clamp(free * smoothstep(0.12, 0.9, pf) * 0.6 + clamp(S.vy * 0.00035, -0.15, 0.3), -0.1, 0.9);
    const hh0 = r * (1 + stretch);
    const hw0 = r * (1 - 0.16 * Math.max(stretch, 0));
    const b = Math.max(S.bloom, 0);
    const bc = Math.min(b, 1);
    const hw = lerp(hw0, slotHW, b);
    const hh = lerp(hh0, slotHH, bc) * (1 + clamp(S.vy * 0.00006, -0.05, 0.07) * bc);
    const cx = lerp(S.x, slotCx, smoothstep(0, 1, bc));
    const cy = S.y;

    // the thread runs from the ceiling at the finger's x to the top of the drop; the recoil reels it in
    const ax = S.x;
    const ay = -10;
    const rc = S.recoil;
    uNeck.set(ax, ay, lerp(cx, ax, rc), lerp(cy - hh * 0.25, ay, rc));
    uniforms.uNeckR.value = (1 - smoothstep(0.3, 1, pf)) * free * 0.62 * r;
    uniforms.uK.value = lerp(16, 5, S.pinch);
    uniforms.uShadow.value = smoothstep(0.05, 0.5, pf);
    uniforms.uArm.value = S.pinch;
    uDrop.set(cx, cy, Math.max(hw, 1), Math.max(hh, 1));
    renderer.render(scene, camera);

    lastCx = cx;
    lastCy = cy;
    lastHW = hw;
    lastHH = hh;
    opts.onPillOffset?.(cy - slotCy);
  };

  const frame = (_time: number, deltaMs: number) => {
    if (lost || disposed) return;
    // the safety net: if a letting-go animation ever dies, the canvas still goes
    if (!holding && performance.now() - idleSince > IDLE_HIDE_MS) {
      stop();
      return;
    }
    const dt = Math.min(deltaMs, 50) / 1000;

    // where the drop wants to be: below its slot while it is held by the thread, in the slot once it has let go
    const ty = S.armed ? slotCy + S.over : lerp(HIDDEN_Y, slotCy + STRETCH_PX, S.pT);
    const omega = S.armed ? OMEGA_SNAP : OMEGA_FOLLOW;
    const zeta = S.armed ? ZETA_SNAP : ZETA_FOLLOW;
    const k = omega * omega;
    const c = 2 * zeta * omega;
    let left = dt;
    while (left > 0) {
      const h = Math.min(left, 1 / 240);
      S.vy += (k * (ty - S.y) - c * S.vy) * h;
      S.y += S.vy * h;
      left -= h;
    }
    S.x += (S.fx - S.x) * (1 - Math.exp(-dt / 0.09));
    S.pf += (S.pT - S.pf) * (1 - Math.exp(-dt / 0.055));
    draw();
  };

  const startTicker = () => {
    if (running || disposed) return;
    running = true;
    gsap.ticker.add(frame);
  };
  const stopTicker = () => {
    if (!running) return;
    running = false;
    gsap.ticker.remove(frame);
  };
  const hideNow = () => {
    canvas.style.visibility = "hidden";
    canvas.style.opacity = "1";
    stopTicker();
  };
  const fadeOut = (seconds: number) => {
    gsap.to(canvas, { opacity: 0, duration: seconds, ease: "power2.out", overwrite: true, onComplete: hideNow });
  };

  // --- arm and disarm --------------------------------------------------------------------------------
  const arm = () => {
    gsap.to(S, { pinch: 1, duration: 0.14, ease: "power2.out", overwrite: "auto" });
    gsap.to(S, { recoil: 1, duration: 0.3, ease: "power3.out", overwrite: "auto" });
    bloomTween?.kill();
    bloomTween = springTween({
      from: S.bloom,
      to: 1,
      duration: 0.5,
      bounce: 0.3,
      onUpdate: (v) => {
        S.bloom = v;
      },
    });
  };
  const disarm = () => {
    gsap.to(S, { pinch: 0, duration: 0.22, ease: "power2.out", overwrite: "auto" });
    gsap.to(S, { recoil: 0, duration: 0.26, ease: "power2.out", overwrite: "auto" });
    bloomTween?.kill();
    bloomTween = springTween({
      from: S.bloom,
      to: 0,
      duration: 0.4,
      bounce: 0.1,
      onUpdate: (v) => {
        S.bloom = v;
      },
    });
  };

  // --- public ----------------------------------------------------------------------------------------
  const begin = (slot: LiquidSlot, vw: number): boolean => {
    if (disposed || lost) return false;
    killTweens();
    slotCx = slot.left + slot.width / 2;
    slotCy = slot.top + slot.height / 2;
    slotHW = slot.width / 2;
    slotHH = slot.height / 2;

    const h = Math.ceil(slotCy + slotHH + BAND_PAD);
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    if (vw !== width || h !== height || ratio !== dpr) {
      width = vw;
      height = h;
      dpr = ratio;
      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      uRes.set(width, height);
      uniforms.uDpr.value = dpr;
    }

    // the theme colours, resolved now (never at load: the theme class has to be on <html> first)
    resolveColor(probes.surface, "backgroundColor", cSurface);
    resolveColor(probes.accent, "color", cAccent);
    resolveColor(probes.foreground, "color", cFg);
    uSurface.set(cSurface[0], cSurface[1], cSurface[2]);
    uAccent.set(cAccent[0], cAccent[1], cAccent[2]);
    uEdge.set(
      lerp(cSurface[0], cFg[0], 0.16),
      lerp(cSurface[1], cFg[1], 0.16),
      lerp(cSurface[2], cFg[2], 0.16),
    );
    uniforms.uDark.value = 0.2126 * cSurface[0] + 0.7152 * cSurface[1] + 0.0722 * cSurface[2] < 0.5 ? 1 : 0;

    S.pT = 0;
    S.pf = 0;
    S.over = 0;
    S.armed = false;
    S.fx = vw / 2;
    S.x = vw / 2;
    S.y = HIDDEN_Y;
    S.vy = 0;
    S.pinch = 0;
    S.recoil = 0;
    S.bloom = 0;
    lastCx = slotCx;
    lastCy = slotCy;
    lastHW = slotHW;
    lastHH = slotHH;

    holding = true;
    canvas.style.opacity = "1";
    canvas.style.visibility = "visible";
    startTicker();
    return true;
  };

  const pull = (offset: number, travel: number, fingerX: number, armed: boolean) => {
    S.fx = fingerX;
    S.pT = armed ? 1 : clamp(offset / travel, 0, 1);
    S.over = Math.max(0, offset - travel);
    if (armed !== S.armed) {
      S.armed = armed;
      if (armed) arm();
      else disarm();
    }
  };

  const box = (): Box => ({ left: lastCx - lastHW, top: lastCy - lastHH, width: lastHW * 2, height: lastHH * 2 });

  const commit = () => {
    // freeze the shape the sheet is about to grow out of, and let the canvas go
    holding = false;
    idleSince = performance.now();
    gsap.killTweensOf(S);
    bloomTween?.kill();
    bloomTween = null;
    fadeOut(0.2);
  };

  const cancel = () => {
    holding = false;
    idleSince = performance.now();
    S.armed = false;
    bloomTween?.kill();
    bloomTween = null;
    gsap.to(S, {
      pT: 0,
      pinch: 0,
      recoil: 0,
      bloom: 0,
      duration: 0.45,
      ease: "power3.out",
      overwrite: true,
      onComplete: () => fadeOut(0.12),
    });
  };

  const stop = () => {
    holding = false;
    killTweens();
    hideNow();
  };

  // --- housekeeping ----------------------------------------------------------------------------------
  const onVisibility = () => {
    if (document.hidden) stop();
  };
  const onContextLost = (e: Event) => {
    e.preventDefault();
    if (disposed) return;
    lost = true;
    stop();
    opts.onLost?.();
  };
  const onContextRestored = () => {
    if (disposed) return;
    lost = false;
    opts.onRestored?.();
  };
  document.addEventListener("visibilitychange", onVisibility);
  canvas.addEventListener("webglcontextlost", onContextLost);
  canvas.addEventListener("webglcontextrestored", onContextRestored);

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    killTweens();
    stopTicker();
    document.removeEventListener("visibilitychange", onVisibility);
    canvas.removeEventListener("webglcontextlost", onContextLost);
    canvas.removeEventListener("webglcontextrestored", onContextRestored);
    scene.remove(mesh);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  };

  return {
    get alive() {
      return !lost && !disposed;
    },
    begin,
    pull,
    box,
    commit,
    cancel,
    stop,
    dispose,
  };
}