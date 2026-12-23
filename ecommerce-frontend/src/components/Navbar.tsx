
import { useState, useEffect, type FormEvent } from "react";
import {
  Link,
  NavLink,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import {
  ShoppingBag,
  Search,
  Heart,
  UserRound,
  Menu,
  X,
  LogOut,
  ChevronDown,
  Package,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import API from "../api/axios";

interface Cart {
  id: number;
  user: number | string;
}

interface CartItem {
  cart: number | string;
  quantity: number | string;
}

interface PaginatedResponse<T> {
  results?: T[];
}

type ApiList<T> = T[] | PaginatedResponse<T>;

interface NavLinkItem {
  name: string;
  path: string;
}

function getLoggedInUserId(): number | null {
  try {
    const token = localStorage.getItem("access");

    if (!token) return null;

    const payload = token.split(".")[1];

    if (!payload) return null;

    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");

    const decoded = JSON.parse(
      atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=")),
    ) as { user_id?: number | string };

    const userId = Number(decoded.user_id);

    return Number.isFinite(userId) && userId > 0 ? userId : null;
  } catch {
    return null;
  }
}

async function fetchCartCount(): Promise<number> {
  const userId = getLoggedInUserId();

  if (!userId) return 0;

  const [cartResponse, itemsResponse] = await Promise.all([
    API.get<ApiList<Cart>>("carts/"),
    API.get<ApiList<CartItem>>("cart-items/"),
  ]);

  const carts = Array.isArray(cartResponse.data)
    ? cartResponse.data
    : cartResponse.data.results ?? [];

  const items = Array.isArray(itemsResponse.data)
    ? itemsResponse.data
    : itemsResponse.data.results ?? [];

  const currentCart = carts.find(
    (cart) => Number(cart.user) === userId,
  );

  if (!currentCart) return 0;

  return items
    .filter((item) => Number(item.cart) === Number(currentCart.id))
    .reduce((sum, item) => sum + Number(item.quantity || 0), 0);
}

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [scrolled, setScrolled] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const { isAuthenticated, logout } = useAuth();

  // TanStack Query: Navbar cart count
  const { data: cartCount = 0 } = useQuery({
    queryKey: ["navbar-cart-count"],
    queryFn: fetchCartCount,
    enabled: isAuthenticated,
    staleTime: 1000 * 60 * 5,
  });

  // Reset cart count when logged out
  useEffect(() => {
    if (!isAuthenticated) {
      queryClient.setQueryData(["navbar-cart-count"], 0);
    }
  }, [isAuthenticated, queryClient]);

  // Listen for cart updates from other components
  useEffect(() => {
    const refreshCartCount = () => {
      if (isAuthenticated) {
        queryClient.invalidateQueries({
          queryKey: ["navbar-cart-count"],
        });
      }
    };

    window.addEventListener("cartUpdated", refreshCartCount);

    return () => {
      window.removeEventListener("cartUpdated", refreshCartCount);
    };
  }, [isAuthenticated, queryClient]);

  // Presentation only: clear navbar over the homepage video
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);

    onScroll();

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const clear =
    location.pathname === "/" && !scrolled && !menuOpen && !searchOpen;

  const navLinks: NavLinkItem[] = [
    { name: "Home", path: "/" },
    { name: "Shop", path: "/products" },
    { name: "Categories", path: "/categories" },
    { name: "Contact", path: "/contact" },
  ];

  // Search products
  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const query = searchTerm.trim();

    if (!query) return;

    navigate(`/products?search=${encodeURIComponent(query)}`);

    setSearchOpen(false);
    setMenuOpen(false);
    setSearchTerm("");
  };

  // Logout
  const handleLogout = () => {
    logout();

    queryClient.setQueryData(["navbar-cart-count"], 0);

    queryClient.removeQueries({
      queryKey: ["navbar-cart-count"],
    });

    setMenuOpen(false);
    navigate("/login");
  };

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `relative py-2 text-sm transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:bg-gold after:transition-transform after:duration-500 hover:after:scale-x-100 ${
      isActive
        ? "text-[#7d6330] after:scale-x-100"
        : "after:scale-x-0 text-gray-700 hover:text-[#7d6330]"
    }`;

  return (
    <header
      data-clear={clear || undefined}
      className="transition-colors duration-500 sticky top-0 z-50 border-b border-forest/10 bg-ivory/95 backdrop-blur-md"
    >
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        {/* Main Navbar */}
        <div className="flex h-20 items-center justify-between">
          {/* Logo */}
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="flex shrink-0 items-center gap-2.5"
          >
            <span className="font-display text-2xl tracking-[0.3em] text-[#10261f]">
              ELYORA
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-8 md:flex">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === "/"}
                className={navClass}
              >
                {link.name}
              </NavLink>
            ))}

            {isAuthenticated && (
              <NavLink to="/my-orders" className={navClass}>
                My Orders
              </NavLink>
            )}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1 sm:gap-3">
            {/* Search */}
            <button
              type="button"
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2.5 text-gray-600 transition hover:text-[#7d6330]"
              aria-label="Search products"
            >
              {searchOpen ? <X size={21} /> : <Search size={21} />}
            </button>

            {/* Wishlist */}
            <Link
              to="/wishlist"
              className="hidden p-2.5 text-gray-600 transition hover:text-[#7d6330] sm:flex"
              aria-label="Wishlist"
            >
              <Heart size={21} />
            </Link>

            {/* Profile */}
            {isAuthenticated ? (
              <div className="group relative hidden sm:block">
                <button
                  type="button"
                  className="flex items-center gap-1.5 p-2.5 text-gray-600 transition hover:text-[#7d6330]"
                  aria-label="Profile menu"
                >
                  <UserRound size={21} />
                  <ChevronDown size={15} />
                </button>

                <div className="absolute right-0 top-full hidden w-48 pt-2 group-hover:block group-focus-within:block">
                  <div className="rounded-xl border border-gray-100 bg-white p-2 shadow-lg">
                    <Link
                      to="/profile"
                      className="block rounded-lg px-3 py-2.5 text-sm text-gray-700 hover:bg-[#f4efe4] hover:text-[#7d6330]"
                    >
                      My Profile
                    </Link>

                    <Link
                      to="/my-orders"
                      className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-gray-700 hover:bg-[#f4efe4] hover:text-[#7d6330]"
                    >
                      <Package size={16} />
                      My Orders
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden p-2.5 text-gray-600 transition hover:text-[#7d6330] sm:flex"
                aria-label="Login"
              >
                <UserRound size={21} />
              </Link>
            )}

            {/* Cart */}
            <Link
              to="/cart"
              className="relative p-2.5 text-gray-600 transition hover:text-[#7d6330]"
              aria-label={`Shopping cart, ${cartCount} items`}
            >
              <ShoppingBag size={22} />

              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-[19px] min-w-[19px] items-center justify-center rounded-full border-2 border-white bg-[#7d6330] px-1 text-[10px] font-bold text-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>

            {/* Mobile Menu */}
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-2 text-[#10261f] md:hidden"
              aria-label="Toggle menu"
            >
              {menuOpen ? <X size={23} /> : <Menu size={23} />}
            </button>
          </div>
        </div>

        {/* Search Bar */}
        {searchOpen && (
          <form
            onSubmit={handleSearch}
            className="animate-[unfold_.4s_ease-out] pb-4"
          >
            <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-[#f4efe4] px-4 py-2.5">
              <Search size={19} className="text-[#7d6330]" />

              <input
                type="text"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search for products..."
                autoFocus
                className="flex-1 bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
              />

              <button
                type="submit"
                className="rounded-lg bg-[#10261f] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#7d6330]"
              >
                Search
              </button>
            </div>
          </form>
        )}

        {/* Mobile Navigation */}
        {menuOpen && (
          <nav className="flex max-h-[calc(100svh-5rem)] animate-[unfold_.5s_ease-out] flex-col gap-1 overflow-y-auto border-t border-gray-100 py-5 md:hidden">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === "/"}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-3 text-sm font-medium transition ${
                    isActive
                      ? "bg-[#f4efe4] text-[#7d6330]"
                      : "text-gray-700 hover:bg-[#f4efe4]"
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}

            <Link
              to="/wishlist"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-3 text-sm text-gray-700 hover:bg-[#f4efe4]"
            >
              Wishlist
            </Link>

            {isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-3 text-sm text-gray-700 hover:bg-[#f4efe4]"
                >
                  My Profile
                </Link>

                <Link
                  to="/my-orders"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-3 text-sm font-medium text-[#7d6330] hover:bg-[#f4efe4]"
                >
                  <Package size={17} />
                  My Orders
                </Link>

                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 rounded-lg px-3 py-3 text-left text-sm text-red-600 hover:bg-red-50"
                >
                  <LogOut size={17} />
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-3 text-sm text-gray-700 hover:bg-[#f4efe4]"
              >
                Login / Register
              </Link>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}

export default Navbar;
