
import type { ReactNode } from "react";
import type { MotionProps } from "framer-motion";
import { motion, useReducedMotion } from "framer-motion";

interface PageIntroProps {
  eyebrow: ReactNode;
  title: ReactNode;
  accent?: ReactNode;
  description?: ReactNode;
  meta?: ReactNode;
  widthClass?: string;
}

// Presentation-only introduction for catalogue pages.
function PageIntro({
  eyebrow,
  title,
  accent,
  description,
  meta,
  widthClass = "max-w-7xl",
}: PageIntroProps) {
  const reduce = useReducedMotion();

  const rise = (delay: number): MotionProps =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 22 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.8,
            delay,
            ease: [0.22, 1, 0.36, 1],
          },
        };

  return (
    <section className="bg-[#f4efe4] px-5 pb-10 pt-12 sm:px-8 lg:pb-12 lg:pt-16">
      <div className={`mx-auto ${widthClass}`}>
        <motion.p
          {...rise(0)}
          className="mb-5 flex items-center gap-4 text-[11px] font-semibold uppercase tracking-[0.4em] text-[#9a7b3a]"
        >
          <span aria-hidden="true" className="h-px w-10 bg-[#c6a96b]" />
          {eyebrow}
        </motion.p>

        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <motion.h1
              {...rise(0.08)}
              className="font-display text-4xl leading-[1.1] text-[#10261f] sm:text-5xl lg:text-6xl"
            >
              {title}
              {accent && (
                <span className="block italic text-[#7d6330]">{accent}</span>
              )}
            </motion.h1>

            {description && (
              <motion.p
                {...rise(0.16)}
                className="mt-5 max-w-xl text-sm leading-7 text-[#1b1d1c]/65 sm:text-base"
              >
                {description}
              </motion.p>
            )}
          </div>

          {meta && (
            <motion.div
              {...rise(0.24)}
              className="shrink-0 text-xs font-semibold uppercase tracking-[0.25em] text-[#10261f]/60"
            >
              {meta}
            </motion.div>
          )}
        </div>

        <motion.div
          aria-hidden="true"
          {...(reduce
            ? {}
            : {
                initial: { scaleX: 0 },
                animate: { scaleX: 1 },
                transition: {
                  duration: 1.1,
                  delay: 0.3,
                  ease: [0.22, 1, 0.36, 1],
                },
              })}
          className="mt-10 h-px origin-left bg-gradient-to-r from-[#c6a96b] via-[#c6a96b]/40 to-transparent"
        />
      </div>
    </section>
  );
}

export default PageIntro;
