
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { AxiosError } from "axios";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  LayoutGrid,
  LoaderCircle,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";

import CategoryMedia from "../../components/CategoryMedia";
import Navbar from "../../components/Navbar";
import API from "../../api/axios";

interface Category {
  id: number;
  name: string;
}

interface ApiList<T> {
  results?: T[];
}

interface ApiError {
  detail?: string;
}

const getCategoryImage = (name = ""): string => {
  const category = name.toLowerCase();

  if (category.includes("fashion") || category.includes("cloth"))
    return "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1000&q=85";

  if (category.includes("beauty") || category.includes("skin"))
    return "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=1000&q=85";

  if (category.includes("electronic") || category.includes("tech"))
    return "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1000&q=85";

  if (category.includes("home") || category.includes("living"))
    return "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1000&q=85";

  if (category.includes("accessor"))
    return "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=1000&q=85";

  if (category.includes("shoe") || category.includes("footwear"))
    return "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1000&q=85";

  return "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1000&q=85";
};

const fetchCategories = async (): Promise<Category[]> => {
  const response = await API.get<
    Category[] | ApiList<Category>
  >("categories/");

  const data = response.data;

  return Array.isArray(data) ? data : data.results || [];
};

function Categories() {
  const [activeId, setActiveId] = useState<number | null>(null);

  const {
    data: categories = [],
    isPending: loading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["categories-page"],
    queryFn: fetchCategories,
    staleTime: 1000 * 60 * 5,
  });

  const active =
    categories.find((category) => category.id === activeId) ||
    categories[0];

  useEffect(() => {
    if (isError) {
      const apiError = error as AxiosError<ApiError>;

      console.error(
        "Categories API Error:",
        apiError.response?.data || apiError.message,
      );

      toast.error("Unable to load categories");
    }
  }, [isError, error]);

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#f4efe4]">
        <section className="relative isolate overflow-hidden bg-[#10261f]">
          <div className="absolute inset-0 -z-20">
            <CategoryMedia
              still
              name={categories[0]?.name}
              image={getCategoryImage(categories[0]?.name)}
            />
          </div>

          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#10261f]/95 via-[#10261f]/80 to-[#10261f]/40" />

          <div className="mx-auto max-w-7xl px-6 py-24 sm:px-8 lg:px-12 lg:py-32">
            <div className="max-w-2xl animate-[categoryEnter_800ms_ease-out_both]">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#b8e3d5] backdrop-blur-sm">
                <Sparkles size={15} />
                Explore ELYORA
              </div>

              <h1 className="mt-7 text-4xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl">
                Find your style.
                <span className="block font-light text-[#b8e3d5]">
                  Discover your collection.
                </span>
              </h1>

              <p className="mt-6 max-w-lg text-sm leading-8 text-white/75 sm:text-base">
                Explore thoughtfully selected collections and discover
                something special for every part of your everyday life.
              </p>
            </div>
          </div>
        </section>

        <section className="relative isolate bg-forest">
          {active && (
            <div aria-hidden="true" className="absolute inset-0 -z-10">
              <div className="sticky top-20 h-[calc(100svh-5rem)] overflow-hidden">
                <div
                  key={active.id}
                  className="h-full animate-[unfold_.8s_ease-out]"
                >
                  <CategoryMedia
                    still
                    name={active.name}
                    image={getCategoryImage(active.name)}
                  />
                </div>

                <div className="absolute inset-0 bg-forest/80" />
              </div>
            </div>
          )}

          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
            <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.3em] text-gold">
                  Our collections
                </p>

                <h2 className="mt-3 font-display text-3xl font-semibold text-ivory sm:text-5xl">
                  Shop by Category
                </h2>

                <p className="mt-3 max-w-lg text-sm leading-7 text-ivory/80">
                  Find your favourites from our carefully selected
                  collections.
                </p>
              </div>

              <span className="text-sm font-medium text-ivory/80">
                {categories.length} Collections
              </span>
            </div>

            {loading ? (
              <div className="flex justify-center py-24">
                <LoaderCircle
                  className="animate-spin text-[#1f5c46]"
                  size={35}
                />
              </div>
            ) : isError ? (
              <div className="rounded-2xl bg-white py-20 text-center shadow-sm">
                <LayoutGrid
                  size={45}
                  className="mx-auto text-gray-300"
                />

                <h3 className="mt-4 text-xl font-semibold text-[#10261f]">
                  Unable to load categories
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Please try again.
                </p>

                <button
                  type="button"
                  onClick={() => refetch()}
                  disabled={isFetching}
                  className="mt-5 rounded-full bg-[#10261f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1f5c46] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isFetching ? "Loading..." : "Try again"}
                </button>
              </div>
            ) : categories.length === 0 ? (
              <div className="rounded-2xl bg-white py-20 text-center shadow-sm">
                <LayoutGrid
                  size={45}
                  className="mx-auto text-gray-300"
                />

                <h3 className="mt-4 text-xl font-semibold text-[#10261f]">
                  No categories available
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Please check back later.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {categories.map((category, index) => (
                  <Link
                    key={category.id}
                    onPointerEnter={() => setActiveId(category.id)}
                    onFocus={() => setActiveId(category.id)}
                    to={`/products?category=${category.id}`}
                    className="group relative isolate flex aspect-[4/3] w-full items-end overflow-hidden rounded-2xl bg-[#10261f] shadow-sm transition duration-500 hover:-translate-y-1 hover:shadow-2xl"
                    style={{
                      animation: `categoryEnter 700ms ease-out ${index * 100}ms both`,
                    }}
                  >
                    <div className="absolute inset-0 -z-20">
                      <CategoryMedia
                        name={category.name}
                        image={getCategoryImage(category.name)}
                        className="transition duration-700 group-hover:scale-110"
                      />
                    </div>

                    <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#10261f]/95 via-[#10261f]/25 to-transparent transition duration-500 group-hover:from-[#10261f]/90" />

                    <div className="flex w-full items-end justify-between gap-4 p-6 sm:p-7">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#b8e3d5]">
                          ELYORA COLLECTION
                        </p>

                        <h3 className="mt-3 text-2xl font-semibold capitalize text-white sm:text-3xl">
                          {category.name}
                        </h3>

                        <p className="mt-2 text-xs text-white/75">
                          Explore collection
                        </p>
                      </div>

                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/50 bg-white/10 text-white backdrop-blur-sm transition duration-300 group-hover:rotate-45 group-hover:border-[#b8e3d5] group-hover:bg-[#b8e3d5] group-hover:text-[#10261f]">
                        <ArrowUpRight size={21} />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="px-5 pb-16 sm:px-8 lg:px-12">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 rounded-3xl bg-[#10261f] px-8 py-10 sm:flex-row sm:items-center sm:px-12">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#b8e3d5]">
                Your next favourite awaits
              </p>

              <h2 className="mt-3 text-2xl font-semibold text-white sm:text-3xl">
                Discover more. Shop better.
              </h2>
            </div>

            <Link
              to="/products"
              className="inline-flex items-center gap-3 rounded-full bg-[#b8e3d5] px-7 py-3.5 text-sm font-semibold text-[#10261f] transition hover:-translate-y-1 hover:bg-white"
            >
              Explore products
              <ArrowUpRight size={18} />
            </Link>
          </div>
        </section>
      </main>

      <style>{`
        @keyframes categoryEnter {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </>
  );
}

export default Categories;
