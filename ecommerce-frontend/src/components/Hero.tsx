
import { useRef } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import BgVideo from "./BgVideo";
import { clip } from "../config/media";
import { Magnetic } from "./motion";

const ease: [number, number, number, number] = [0.76, 0, 0.24, 1];
const soft: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Swap this single line to change the homepage film.
const heroMedia = clip(34410);

const tagline = "Everyday living, beautifully chosen.".split(" ");

function Hero() {
  const ref = useRef<HTMLElement | null>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const y = useTransform(
    scrollYProgress,
    [0, 1],
    ["0%", reduce ? "0%" : "18%"],
  );

  const fade = useTransform(
    scrollYProgress,
    [0, 0.7],
    [1, reduce ? 1 : 0.2],
  );

  return (
    <section
      ref={ref}
      className="relative -mt-20 flex min-h-svh flex-col justify-end overflow-hidden bg-forest text-ivory"
    >
      {/* Film: opens like a curtain, then slowly settles (Ken Burns) */}
      <motion.div
        className="absolute inset-0"
        initial={{ clipPath: "inset(0 50% 0 50%)" }}
        animate={{ clipPath: "inset(0 0% 0 0%)" }}
        transition={{ duration: 1.5, ease }}
      >
        <motion.div style={{ y }} className="h-full w-full will-change-transform">
          <motion.div
            className="h-full w-full"
            initial={{ scale: reduce ? 1 : 1.14 }}
            animate={{ scale: 1 }}
            transition={{ duration: 3.2, ease: soft }}
          >
            <BgVideo media={heroMedia} eager />
          </motion.div>
        </motion.div>

        {/* Cinematic grading: vignette + readable base + champagne warmth */}
        <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/45 to-forest/15" />
        <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_30%,transparent_40%,rgba(16,38,31,.65)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(198,169,107,.14),transparent_45%)] mix-blend-soft-light" />
      </motion.div>

      <motion.div
        style={{ opacity: fade }}
        className="relative mx-auto w-full max-w-7xl px-5 pb-20 sm:px-8 sm:pb-24"
      >
        <div className="overflow-hidden">
          <motion.p
            initial={{ y: "110%" }}
            animate={{ y: 0 }}
            transition={{ duration: 1, delay: 0.5, ease: soft }}
            className="mb-5 flex items-center gap-4 text-[11px] font-semibold uppercase tracking-[0.4em] text-gold"
          >
            <span aria-hidden="true" className="h-px w-10 bg-gold" />
            The ELYORA edit
          </motion.p>
        </div>

        <h1
          aria-label="ELYORA"
          className="flex justify-between overflow-hidden font-display text-[21vw] leading-none xl:text-[17rem]"
        >
          {"ELYORA".split("").map((character, index) => (
            <motion.span
              aria-hidden="true"
              key={index}
              initial={{ y: "110%" }}
              animate={{ y: 0 }}
              transition={{
                duration: 1,
                delay: 0.7 + index * 0.08,
                ease,
              }}
            >
              {character}
            </motion.span>
          ))}
        </h1>

        <div className="mt-6 flex flex-col gap-7 border-t border-gold/50 pt-7 md:flex-row md:items-center md:justify-between">
          <p className="max-w-md font-display text-2xl italic leading-snug">
            {tagline.map((word, index) => (
              <span
                key={index}
                className="mr-[0.25em] inline-block overflow-hidden align-bottom"
              >
                <motion.span
                  className="inline-block"
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{
                    duration: 0.9,
                    delay: 1.5 + index * 0.09,
                    ease: soft,
                  }}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </p>

          <motion.div
            className="flex flex-wrap items-center gap-6"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 1.9, ease: soft }}
          >
            <Magnetic>
              <Link
                to="/products"
                className="inline-block rounded-full bg-gold px-8 py-4 text-sm font-semibold text-forest shadow-[0_12px_40px_-12px_rgba(198,169,107,.7)] transition duration-500 hover:bg-ivory"
              >
                Explore collection
              </Link>
            </Magnetic>

            <Link
              to="/categories"
              className="border-b border-ivory/60 pb-1 text-sm transition-colors duration-500 hover:border-gold hover:text-gold"
            >
              Shop by category
            </Link>
          </motion.div>
        </div>

        <div
          aria-hidden="true"
          className="absolute -top-20 right-8 hidden h-16 w-px overflow-hidden bg-ivory/25 sm:block"
        >
          <motion.div
            className="h-1/2 w-px bg-gold"
            animate={{ y: ["-100%", "200%"] }}
            transition={{ duration: 1.8, repeat: Infinity }}
          />
        </div>
      </motion.div>

      {/* Curved landing into the collections section (ivory) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-[-1px] block h-10 w-full sm:h-16 lg:h-24"
      >
        <path
          fill="#f4efe4"
          d="M0 120V70C160 20 360 8 560 40C780 76 960 92 1160 58C1280 38 1380 22 1440 10V120Z"
        />
      </svg>
    </section>
  );
}

export default Hero;
