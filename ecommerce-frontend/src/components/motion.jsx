import { motion, useMotionValue, useSpring, useReducedMotion } from "framer-motion";

export function Curtain({ children, className = "", delay = 0 }) {
  return (
    <motion.div className={className} initial="hide" whileInView="show" viewport={{ once: true, amount: 0.15 }}>
      <motion.div className="h-full" variants={{ hide: { clipPath: "inset(100% 0 0 0)" }, show: { clipPath: "inset(0% 0 0 0)" } }}
        transition={{ duration: 1.1, delay, ease: [0.76, 0, 0.24, 1] }}>
        {children}
      </motion.div>
    </motion.div>
  );
}

export function Magnetic({ children }) {
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(0));
  const y = useSpring(useMotionValue(0));
  const move = (e) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * 0.25);
    y.set((e.clientY - r.top - r.height / 2) * 0.25);
  };
  return (
    <motion.div className="inline-block" style={{ x, y }} onPointerMove={move} onPointerLeave={() => { x.set(0); y.set(0); }}>
      {children}
    </motion.div>
  );
}
