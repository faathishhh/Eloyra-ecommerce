
import BgVideo from "./BgVideo";
import { clip } from "../config/media";
import { Link } from "react-router-dom";
import { Curtain } from "./motion";

interface Look {
  id: number;
  title: string;
}

const looks: Look[] = [
  { id: 815, title: "The fitting" },
  { id: 50623, title: "The tailoring" },
  { id: 807, title: "The details" },
];

function VideoReel() {
  return (
    <section className="bg-forest px-5 py-20 text-ivory sm:px-8">
      <div className="mx-auto max-w-6xl">
        <h2 className="mb-10 font-display text-4xl sm:text-5xl">
          The ELYORA film
        </h2>

        <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 md:grid md:grid-cols-3 md:overflow-visible">
          {looks.map((look, index) => (
            <Curtain
              key={look.id}
              delay={index * 0.15}
              className={`w-[72vw] shrink-0 snap-center md:w-auto ${
                index === 1 ? "md:translate-y-8" : ""
              }`}
            >
              <Link
                to="/products"
                className="group relative block aspect-[3/4] overflow-hidden"
              >
                <BgVideo
                  media={clip(look.id)}
                  className="transition duration-1000 group-hover:scale-105"
                />

                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-5 font-display text-2xl">
                  {look.title}
                </span>
              </Link>
            </Curtain>
          ))}
        </div>
      </div>
    </section>
  );
}

export default VideoReel;
  