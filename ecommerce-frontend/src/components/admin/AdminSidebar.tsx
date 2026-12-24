
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    ShoppingBag,
    Package,
    Boxes,
    TicketPercent,
    Users,
    Truck,
    CreditCard,
    Settings,
    Tag,
    FolderTree,
    MessageSquare,
    Store,
    ChevronRight,
    Menu,
    X,
} from "lucide-react";

const navigation = [
    { label: "Dashboard", path: "/admin", icon: LayoutDashboard, end: true },
    { label: "Orders", path: "/admin/orders", icon: ShoppingBag },
    { label: "Products", path: "/admin/products", icon: Package },
    { label: "Inventory", path: "/admin/inventory", icon: Boxes },
    { label: "Coupons", path: "/admin/coupons", icon: TicketPercent },
    { label: "Customers", path: "/admin/customers", icon: Users },
    { label: "Shipments", path: "/admin/shipments", icon: Truck },
    { label: "Payments", path: "/admin/payments", icon: CreditCard },
    { label: "Contact Messages", path: "/admin/contact-messages", icon: MessageSquare },
    { label: "Attributes", path: "/admin/attributes", icon: Tag },
    { label: "Categories", path: "/admin/categories", icon: FolderTree },
    { label: "Settings", path: "/admin/settings", icon: Settings },
];

export default function AdminSidebar() {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const SidebarContent = () => (
        <div className="flex h-full min-h-0 flex-col bg-[#142435] text-white">

            {/* Header */}
            <div className="flex h-20 shrink-0 items-center justify-between border-b border-white/10 px-6">
                <Link
                    to="/admin"
                    onClick={() => setSidebarOpen(false)}
                    className="flex items-center gap-3"
                >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1f5c46]">
                        <ShoppingBag size={22} />
                    </div>

                    <div>
                        <h1 className="text-xl font-bold tracking-[0.15em]">
                            ELYORA
                        </h1>
                        <p className="text-[10px] tracking-[0.22em] text-slate-400">
                            ADMINISTRATION
                        </p>
                    </div>
                </Link>

                <button
                    type="button"
                    aria-label="Close sidebar"
                    onClick={() => setSidebarOpen(false)}
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 lg:hidden"
                >
                    <X size={20} />
                </button>
            </div>

            {/* Navigation */}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-7">
                <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
                    Main Menu
                </p>

                <nav className="space-y-2 pb-4">
                    {navigation.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.end}
                                onClick={() => setSidebarOpen(false)}
                                className={({ isActive }) =>
                                    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${isActive
                                        ? "bg-[#1f5c46] text-white shadow-lg shadow-[#1f5c46]/10"
                                        : "text-slate-400 hover:bg-white/5 hover:text-white"
                                    }`
                                }
                            >
                                <Icon size={19} className="shrink-0" />

                                <span className="flex-1">
                                    {item.label}
                                </span>

                                {item.end && (
                                    <ChevronRight size={16} />
                                )}
                            </NavLink>
                        );
                    })}
                </nav>
            </div>

            {/* Footer */}
            <div className="shrink-0 border-t border-white/10 p-5">
                <div className="mb-4 rounded-xl bg-white/5 p-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1f5c46] font-bold">
                            A
                        </div>

                        <div>
                            <p className="text-sm font-semibold">
                                Administrator
                            </p>
                            <p className="text-xs text-slate-400">
                                Store Management
                            </p>
                        </div>
                    </div>
                </div>

                <Link
                    to="/"
                    onClick={() => setSidebarOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white"
                >
                    <Store size={18} />
                    Visit Store
                </Link>
            </div>
        </div>
    );

    return (
        <>
            {/* Desktop Sidebar */}
            <aside className="fixed inset-y-0 left-0 z-40 hidden h-screen w-[260px] lg:block">
                <SidebarContent />
            </aside>

            {/* Mobile Menu Button */}
            <button
                type="button"
                aria-label="Open admin sidebar"
                onClick={() => setSidebarOpen(true)}
                className="fixed bottom-5 left-5 z-[70] flex h-12 w-12 items-center justify-center rounded-xl bg-[#142435] text-white shadow-xl lg:hidden"
            >
                <Menu size={24} />
            </button>

            {/* Mobile Sidebar */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-[80] lg:hidden">
                    <button
                        type="button"
                        aria-label="Close sidebar overlay"
                        onClick={() => setSidebarOpen(false)}
                        className="absolute inset-0 bg-black/50"
                    />

                    <aside className="absolute inset-y-0 left-0 h-full w-[280px] shadow-2xl">
                        <SidebarContent />
                    </aside>
                </div>
            )}
        </>
    );
}
