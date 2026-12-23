
import { useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { ArrowUpRight, Layers, LoaderCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { Curtain } from "./motion";
import CategoryMedia from "./CategoryMedia";
import API from "../api/axios";

interface Category {
  id: number | string;
  name: string;
}

type CategoryApiResponse =
  | Category[]
  | {
      results?: Category[];
    };

const getCategoryImage = (name = ""): string => {
  const category = name.toLowerCase();

  if (category.includes("fashion") || category.includes("cloth"))
    return "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900&q=85";

  if (category.includes("beauty") || category.includes("skin"))
    return "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=900&q=85";

  if (category.includes("electronic") || category.includes("tech"))
    return "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=900&q=85";

  if (category.includes("home") || category.includes("living"))
    return "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=900&q=85";

  if (category.includes("accessor"))
    return "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=900&q=85";

  return "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=900&q=85";
};

function CategorySection() {
  const {
    data: categories = [],
    isPending: loading,
    isError,
    error,
  } = useQuery<Category[]>({
    queryKey: ["home-categories"],
    queryFn: async () => {
      const response = await API.get<CategoryApiResponse>("categories/");

      return Array.isArray(response.data)
        ? response.data
        : response.data.results || [];
    },
    staleTime: 1000 * 60 * 5,
  });

  if (isError) {
    const errorMessage =
      error instanceof AxiosError
        ? error.response?.data || error.message
        : error instanceof Error
          ? error.message
          : error;

    console.error("Home Categories API Error:", errorMessage);
  }

  return (
    <section className="bg-ivory px-5 py-20 sm:px-8 lg:px-12 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <h2 className="mt-3 text-3xl font-display text-forest sm:text-5xl">
              Explore our collections
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-7 text-gray-500">
              Discover thoughtfully selected collections for every style and
              every part of your everyday life.
            </p>
          </div>

          <Link
            to="/categories"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#7d6330] transition hover:gap-3"
          >
            View all collections
            <ArrowUpRight size={17} />
          </Link>
        </div>

        {loading ? (
          <div className="flex min-h-60 items-center justify-center">
            <LoaderCircle className="animate-spin text-[#7d6330]" size={30} />
          </div>
        ) : isError ? (
          <div className="rounded-2xl bg-[#f4efe4] py-16 text-center">
            <Layers className="mx-auto mb-3 text-[#7d6330]" size={32} />
            <p className="text-sm text-gray-500">
              Unable to load collections right now. Please try again later.
            </p>
          </div>
        ) : categories.length === 0 ? (
          <div className="rounded-2xl bg-[#f4efe4] py-16 text-center">
            <Layers className="mx-auto mb-3 text-[#7d6330]" size={32} />
            <p className="text-sm text-gray-500">
              No collections available yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-flow-dense gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category, index) => (
              <Curtain
                key={category.id}
                delay={(index % 3) * 0.12}
                className={index % 5 === 0 ? "sm:col-span-2" : ""}
              >
                <Link
                  to="/products"
                  className="group relative isolate flex h-80 w-full items-end overflow-hidden bg-forest lg:h-[28rem]"
                >
                  <div className="absolute inset-0 -z-20">
                    <CategoryMedia
                      name={category.name}
                      image={getCategoryImage(category.name)}
                      className="transition duration-700 group-hover:scale-110"
                    />
                  </div>

                  <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#10261f]/90 via-[#10261f]/20 to-transparent transition duration-500 group-hover:from-[#10261f]/95" />

                  <div className="flex w-full items-end justify-between gap-4 p-7 sm:p-8">
                    <div>
                      <h3 className="mt-3 font-display text-3xl capitalize text-white sm:text-3xl">
                        {category.name}
                      </h3>

                      <p className="mt-2 text-xs text-white/70">
                        Discover the collection
                      </p>
                    </div>

                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/50 bg-white/10 text-white backdrop-blur-sm transition duration-300 group-hover:rotate-45 group-hover:bg-[#e3cf9f] group-hover:text-[#10261f]">
                      <ArrowUpRight size={20} />
                    </span>
                  </div>
                </Link>
              </Curtain>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default CategorySection;
