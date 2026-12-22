import BgVideo from "./BgVideo";
import { clip } from "../config/media";

// First match wins. Add your own category words here. "women" must stay above "men".
const videos = [
  [/electr|tech|gadget|mobile|phone|laptop|computer|appliance/, 242],
  [/beauty|skin|makeup|cosmetic/, 50644],
  [/accessor|jewel|watch|bag/, 50624],
  [/women|ladies|girl|dress/, 34410],
  [/\bmen|boy|suit|shirt/, 50633],
  [/fashion|cloth|apparel|wear/, 815],
];

// `still` forces a static image. Used on every page except the homepage, where
// background video is reserved for the hero.
function CategoryMedia({ name = "", image, className = "", still = false }) {
  const match = still ? null : videos.find(([words]) => words.test(name.toLowerCase()));
  if (!match) return <img src={image} alt="" loading="lazy" decoding="async" className={`h-full w-full object-cover ${className}`} />;
  return <BgVideo media={clip(match[1])} className={className} />;
}

export default CategoryMedia;
