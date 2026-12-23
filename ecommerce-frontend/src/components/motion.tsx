
import type { ReactNode, PointerEvent } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "framer-motion";

interface CurtainProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

interface MagneticProps {
  children: ReactNode;
}

export function Curtain({
  children,
  className = "",
  delay = 0,
}: CurtainProps) {
  return (
    <motion.div
      className={className}
      initial="hide"
      whileInView="show"
      viewport={{ once: true, amount: 0.15 }}
    >
      <motion.div
        className="h-full"
        variants={{
          hide: { clipPath: "inset(100% 0 0 0)" },
          show: { clipPath: "inset(0% 0 0 0)" },
        }}
        transition={{
          duration: 1.1,
          delay,
          ease: [0.76, 0, 0.24, 1],
        }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

export function Magnetic({ children }: MagneticProps) {
  const reduce = useReducedMotion();

  const x = useSpring(useMotionValue(0));
  const y = useSpring(useMotionValue(0));

  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (reduce || event.pointerType !== "mouse") return;

    const rect = event.currentTarget.getBoundingClientRect();

    x.set((event.clientX - rect.left - rect.width / 2) * 0.25);
    y.set((event.clientY - rect.top - rect.height / 2) * 0.25);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      className="inline-block"
      style={{ x, y }}
      onPointerMove={move}
      onPointerLeave={reset}
    >
      {children}
    </motion.div>
  );
}
