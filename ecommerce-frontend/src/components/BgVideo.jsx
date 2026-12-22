import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

// Background video with graceful fallbacks:
//  - reduced motion / data-saver / failed load -> static poster image
//  - videos that scroll out of view are paused (saves CPU, battery and data)
function BgVideo({ media, className = "", eager = false }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const [failed, setFailed] = useState(false);
  const still = reduce || failed || navigator.connection?.saveData;

  useEffect(() => {
    const el = ref.current;
    if (!el || still || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play?.().catch(() => {});
        else el.pause?.();
      },
      { threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [still, media.poster]);

  if (still) {
    return (
      <img
        src={media.poster}
        alt=""
        decoding="async"
        {...(eager ? { fetchPriority: "high" } : { loading: "lazy" })}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  const last = media.sources.length - 1;
  return (
    <video
      ref={ref}
      key={media.poster}
      poster={media.poster}
      autoPlay
      muted
      loop
      playsInline
      preload={eager ? "auto" : "metadata"}
      aria-hidden="true"
      className={`h-full w-full object-cover ${className}`}
    >
      {media.sources.map((src, i) => (
        <source
          key={src}
          src={src}
          type="video/mp4"
          onError={i === last ? () => setFailed(true) : undefined}
        />
      ))}
    </video>
  );
}

export default BgVideo;
