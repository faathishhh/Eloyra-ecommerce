
import { useLocation } from "react-router-dom";
import { motion } from "framer-motion";

type Banner = [string, string, string, string];

const banners: Record<string, Banner> = {
  "/products": ["Find your next favourite", "The collection", "18%", "86%"],
  "/categories": ["Browse by collection", "Collections", "82%", "14%"],
  "/contact": ["We’re here to help", "Concierge", "50%", "90%"],
  "/wishlist": ["Saved for later", "Wishlist", "12%", "70%"],
  "/cart": ["Almost yours", "Your bag", "78%", "24%"],
};

const grain =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.55'/%3E%3C/svg%3E\")";

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1];

function PageBanner() {
  const { pathname } = useLocation();

  const banner = banners[pathname];

  if (!banner) return null;

  const [line, eyebrow, a, b] = banner;

  return (
    <div className="relative isolate flex h-56 items-center justify-center overflow-hidden bg-forest sm:h-80">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20"
        style={{
          background: `radial-gradient(55% 95% at ${a} 0%, rgba(198,169,107,.30), transparent 62%), radial-gradient(50% 85% at ${b} 100%, rgba(154,171,152,.24), transparent 66%), linear-gradient(160deg,#10261f 0%,#16372b 52%,#10261f 100%)`,
        }}
      />

      <motion.svg
        key={pathname + "-arcs"}
        aria-hidden="true"
        viewBox="0 0 1200 320"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 -z-10 h-full w-full text-gold"
        initial={{ opacity: 0, scale: 1.08 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.8, ease }}
      >
        {[120, 190, 260, 330, 400].map((r, i) => (
          <circle
            key={r}
            cx={a === "12%" || a === "18%" ? 1020 : 180}
            cy="360"
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            opacity={0.28 - i * 0.04}
          />
        ))}

        <path
          d="M0 250C220 190 380 300 600 250S980 170 1200 230"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          opacity=".35"
        />
      </motion.svg>

      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 opacity-[.09] mix-blend-soft-light"
        style={{ backgroundImage: grain }}
      />

      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent"
      />

      <div className="px-5 text-center">
        <motion.p
          key={pathname + "-eyebrow"}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.5, ease }}
          className="mb-3 text-[11px] font-semibold uppercase tracking-[0.4em] text-gold sm:mb-4"
        >
          {eyebrow}
        </motion.p>

        <div className="overflow-hidden pb-2">
          <motion.p
            key={pathname}
            initial={{ y: "110%" }}
            animate={{ y: 0 }}
            transition={{ duration: 1.1, delay: 0.6, ease }}
            className="font-display text-4xl italic text-ivory sm:text-6xl"
          >
            {line}
          </motion.p>
        </div>
      </div>
    </div>
  );
}

export default PageBanner;
