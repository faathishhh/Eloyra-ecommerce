
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { motion, useReducedMotion, useScroll } from "framer-motion";

interface LoadingScreenProps {
  onComplete?: () => void;
}

type PageEffect = {
  selector: string;
  frames: Keyframe[];
};

const soft: [number, number, number, number] = [0.22, 1, 0.36, 1];

const LOGO_SRC = "/brand/elyora-logo.png";

let loaderAlreadyPlayed = false;

if (typeof window !== "undefined") {
  const preload = new Image();
  preload.src = LOGO_SRC;
}

const effects: PageEffect[] = [
  {
    selector: "h1, h2",
    frames: [
      { clipPath: "inset(0 100% 0 0)", translate: "-24px 0" },
      { clipPath: "inset(0 0 0 0)", translate: "0 0" },
    ],
  },
  {
    selector: "img",
    frames: [
      { clipPath: "inset(100% 0 0 0)", scale: 1.2 },
      { clipPath: "inset(0 0 0 0)", scale: 1 },
    ],
  },
  {
    selector:
      "article, form, tbody tr, [class*='rounded-2xl'], [class*='rounded-3xl']",
    frames: [
      { opacity: 0, translate: "0 40px" },
      { opacity: 1, translate: "0 0" },
    ],
  },
];

const all = effects.map((effect) => effect.selector).join(",");

/* ELYORA Luxury Loading Screen */
function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [done, setDone] = useState(false);

  const finishLoading = () => {
    if (done) return;

    setDone(true);
    onComplete?.();
  };

  if (done) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] flex flex-col items-center justify-center overflow-hidden bg-[#102b23] px-6"
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{
        duration: 0.4,
        delay: 1.4,
        ease: "easeInOut",
      }}
      onAnimationComplete={finishLoading}
    >
      {/* Background Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(201,173,112,0.10),_transparent_62%)]" />

      {/* ELYORA Logo */}
      <motion.img
        src={LOGO_SRC}
        alt="ELYORA"
        width={2000}
        height={1114}
        decoding="async"
        draggable={false}
        className="relative z-10 h-auto w-[230px] select-none object-contain sm:w-[310px] md:w-[380px] lg:w-[420px]"
        initial={{
          opacity: 0,
          filter: "blur(6px)",
        }}
        animate={{
          opacity: 1,
          filter: "blur(0px)",
        }}
        transition={{
          duration: 0.6,
          delay: 0.05,
          ease: soft,
        }}
      />

      {/* Gold Loading Line */}
      <motion.div
        className="relative z-10 mt-6 w-[210px] sm:mt-8 sm:w-[280px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{
          duration: 0.3,
          delay: 0.4,
          ease: "easeOut",
        }}
      >
        <div className="h-px w-full bg-[#c9ad70]/20" />

        <motion.div
          className="absolute inset-y-0 left-0 h-px w-full origin-left bg-gradient-to-r from-[#8d7747] via-[#f5e7b7] to-[#c9ad70] shadow-[0_0_10px_rgba(220,190,120,0.75)]"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{
            duration: 0.9,
            delay: 0.45,
            ease: "easeInOut",
          }}
        />

        {/* Moving Highlight */}
        <motion.div
          className="absolute top-1/2 h-[5px] w-[5px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f5e7b7] shadow-[0_0_12px_3px_rgba(220,190,120,0.7)]"
          initial={{
            left: "0%",
            opacity: 0,
          }}
          animate={{
            left: "100%",
            opacity: [0, 1, 1, 0],
          }}
          transition={{
            left: {
              duration: 0.9,
              delay: 0.45,
              ease: "easeInOut",
            },
            opacity: {
              duration: 0.9,
              delay: 0.45,
              times: [0, 0.08, 0.9, 1],
            },
          }}
        />
      </motion.div>

      {/* Loading Text */}
      <motion.p
        className="relative z-10 mt-5 text-center text-[9px] tracking-[0.35em] text-[#d8c99f]/70 sm:text-[10px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{
          delay: 0.45,
          duration: 0.4,
          ease: "easeOut",
        }}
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

  const [showLoginLoader, setShowLoginLoader] = useState(
    () => sessionStorage.getItem("showElyoraLoader") === "true",
  );

  const [showFirstLoader, setShowFirstLoader] = useState(
    () => !loaderAlreadyPlayed,
  );

  // Mark first visit
  useEffect(() => {
    loaderAlreadyPlayed = true;
  }, []);

  // Listen for login loader requests
  useEffect(() => {
    const handleLoginLoader = () => {
      sessionStorage.setItem("showElyoraLoader", "true");
      setShowLoginLoader(true);
    };

    window.addEventListener("showElyoraLoader", handleLoginLoader);

    return () => {
      window.removeEventListener("showElyoraLoader", handleLoginLoader);
    };
  }, []);

  // Existing page animations
  useEffect(() => {
    if (reduce || pathname === "/") return;

    const root = document.getElementById("root");
    if (!root) return;

    const seen = new WeakSet<Element>();
    let order = 0;

    const io = new IntersectionObserver((entries) => {
      order = 0;

      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;

        io.unobserve(target);

        const effect = effects.find((item) =>
          target.matches(item.selector),
        );

        if (!effect) return;

        target.animate(effect.frames, {
          duration: 900,
          delay: Math.min(order++, 6) * 80,
          easing: "cubic-bezier(.76,0,.24,1)",
          fill: "backwards",
        });
      });
    });

    const scan = () => {
      root.querySelectorAll(all).forEach((element) => {
        if (seen.has(element) || element.closest("header, footer")) return;

        seen.add(element);
        io.observe(element);
      });
    };

    scan();

    const mo = new MutationObserver(scan);

    mo.observe(root, {
      childList: true,
      subtree: true,
    });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname, reduce]);

  if (reduce) return null;

  const shouldShowLoader = showFirstLoader || showLoginLoader;

  const handleLoaderComplete = () => {
    setShowFirstLoader(false);
    setShowLoginLoader(false);
    sessionStorage.removeItem("showElyoraLoader");
  };

  return (
    <>
      {/* Scroll Progress */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] origin-left bg-[#c9ad70]"
        style={{ scaleX: scrollYProgress }}
      />

      {/* ELYORA Loader */}
      {shouldShowLoader && (
        <LoadingScreen
          key={showLoginLoader ? `login-${pathname}` : "first-visit"}
          onComplete={handleLoaderComplete}
        />
      )}
    </>
  );
}

export default PageMotion;
