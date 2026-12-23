
import { useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { ArrowUpRight, ShoppingBag, LoaderCircle } from "lucide-react";
import { Link } from "react-router-dom";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import type { Variants } from "framer-motion";
import API from "../api/axios";

interface Product {
  id: number | string;
  name: string;
  description?: string | null;
  price?: number | string | null;
}

interface ProductImage {
  product: number | string;
  image: string;
}

type ApiList<T> = T[] | {
  results?: T[];
};

interface HomeFeaturedData {
  products: Product[];
  images: Record<string, string>;
}

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Organic image silhouettes, cycled across the cards.
const shapes = [
  "rounded-t-full rounded-b-[1.25rem]",
  "rounded-tl-[7rem] rounded-br-[7rem] rounded-tr-[1.25rem] rounded-bl-[1.25rem]",
  "rounded-tr-[7rem] rounded-bl-[7rem] rounded-tl-[1.25rem] rounded-br-[1.25rem]",
  "rounded-t-full rounded-b-[3rem]",
];

// Vertical offsets that make the grid flow like a wave.
const waveOffsets = [
  "lg:translate-y-10",
  "lg:-translate-y-1",
  "lg:translate-y-20",
  "lg:translate-y-6",
];

const cardV: Variants = {
  hidden: { opacity: 0, y: 70 },
  show: (c: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 1, delay: c * 0.14, ease },
  }),
};

const imageV: Variants = {
  hidden: { clipPath: "inset(14% 14% 0% 14%)" },
  show: (c: number) => ({
    clipPath: "inset(0% 0% 0% 0%)",
    transition: { duration: 1.3, delay: c * 0.14 + 0.1, ease },
  }),
};

const zoomV: Variants = {
  hidden: { scale: 1.3 },
  show: (c: number) => ({
    scale: 1,
    transition: { duration: 1.8, delay: c * 0.14, ease },
  }),
};

const lineV: Variants = {
  hidden: { y: "110%" },
  show: (i: number) => ({
    y: 0,
    transition: { duration: 1, delay: 0.1 + i * 0.12, ease },
  }),
};

function getList<T>(data: ApiList<T>): T[] {
  return Array.isArray(data) ? data : data.results || [];
}

function ProductSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const ribbonY = useTransform(scrollYProgress, [0, 1], [
    0,
    reduce ? 0 : -90,
  ]);

  const blobY = useTransform(scrollYProgress, [0, 1], [
    0,
    reduce ? 0 : 140,
  ]);

  const {
    data,
    isPending: loading,
    isError,
    error,
  } = useQuery<HomeFeaturedData>({
    queryKey: ["home-featured-products"],
    queryFn: async () => {
      const [productResponse, imageResponse] = await Promise.all([
        API.get<ApiList<Product>>("products/"),
        API.get<ApiList<ProductImage>>("product-images/"),
      ]);

      const productData = getList(productResponse.data);
      const imageData = getList(imageResponse.data);

      const imageMap: Record<string, string> = {};

      imageData.forEach((item) => {
        const productId = String(item.product);

        if (!imageMap[productId]) {
          imageMap[productId] = item.image;
        }
      });

      return {
        products: productData,
        images: imageMap,
      };
    },
    staleTime: 1000 * 60 * 5,
  });

  const products = data?.products || [];
  const images = data?.images || {};

  if (isError) {
    const errorMessage =
      error instanceof AxiosError
        ? error.response?.data || error.message
        : error instanceof Error
          ? error.message
          : error;

    console.error("Home featured products API Error:", errorMessage);
  }

  const getImageUrl = (imagePath?: string): string => {
    if (!imagePath) return "";

    if (imagePath.startsWith("http")) return imagePath;

    return `${API.defaults.baseURL}${imagePath.replace(/^\/+/, "")}`;
  };

  return (
    <section
      ref={sectionRef}
      className="relative isolate overflow-hidden bg-[#ebe4d5] pb-36 pt-32 sm:pt-40 lg:pb-48 lg:pt-52"
    >
      {/* Curved edge that flows out of the collections section above */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-0 z-0 block h-16 w-full sm:h-24 lg:h-36"
      >
        <path
          fill="#f4efe4"
          d="M0 0H1440V58C1300 124 1140 136 970 96C790 54 620 -2 430 26C270 50 130 112 0 100Z"
        />
        <path
          fill="none"
          stroke="#c6a96b"
          strokeOpacity=".6"
          strokeWidth="1"
          d="M0 118C130 130 270 68 430 44C620 16 790 72 970 114C1140 154 1300 142 1440 76"
        />
      </svg>

      {/* Curved edge that flows into the film section below */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 z-0 block h-16 w-full sm:h-24 lg:h-36"
      >
        <path
          fill="#10261f"
          d="M0 160V74C150 16 330 6 520 46C730 90 900 130 1100 98C1240 76 1350 40 1440 22V160Z"
        />
        <path
          fill="none"
          stroke="#c6a96b"
          strokeOpacity=".6"
          strokeWidth="1"
          d="M0 58C150 0 330 -10 520 30C730 74 900 114 1100 82C1240 60 1350 24 1440 6"
        />
      </svg>

      {/* Atmosphere: soft colour fields + a gold ribbon drawn on reveal */}
      <motion.div
        aria-hidden="true"
        style={{ y: blobY }}
        className="pointer-events-none absolute -left-40 top-1/4 -z-10 h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(closest-side,rgba(154,171,152,.35),transparent)]"
      />
      <motion.div
        aria-hidden="true"
        style={{ y: blobY }}
        className="pointer-events-none absolute -right-48 top-2/3 -z-10 h-[38rem] w-[38rem] rounded-full bg-[radial-gradient(closest-side,rgba(198,169,107,.30),transparent)]"
      />

      <motion.div
        aria-hidden="true"
        style={{ y: ribbonY }}
        className="pointer-events-none absolute left-1/2 top-48 -z-10 hidden w-[1500px] max-w-none -translate-x-1/2 sm:block"
      >
        <svg viewBox="0 0 1440 1000" fill="none" className="block h-auto w-full">
          <motion.path
            d="M-40 180C200 40 380 360 640 300C900 240 1000 20 1240 120C1400 186 1450 300 1500 340"
            stroke="#c6a96b"
            strokeOpacity=".7"
            strokeWidth="1.2"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 3, ease: "easeInOut" }}
          />
          <motion.path
            d="M-40 700C220 560 360 900 640 820C940 734 1040 540 1260 640C1400 704 1450 800 1500 840"
            stroke="#10261f"
            strokeOpacity=".22"
            strokeWidth="1.2"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 3.4, delay: 0.3, ease: "easeInOut" }}
          />
        </svg>
      </motion.div>

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Section Heading */}
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.4 }}
          className="mb-16 flex flex-col justify-between gap-6 sm:mb-20 sm:flex-row sm:items-end lg:mb-28"
        >
          <div>
            <div className="overflow-hidden">
              <motion.p
                variants={lineV}
                custom={0}
                className="text-[11px] font-semibold uppercase tracking-[0.4em] text-[#7d6330]"
              >
                The ELYORA edit
              </motion.p>
            </div>

            <h2 className="mt-4 font-display text-4xl leading-[1.05] text-forest sm:text-6xl">
              <span className="block overflow-hidden pb-1">
                <motion.span variants={lineV} custom={1} className="block">
                  Featured
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-2">
                <motion.span
                  variants={lineV}
                  custom={2}
                  className="block italic text-[#7d6330]"
                >
                  products
                </motion.span>
              </span>
            </h2>

            <div className="overflow-hidden">
              <motion.p
                variants={lineV}
                custom={3}
                className="mt-5 max-w-md text-sm leading-7 text-forest/70"
              >
                A closer look at some of our favourite picks. Find something
                you&apos;ll love.
              </motion.p>
            </div>
          </div>

          <motion.div
            variants={{
              hidden: { opacity: 0, x: 24 },
              show: {
                opacity: 1,
                x: 0,
                transition: { duration: 1, delay: 0.5, ease },
              },
            }}
          >
            <Link
              to="/products"
              className="group/all inline-flex items-center gap-3 rounded-full border border-forest/25 px-6 py-3 text-sm font-semibold text-forest transition duration-500 hover:border-forest hover:bg-forest hover:text-ivory"
            >
              View all products
              <ArrowUpRight
                size={17}
                className="transition-transform duration-500 group-hover/all:rotate-45"
              />
            </Link>
          </motion.div>
        </motion.div>

        {/* Products */}
        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <LoaderCircle size={32} className="animate-spin text-[#7d6330]" />
          </div>
        ) : isError ? (
          <div className="rounded-2xl bg-white py-16 text-center">
            <ShoppingBag size={35} className="mx-auto mb-4 text-[#7d6330]" />
            <p className="text-sm text-gray-500">
              Unable to load products right now. Please try again later.
            </p>
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl bg-white py-16 text-center">
            <ShoppingBag size={35} className="mx-auto mb-4 text-[#7d6330]" />
            <p className="text-sm text-gray-500">
              No products available at the moment.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-8 gap-y-20 sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-28">
            {products.slice(0, 8).map((product, index) => {
              const shape = shapes[index % shapes.length];
              const c = index % 4;
              const productImage = images[String(product.id)];

              return (
                <div
                  key={product.id}
                  className={`${waveOffsets[index % 4]} sm:max-lg:even:translate-y-14 max-sm:odd:pr-6 max-sm:even:pl-6`}
                >
                  <motion.article
                    custom={c}
                    variants={cardV}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true, amount: 0.15 }}
                    className="group"
                  >
                    <Link
                      to={`/products/${product.id}`}
                      className="relative block"
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute inset-0 translate-x-3 translate-y-3 border border-gold/70 transition duration-700 group-hover:translate-x-1.5 group-hover:translate-y-1.5 ${shape}`}
                      />

                      <motion.div
                        custom={c}
                        variants={imageV}
                        className={`relative aspect-[3/4] w-full overflow-hidden bg-[#f4efe4] shadow-[0_30px_60px_-30px_rgba(16,38,31,.55)] ${shape}`}
                      >
                        <motion.div
                          custom={c}
                          variants={zoomV}
                          className="absolute inset-0"
                        >
                          {productImage ? (
                            <img
                              src={getImageUrl(productImage)}
                              alt={product.name}
                              loading="lazy"
                              className="h-full w-full object-cover object-center transition-transform duration-[1400ms] ease-out group-hover:scale-110"
                              onError={(event) => {
                                event.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <ShoppingBag
                                size={55}
                                strokeWidth={1}
                                className="text-[#7d6330]/40"
                              />
                            </div>
                          )}
                        </motion.div>

                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-forest/35 via-transparent to-transparent opacity-0 transition duration-700 group-hover:opacity-100"
                        />

                        <span className="absolute left-1/2 top-[18%] -translate-x-1/2 whitespace-nowrap rounded-full border border-white/70 bg-white/90 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.15em] text-[#7d6330] shadow-sm backdrop-blur-sm">
                          ELYORA PICK
                        </span>

                        <span className="absolute bottom-5 right-5 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#10261f] shadow-md transition duration-500 group-hover:rotate-45 group-hover:bg-[#10261f] group-hover:text-white">
                          <ArrowUpRight size={19} />
                        </span>
                      </motion.div>
                    </Link>

                    {/* Product Information */}
                    <div className="pt-7 text-center">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#7d6330]">
                        Product #{product.id}
                      </p>

                      <Link to={`/products/${product.id}`}>
                        <h3 className="mt-2 line-clamp-1 font-display text-xl capitalize text-[#10261f] transition-colors duration-300 hover:text-[#7d6330]">
                          {product.name}
                        </h3>
                      </Link>

                      <p className="mx-auto mt-2 line-clamp-2 min-h-10 max-w-[16rem] text-xs leading-5 text-forest/60">
                        {product.description ||
                          "Discover more about this product."}
                      </p>

                      <div className="mx-auto mt-5 flex max-w-[16rem] items-center justify-between border-t border-forest/15 pt-4 text-left">
                        <div>
                          <p className="text-[9px] uppercase tracking-wider text-forest/50">
                            Price
                          </p>
                          <span className="mt-1 block text-lg font-bold text-[#10261f]">
                            ₹{Number(product.price || 0).toFixed(2)}
                          </span>
                        </div>

                        <Link
                          to={`/products/${product.id}`}
                          className="rounded-full bg-[#10261f] px-4 py-2.5 text-xs font-semibold text-white transition duration-300 hover:bg-[#7d6330]"
                        >
                          View product
                        </Link>
                      </div>
                    </div>
                  </motion.article>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default ProductSection;
