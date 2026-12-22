import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { motion, useReducedMotion, useScroll } from "framer-motion";

const ease = [0.76, 0, 0.24, 1];
const soft = [0.22, 1, 0.36, 1];

/* ───────── ELYORA loading screen settings ───────── */
const LOGO_SRC = "/brand/elyora-logo.png"; // public/brand/elyora-logo.png
const LOADER_FIRST_VISIT_ONLY = false; // true = play only once per page load, not on every route change
let loaderAlreadyPlayed = false;

// Warm the cache so the logo is ready the moment the loader mounts
if (typeof window !== "undefined") {
  const preload = new Image();
  preload.src = LOGO_SRC;
}

const effects = [
  [
    "h1, h2",
    [
      { clipPath: "inset(0 100% 0 0)", translate: "-24px 0" },
      { clipPath: "inset(0 0 0 0)", translate: "0 0" },
    ],
  ],
  [
    "img",
    [
      { clipPath: "inset(100% 0 0 0)", scale: 1.2 },
      { clipPath: "inset(0 0 0 0)", scale: 1 },
    ],
  ],
  [
    "article, form, tbody tr, [class*='rounded-2xl'], [class*='rounded-3xl']",
    [
      { opacity: 0, translate: "0 40px" },
      { opacity: 1, translate: "0 0" },
    ],
  ],
];

const all = effects.map(([s]) => s).join(",");

/* ───────── Luxury loading screen ─────────
   Timeline (seconds):
   0.2 – 1.5  logo fades in (opacity + soft focus only, no slide)
   0.9 – 1.7  "LOADING YOUR EXPERIENCE" fades in
   1.0 – 2.6  gold line fills left → right with glow
   2.9 – 3.8  whole screen fades away, then unmounts
*/
function LoadingScreen() {
  const [done, setDone] = useState(false);

  if (done) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] flex flex-col items-center justify-center overflow-hidden bg-[#102b23] px-6"
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ duration: 0.9, delay: 2.9, ease: "easeInOut" }}
      onAnimationComplete={() => setDone(true)}
    >
      {/* Soft champagne glow behind the logo */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(201,173,112,0.10),_transparent_62%)]" />

      {/* ELYORA logo — fade only */}
      <motion.img
        src={LOGO_SRC}
        alt=""
        width={2000}
        height={1114}
        decoding="async"
        draggable={false}
        className="relative z-10 h-auto w-[250px] select-none object-contain sm:w-[340px] md:w-[420px] lg:w-[460px]"
        initial={{ opacity: 0, filter: "blur(6px)" }}
        animate={{ opacity: 1, filter: "blur(0px)" }}
        transition={{ duration: 1.3, delay: 0.2, ease: soft }}
      />

      {/* Champagne-gold loading line */}
      <motion.div
        className="relative z-10 mt-6 w-[210px] sm:mt-8 sm:w-[300px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.9, ease: "easeOut" }}
      >
        {/* track */}
        <div className="h-px w-full bg-[#c9ad70]/20" />

        {/* fill */}
        <motion.div
          className="absolute inset-y-0 left-0 h-px w-full origin-left bg-gradient-to-r from-[#8d7747] via-[#f5e7b7] to-[#c9ad70] shadow-[0_0_10px_rgba(220,190,120,0.75)]"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1.6, delay: 1, ease: "easeInOut" }}
        />

        {/* glowing leading highlight */}
        <motion.div
          className="absolute top-1/2 h-[5px] w-[5px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f5e7b7] shadow-[0_0_12px_3px_rgba(220,190,120,0.7)]"
          initial={{ left: "0%", opacity: 0 }}
          animate={{ left: "100%", opacity: [0, 1, 1, 0] }}
          transition={{
            left: { duration: 1.6, delay: 1, ease: "easeInOut" },
            opacity: { duration: 1.6, delay: 1, times: [0, 0.08, 0.9, 1] },
          }}
        />
      </motion.div>

      <motion.p
        className="relative z-10 mt-5 text-center text-[9px] tracking-[0.35em] text-[#d8c99f]/70 sm:text-[10px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9, duration: 0.8, ease: "easeOut" }}
      >
        LOADING YOUR EXPERIENCE
      </motion.p>
    </motion.div>
  );
}

function PageMotion() {
  const { pathname } = useLocation();
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();

  // Decide once per render whether this route change plays the loader
  const showLoader = !LOADER_FIRST_VISIT_ONLY || !loaderAlreadyPlayed;

  useEffect(() => {
    loaderAlreadyPlayed = true;
  }, []);

  useEffect(() => {
    if (reduce || pathname === "/") return;

    const root = document.getElementById("root");
    const seen = new WeakSet();
    let order = 0;

    const io = new IntersectionObserver((entries) => {
      order = 0;

      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;

        io.unobserve(target);

        const [, frames] = effects.find(([s]) =>
          target.matches(s)
        );

        target.animate(frames, {
          duration: 900,
          delay: Math.min(order++, 6) * 80,
          easing: "cubic-bezier(.76,0,.24,1)",
          fill: "backwards",
        });
      });
    });

    const scan = () =>
      root.querySelectorAll(all).forEach((el) => {
        if (seen.has(el) || el.closest("header, footer")) return;
        seen.add(el);
        io.observe(el);
      });

    scan();

    const mo = new MutationObserver(scan);
    mo.observe(root, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname, reduce]);

  // Reduced motion: no scroll bar animation, no loader
  if (reduce) return null;

  return (
    <>
      {/* Scroll progress indicator (unchanged) */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-[#c9ad70]"
        style={{ scaleX: scrollYProgress }}
      />

      {/* ELYORA luxury loading screen — remounts on each route change */}
      {showLoader && <LoadingScreen key={pathname} />}
    </>
  );
}

export default PageMotion;
