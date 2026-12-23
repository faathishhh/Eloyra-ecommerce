
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

interface VideoMedia {
  poster: string;
  sources: string[];
}

interface BgVideoProps {
  media: VideoMedia;
  className?: string;
  eager?: boolean;
}

function BgVideo({
  media,
  className = "",
  eager = false,
}: BgVideoProps) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLVideoElement | null>(null);
  const [failed, setFailed] = useState(false);

  const saveData =
    typeof navigator !== "undefined" &&
    "connection" in navigator &&
    Boolean(
      (navigator as Navigator & {
        connection?: { saveData?: boolean };
      }).connection?.saveData,
    );

  const still = reduce || failed || saveData;

  useEffect(() => {
    const el = ref.current;

    if (!el || still || !("IntersectionObserver" in window)) {
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.play().catch(() => {});
        } else {
          el.pause();
        }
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
        {...(eager ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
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
