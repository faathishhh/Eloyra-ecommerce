
import { ShoppingBag, Sparkles, ArrowUpRight } from "lucide-react";

function AuthLayout({ title, subtitle, children, footer }) {
    return (
        <div className="min-h-screen bg-[#f4efe4] flex items-center justify-center p-4 md:p-8">

            <div className="w-full max-w-6xl min-h-[680px] bg-white rounded-[28px] shadow-2xl overflow-hidden grid md:grid-cols-2">

                {/* LEFT BRAND SECTION */}

                <div className="relative bg-[#10261f] text-white p-10 md:p-14 flex flex-col justify-between overflow-hidden">

                    <div className="absolute w-80 h-80 bg-teal-500/20 rounded-full blur-3xl -top-20 -left-20" />

                    <div className="absolute w-80 h-80 bg-emerald-400/10 rounded-full blur-3xl -bottom-20 -right-20" />

                    <div className="relative z-10">

                        <div className="flex items-center gap-3">
                            <div className="bg-[#b8e3d5] text-[#10261f] p-2.5 rounded-xl">
                                <ShoppingBag size={25} />
                            </div>

                            <span className="text-2xl font-bold tracking-tight">
                                ELYORA
                            </span>
                        </div>

                    </div>

                    <div className="relative z-10 my-14">

                        <span className="inline-flex items-center gap-2 text-xs tracking-widest uppercase text-[#b8e3d5] border border-white/20 px-4 py-2 rounded-full">
                            <Sparkles size={14} />
                            Your shopping destination
                        </span>

                        <h1 className="text-4xl md:text-5xl font-semibold leading-tight mt-8">
                            Discover a world of
                            <span className="block text-[#b8e3d5]">
                                better shopping.
                            </span>
                        </h1>

                        <p className="text-gray-300 mt-6 leading-7 max-w-sm">
                            Explore products you love, enjoy effortless shopping
                            and make every purchase special.
                        </p>

                        <div className="mt-12 bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-5 max-w-sm">

                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-300">
                                    A better way to shop
                                </span>

                                <ArrowUpRight size={20} className="text-[#b8e3d5]" />
                            </div>

                            <p className="text-lg font-medium mt-3">
                                Find what you love. Love what you find.
                            </p>

                        </div>

                    </div>

                    <div className="relative z-10 text-xs text-gray-400">
                        © 2026 ELYORA. All rights reserved.
                    </div>

                </div>

                {/* RIGHT FORM SECTION */}

                <div className="flex flex-col justify-center px-7 py-12 sm:px-12 md:px-16">

                    <div className="max-w-md w-full mx-auto">

                        <div className="mb-9">
                            <p className="text-sm text-[#1f5c46] font-semibold uppercase tracking-widest mb-3">
                                Welcome to ELYORA
                            </p>

                            <h2 className="text-3xl md:text-4xl font-bold text-[#10261f]">
                                {title}
                            </h2>

                            <p className="text-gray-500 mt-3 text-sm leading-6">
                                {subtitle}
                            </p>
                        </div>

                        {children}

                        <div className="mt-7 text-center text-sm text-gray-500">
                            {footer}
                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default AuthLayout;
