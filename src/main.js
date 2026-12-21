import "@fontsource-variable/space-grotesk/wght.css";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "lenis/dist/lenis.css";
import "./styles.css";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

import watchUrl from "./assets/watch.webp";
import mvBaseUrl from "./assets/mv-base.webp";
import mvFrontUrl from "./assets/mv-front.webp";
import mvGear0Url from "./assets/mv-gear-0.webp";
import mvGear1Url from "./assets/mv-gear-1.webp";
import mvGear2Url from "./assets/mv-gear-2.webp";
import mvGear3Url from "./assets/mv-gear-3.webp";
import mvGear4Url from "./assets/mv-gear-4.webp";
import mvGear5Url from "./assets/mv-gear-5.webp";
import mvGear6Url from "./assets/mv-gear-6.webp";
import mvBalanceUrl from "./assets/mv-balance.webp";

gsap.registerPlugin(ScrollTrigger);

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const range = (p, a, b) => clamp((p - a) / (b - a));
const smooth = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
const lerpScale = (a, b, t) => a * Math.pow(b / a, t);
const DEG = Math.PI / 180;

/* ------------------------------------------------------------------ */
/* Smooth scrolling                                                    */
/* ------------------------------------------------------------------ */

let lenis = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.95 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

function scrollToTarget(el) {
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.4 });
  else el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
}

document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const id = a.getAttribute("href");
    if (!id || id === "#") return;
    const el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    scrollToTarget(el);
    history.replaceState(null, "", id);
  });
});

/* ------------------------------------------------------------------ */
/* Header and progress bar                                             */
/* ------------------------------------------------------------------ */

const header = document.querySelector("[data-header]");
const progress = document.querySelector(".progress span");
let lastY = window.scrollY;

function onScroll() {
  const y = window.scrollY;
  header.classList.toggle("is-scrolled", y > 24);
  const goingDown = y > lastY + 2;
  const goingUp = y < lastY - 2;
  if (goingDown && y > window.innerHeight * 0.8) header.classList.add("is-hidden");
  if (goingUp || y <= window.innerHeight * 0.8) header.classList.remove("is-hidden");
  if (goingDown || goingUp) lastY = y;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = "scaleX(" + (max > 0 ? clamp(y / max) : 0) + ")";
}
window.addEventListener("scroll", onScroll, { passive: true });
header.addEventListener("focusin", () => header.classList.remove("is-hidden"));
onScroll();

/* ------------------------------------------------------------------ */
/* Hero intro                                                          */
/* ------------------------------------------------------------------ */

const heroWatch = document.querySelector("[data-hero-watch]");

if (!reduce) {
  const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
  intro
    .from("[data-hero-line]", { yPercent: 110, duration: 1.4, stagger: 0.12 }, 0.1)
    .from("[data-hero-in]", { y: 24, opacity: 0, duration: 1.2, stagger: 0.08 }, 0.35)
    .from(heroWatch, { scale: 1.08, opacity: 0, duration: 1.8 }, 0.2)
    .from(".site-header", { opacity: 0, duration: 1 }, 0.5);

  gsap.to(heroWatch, {
    yPercent: 8,
    scale: 1.04,
    ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  });
  gsap.to(".hero-copy", {
    yPercent: -14,
    opacity: 0.2,
    ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  });
}

/* ------------------------------------------------------------------ */
/* Movement: macro zoom, live gear train, oscillating balance wheel    */
/* ------------------------------------------------------------------ */

const movement = document.querySelector(".movement");
const stage = document.querySelector(".movement-stage");
const canvas = document.querySelector("[data-canvas]");
const steps = [...document.querySelectorAll("[data-step]")];
const caption = document.querySelector("[data-caption]");
const stageProgress = document.querySelector("[data-stage-progress]");
const beatBars = [...document.querySelectorAll("[data-beat] i")];
const callouts = {};
document.querySelectorAll("[data-callout]").forEach((el) => (callouts[el.dataset.callout] = el));
const movementHead = document.querySelector(".movement-head");

// Source geometry (pixels in each image).
const WATCH = { w: 1280, h: 720, cx: 648, cy: 372, apX: 540, apY: 319, apR: 46.5 };
const MV = { size: 674, cx: 336.5, cy: 336.5, r: 330.0, balX: 334, balY: 498, balR: 102 };

// Callout anchors in 674x674 movement-image pixels, with label placement side.
const CALLOUTS = {
  train: { x: 281, y: 213, side: "left" },
  bridges: { x: 472, y: 281, side: "right" },
  jewels: { x: 168, y: 371, side: "left" },
  balance: { x: 334, y: 528, side: "right" },
};

function makeImage(url) {
  const img = new Image();
  img.decoding = "async";
  img.src = url;
  return img;
}

const watchImg = makeImage(watchUrl);
const mvBaseImg = makeImage(mvBaseUrl);
const mvFrontImg = makeImage(mvFrontUrl);

// Interlocking brass gear train + oscillating balance wheel sprites in 674x674 movement coordinates.
const GEARS = [
  { cx: 154, cy: 304, pad: 69, ratio: 1.0, img: makeImage(mvGear0Url) },
  { cx: 243, cy: 136, pad: 48, ratio: -1.45, img: makeImage(mvGear1Url) },
  { cx: 313, cy: 146, pad: 54, ratio: 1.25, img: makeImage(mvGear2Url) },
  { cx: 223, cy: 364, pad: 40, ratio: -1.8, img: makeImage(mvGear3Url) },
  { cx: 336, cy: 324, pad: 60, ratio: -1.2, img: makeImage(mvGear4Url) },
  { cx: 494, cy: 233, pad: 66, ratio: 1.1, img: makeImage(mvGear5Url) },
  { cx: 568, cy: 286, pad: 50, ratio: -1.5, img: makeImage(mvGear6Url) },
];
const BALANCE = { cx: 334, cy: 498, pad: 106, img: makeImage(mvBalanceUrl) };

const allAssets = [watchImg, mvBaseImg, mvFrontImg, BALANCE.img, ...GEARS.map((g) => g.img)];

let progressP = 0;
let ready = false;
let liveTime = 0;
let portalActive = false;

function sizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = stage.clientWidth;
  const h = stage.clientHeight;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  return { ctx, w, h };
}

function drawMovement(ctx, mvOx, mvOy, mvScale, thetaDeg, balDeg) {
  ctx.save();
  ctx.translate(mvOx, mvOy);
  ctx.scale(mvScale, mvScale);

  // Full movement base layer
  ctx.drawImage(mvBaseImg, 0, 0, MV.size, MV.size);

  // Rotating photographic gear train
  for (let i = 0; i < GEARS.length; i++) {
    const g = GEARS[i];
    ctx.save();
    ctx.translate(g.cx, g.cy);
    ctx.rotate(thetaDeg * g.ratio * DEG);
    ctx.drawImage(g.img, -g.pad, -g.pad, g.pad * 2, g.pad * 2);
    ctx.restore();
  }

  // Oscillating balance wheel
  ctx.save();
  ctx.translate(BALANCE.cx, BALANCE.cy);
  ctx.rotate(balDeg * DEG);
  ctx.drawImage(BALANCE.img, -BALANCE.pad, -BALANCE.pad, BALANCE.pad * 2, BALANCE.pad * 2);
  ctx.restore();

  // Static rhodium bridges, Geneva stripes, screws and ruby jewels on top
  ctx.drawImage(mvFrontImg, 0, 0, MV.size, MV.size);

  ctx.restore();
}

let lastStep = -1;
let lastCaption = "";

function render(p) {
  progressP = p;
  if (!ready) return;
  const { ctx, w, h } = sizeCanvas();
  const m = Math.min(w, h);
  const mobile = w <= 820;
  ctx.clearRect(0, 0, w, h);

  /* Timeline
     0.00-0.06  hold on the finished watch
     0.06-0.34  macro zoom toward the open heart at nine o'clock
     0.34-0.48  the movement is revealed through the open heart and opens out
     0.48-0.74  the movement fills the stage: gears turn, the balance oscillates
     0.74-0.88  the movement closes back into the open heart
     0.88-1.00  pull back to the finished watch                                   */

  const zoomIn = smooth(range(p, 0.06, 0.34));
  const zoomOut = smooth(range(p, 0.88, 1.0));
  const zoom = zoomIn * (1 - zoomOut);

  // Scale of the watch image on screen.
  const fit = Math.min((w * (mobile ? 0.92 : 0.62)) / 560, (h * (mobile ? 0.62 : 0.86)) / 700);
  const apTargetR = m * (mobile ? 0.2 : 0.17);
  const deep = apTargetR / WATCH.apR;
  const sw = lerpScale(fit, deep, zoom);

  // Point of the watch image placed at the stage anchor.
  const anchorX = w * (mobile ? 0.5 : 0.6);
  const anchorY = h * (mobile ? 0.56 : 0.52);
  const fx = lerp(WATCH.cx, WATCH.apX, zoom);
  const fy = lerp(WATCH.cy, WATCH.apY, zoom);
  const toScreen = (ix, iy) => [anchorX + (ix - fx) * sw, anchorY + (iy - fy) * sw];

  // Portal: radius grows from the aperture edge until it covers the stage.
  const [apSx, apSy] = toScreen(WATCH.apX, WATCH.apY);
  const apScreenR = WATCH.apR * sw;
  const open = smooth(range(p, 0.34, 0.48));
  const close = smooth(range(p, 0.74, 0.88));
  const portal = open * (1 - close);
  const far = Math.hypot(Math.max(apSx, w - apSx), Math.max(apSy, h - apSy)) * 1.08;
  const portalR = lerp(apScreenR, Math.max(far, apScreenR), portal);

  portalActive = portal > 0.0005;

  // Watch underneath, clipped so it is never drawn inside the portal.
  if (watchImg.complete && watchImg.naturalWidth) {
    ctx.save();
    if (portalActive) {
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.arc(apSx, apSy, portalR, 0, Math.PI * 2, true);
      ctx.clip("evenodd");
    }
    ctx.drawImage(watchImg, anchorX - fx * sw, anchorY - fy * sw, WATCH.w * sw, WATCH.h * sw);
    ctx.restore();
  }

  // Live mechanical kinematics + scroll-coupled drive.
  const scrollT = range(p, 0.34, 0.88);
  const thetaDeg = liveTime * 52 + scrollT * 180;
  const balPhase = 2 * Math.PI * 1.75 * liveTime + scrollT * Math.PI * 4;
  const balDeg = 62 * Math.sin(balPhase);

  // Movement inside the portal.
  let mvScale = 1;
  let mvOx = 0;
  let mvOy = 0;
  if (portalActive) {
    const fullScale = (m * (mobile ? 0.9 : 0.8)) / MV.size;
    const matchScale = apScreenR / MV.balR;
    mvScale = lerpScale(matchScale, fullScale, portal);

    const startX = apSx - MV.balX * mvScale;
    const startY = apSy - MV.balY * mvScale;
    const endCx = w * (mobile ? 0.5 : 0.56);
    const endCy = h * (mobile ? 0.55 : 0.52);
    const endX = endCx - MV.cx * mvScale;
    const endY = endCy - MV.cy * mvScale;
    mvOx = lerp(startX, endX, portal);
    mvOy = lerp(startY, endY, portal);

    let mcx = mvOx + MV.cx * mvScale;
    let mcy = mvOy + MV.cy * mvScale;
    const cover = (Math.hypot(mcx - apSx, mcy - apSy) + portalR) / (MV.r * 0.985);
    const relax = smooth(range(portalR / far, 0.7, 1));
    const target = Math.max(mvScale, lerp(cover, mvScale, relax));
    if (target > mvScale) {
      const k = target / mvScale;
      mvOx = mcx - (mcx - mvOx) * k;
      mvOy = mcy - (mcy - mvOy) * k;
      mvScale = target;
    }

    ctx.save();
    ctx.beginPath();
    ctx.arc(apSx, apSy, portalR, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = "#070707";
    ctx.fillRect(0, 0, w, h);
    drawMovement(ctx, mvOx, mvOy, mvScale, thetaDeg, balDeg);
    ctx.restore();
  }

  // Copy and indicators.
  const headFade = 1 - smooth(range(p, 0.1, 0.24)) * (1 - smooth(range(p, 0.9, 0.98)));
  movementHead.style.opacity = String(headFade);

  const step = p < 0.06 ? 0 : p < 0.34 ? 1 : p < 0.88 ? 2 : 3;
  if (step !== lastStep) {
    steps.forEach((s, i) => s.classList.toggle("is-active", i === step));
    lastStep = step;
  }
  const text =
    p < 0.06
      ? "The finished watch"
      : p < 0.34
        ? "Macro zoom into the open heart"
        : p < 0.48
          ? "Entering the movement"
          : p < 0.74
            ? "Gears turn, the balance beats"
            : p < 0.88
              ? "Leaving the movement"
              : "Back to the finished watch";
  if (text !== lastCaption) {
    caption.textContent = text;
    lastCaption = text;
  }
  stageProgress.style.transform = "scaleX(" + p + ")";

  // Beat indicator follows the live balance oscillation.
  const osc = Math.sin(balPhase);
  const active = portal > 0.5;
  beatBars.forEach((b, i) => {
    const phase = Math.sin(balPhase + i * 0.85);
    b.style.transform = "scaleY(" + (0.3 + 0.7 * Math.abs(phase)) + ")";
    b.style.opacity = String(active ? 0.35 + 0.65 * Math.abs(osc) : 0.2);
  });

  // Callouts appear only while the full movement is on screen.
  const show = smooth(range(p, 0.5, 0.55)) * (1 - smooth(range(p, 0.7, 0.74)));
  for (const key of Object.keys(CALLOUTS)) {
    const c = CALLOUTS[key];
    const el = callouts[key];
    const x = mvOx + c.x * mvScale;
    const y = mvOy + c.y * mvScale;
    el.style.opacity = String(portal > 0.98 ? show : 0);
    const wEl = el.offsetWidth;
    const margin = 10;
    const left = c.side === "left"
      ? Math.max(margin, x - wEl)
      : Math.min(x, window.innerWidth - wEl - margin);
    el.style.left = left + "px";
    el.style.top = y + "px";
    el.style.transform = "translate(0, -50%)";
  }
}

function loadImage(img) {
  if (img.complete && img.naturalWidth) return Promise.resolve();
  return new Promise((res) => {
    img.addEventListener("load", res, { once: true });
    img.addEventListener("error", res, { once: true });
  });
}

if (reduce) {
  movement.classList.add("is-static");
} else {
  Promise.all(allAssets.map(loadImage)).then(() => {
    ready = true;
    render(progressP);
  });

  // Live ticker keeps the gears rotating and balance wheel beating whenever the movement is visible.
  gsap.ticker.add((_time, deltaMs) => {
    if (!ready || !portalActive) return;
    liveTime += Math.min(deltaMs, 50) / 1000;
    render(progressP);
  });

  const mobile = window.matchMedia("(max-width: 820px)").matches;
  ScrollTrigger.create({
    trigger: stage,
    start: "top top",
    end: () => "+=" + Math.round(window.innerHeight * (mobile ? 4.6 : 5.6)),
    pin: true,
    scrub: true,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onUpdate: (self) => render(self.progress),
    onRefresh: (self) => render(self.progress),
  });
  render(0);
}

/* ------------------------------------------------------------------ */
/* Reveals                                                             */
/* ------------------------------------------------------------------ */

if (!reduce) {
  document.querySelectorAll("[data-reveal]").forEach((el) => {
    gsap.from(el, {
      y: 40,
      opacity: 0,
      duration: 1.2,
      ease: "expo.out",
      scrollTrigger: { trigger: el, start: "top 88%" },
    });
  });

  const statement = document.querySelector("[data-words]");
  const words = statement.textContent.trim().split(/\s+/);
  statement.innerHTML = words.map((w) => '<span class="word">' + w + "</span>").join(" ");
  gsap.from(statement.querySelectorAll(".word"), {
    yPercent: 60,
    opacity: 0.08,
    stagger: 0.08,
    ease: "none",
    scrollTrigger: { trigger: statement, start: "top 85%", end: "bottom 55%", scrub: true },
  });

  gsap.from(".specs-media img", {
    rotate: -8,
    scale: 1.06,
    ease: "none",
    scrollTrigger: { trigger: ".specs", start: "top bottom", end: "bottom top", scrub: true },
  });

  gsap.from(".footer-logo", {
    y: 40,
    opacity: 0,
    duration: 1.4,
    ease: "expo.out",
    scrollTrigger: { trigger: ".footer", start: "top 80%" },
  });
}

/* ------------------------------------------------------------------ */
/* Interest form (demo only: nothing is sent or stored)                */
/* ------------------------------------------------------------------ */

const form = document.querySelector("[data-notify]");
const status = document.querySelector("#notify-status");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const input = form.elements.email;
  const value = input.value.trim();
  if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    status.textContent = "Please enter a valid email address.";
    input.focus();
    return;
  }
  status.textContent = "Thank you. This is a concept page, so nothing was sent or stored.";
  input.value = "";
});

window.addEventListener("load", () => ScrollTrigger.refresh());
