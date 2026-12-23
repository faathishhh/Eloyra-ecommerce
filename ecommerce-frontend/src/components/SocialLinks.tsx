
import { MessageCircle } from "lucide-react";
import type { ReactNode } from "react";
import { social } from "../config/media";

type SocialPlatform =
  | "instagram"
  | "facebook"
  | "pinterest"
  | "youtube"
  | "whatsapp";

const glyphs: Record<SocialPlatform, ReactNode> = {
  instagram: (
    <svg
      viewBox="0 0 24 24"
      width="15"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
    </svg>
  ),
  facebook: <b>f</b>,
  pinterest: <b className="font-display italic">P</b>,
  youtube: <span aria-hidden="true">▶</span>,
  whatsapp: <MessageCircle size={15} />,
};

function SocialLinks() {
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {(Object.entries(glyphs) as [SocialPlatform, ReactNode][]).map(
        ([name, icon]) => {
          const href = social[name];

          return href ? (
            <a
              key={name}
              href={href}
              target="_blank"
              rel="noreferrer"
              aria-label={name}
              title={name}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#566b5f] transition hover:-translate-y-1 hover:border-gold hover:text-gold"
            >
              {icon}
            </a>
          ) : (
            <span
              key={name}
              aria-label={name}
              title={name}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#566b5f] transition hover:-translate-y-1 hover:border-gold hover:text-gold"
            >
              {icon}
            </span>
          );
        },
      )}
    </div>
  );
}

export default SocialLinks;
