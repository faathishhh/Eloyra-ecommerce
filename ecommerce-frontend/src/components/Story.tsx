
import { Link } from "react-router-dom";
import { Curtain } from "./motion";

function Story() {
  return (
    <section className="bg-coal px-5 py-24 text-ivory sm:px-8">
      <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-[5fr_6fr]">
        <Curtain className="aspect-[3/4]">
          <img
            loading="lazy"
            alt="Inside a clothing boutique"
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=900&q=80"
            className="h-full w-full rounded-t-full object-cover"
          />
        </Curtain>

        <div>
          <h2 className="font-display text-4xl leading-tight sm:text-6xl">
            Chosen slowly, worn often.
          </h2>

          <p className="mt-7 max-w-md leading-8 text-sage">
            Thoughtfully selected pieces that bring style, comfort and
            confidence to your everyday life.
          </p>

          <Link
            to="/products"
            className="mt-9 inline-block border-b border-gold pb-1 text-gold"
          >
            Shop the edit
          </Link>
        </div>
      </div>
    </section>
  );
}

export default Story;
