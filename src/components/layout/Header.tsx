import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
  Menu, Search, ShoppingBag, Heart, User, ChevronDown, 
  Sun, Moon, Sparkles, Fish, Leaf, Box, FlaskConical 
} from "lucide-react";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { useCart } from "@/components/cart/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { useAdmin } from "@/contexts/AdminContext";
import { useTheme } from "@/contexts/ThemeContext";
import { toast } from "sonner";

const navLinks = [
  { label: "Home", href: "/" },
  { 
    label: "Shop", 
    href: "/shop",
    hasDropdown: true,
    subItems: [
      { label: "All Products", href: "/shop", icon: Sparkles },
      { label: "Ornamental Fish", href: "/shop?category=ornamental-fish", icon: Fish },
      { label: "Aquatic Plants", href: "/shop?category=aquarium-plants", icon: Leaf },
      { label: "Aquariums & Setup", href: "/shop?category=filters", icon: Box },
      { label: "Food & Care Products", href: "/shop?category=fish-food", icon: FlaskConical },
    ]
  },
  { label: "About Us", href: "/about" },
  { label: "Care Guide", href: "/services" },
  { label: "Contact", href: "/contact" },
];

const Header = () => {
  const { totalItems, setIsOpen } = useCart();
  const { isAuthenticated, user } = useAuth();
  const { siteSettings } = useAdmin();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [shopDropdownOpen, setShopDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 15);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShopDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  const handleWishlistClick = () => {
    toast.info("Wishlist feature active — click on products to view & bookmark!");
  };

  return (
    <header
      className={`fixed left-0 right-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/95 dark:bg-[#070b13]/95 backdrop-blur-md shadow-sm border-b border-sky-100 dark:border-slate-800/80 py-2.5"
          : "bg-white/80 dark:bg-[#070b13]/85 backdrop-blur-sm border-b border-sky-100/60 dark:border-slate-800/50 py-3.5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Left: Brand Logo & Tagline */}
        <div className="flex items-center gap-3">
          {/* Mobile menu sheet */}
          <div className="lg:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <button
                  aria-label="Open menu"
                  className="w-10 h-10 flex items-center justify-center rounded-xl bg-sky-50 dark:bg-slate-800/80 border border-sky-100 dark:border-slate-700 text-slate-800 dark:text-white hover:text-sky-600 transition-colors"
                >
                  <Menu className="h-5 w-5" />
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80 bg-white dark:bg-[#070b13] border-r border-sky-100 dark:border-slate-800 p-6 text-slate-800 dark:text-white">
                <SheetTitle className="sr-only">CBR AQUA Navigation</SheetTitle>
                
                <div className="flex items-center gap-3 mb-8 pb-4 border-b border-sky-100 dark:border-slate-800">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-sky-500 to-blue-700 flex items-center justify-center text-white shadow-md shadow-sky-500/20">
                    <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 16.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.4z" />
                    </svg>
                  </div>
                  <div>
                    <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white block font-serif">
                      {siteSettings.brandName || "CBR AQUA CULTURE"}
                    </span>
                    <span className="text-[10px] tracking-wider text-sky-600 dark:text-sky-400 font-medium block">
                      Explore • Care • Enjoy
                    </span>
                  </div>
                </div>

                {/* Mobile Search */}
                <form onSubmit={handleSearch} className="relative mb-6">
                  <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search for fish, plants..."
                    className="w-full bg-sky-50/70 dark:bg-slate-900/80 border border-sky-100 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 pl-10 pr-4 py-2.5 rounded-full focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  />
                </form>

                <nav className="flex flex-col gap-1.5">
                  {navLinks.map((link) => (
                    <Link
                      key={link.label}
                      to={link.href}
                      className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                        isActive(link.href)
                          ? "bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 font-semibold"
                          : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-sky-50/50 dark:hover:bg-slate-800/50"
                      }`}
                    >
                      {link.label}
                    </Link>
                  ))}
                  
                  <div className="pt-4 border-t border-sky-100 dark:border-slate-800 mt-4 flex items-center justify-between">
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Theme Mode</span>
                    <button
                      type="button"
                      onClick={toggleTheme}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-sky-50 dark:bg-slate-800 border border-sky-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      {theme === "dark" ? (
                        <>
                          <Moon className="w-3.5 h-3.5 text-sky-400" /> Dark Mode
                        </>
                      ) : (
                        <>
                          <Sun className="w-3.5 h-3.5 text-amber-500" /> Light Mode
                        </>
                      )}
                    </button>
                  </div>
                </nav>
              </SheetContent>
            </Sheet>
          </div>

          {/* Brand Logo Link */}
          <Link to="/" className="flex items-center gap-3 group">
            {/* Logo Icon with Wavy / Fish Style */}
            <div className="relative w-10 h-10 rounded-full bg-gradient-to-tr from-[#0284c7] via-[#0ea5e9] to-[#38bdf8] p-[2px] shadow-sm shadow-sky-500/20 group-hover:scale-105 transition-transform">
              <div className="w-full h-full rounded-full bg-white dark:bg-[#070b13] flex items-center justify-center">
                <svg viewBox="0 0 24 24" className="w-5 h-5 text-sky-600 dark:text-sky-400 fill-current">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 16.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.4z" />
                </svg>
              </div>
            </div>

            {/* Typography */}
            <div className="flex flex-col">
              <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white font-serif leading-tight">
                {siteSettings.brandName || "CBR AQUA CULTURE"}
              </span>
              <span className="text-[10px] tracking-wider text-sky-600 dark:text-sky-400 font-medium leading-none mt-0.5">
                Explore • Care • Enjoy
              </span>
            </div>
          </Link>
        </div>

        {/* Center: Desktop Navigation Bar */}
        <nav className="hidden lg:flex items-center gap-7">
          {navLinks.map((link) => {
            const active = isActive(link.href);
            
            if (link.hasDropdown) {
              return (
                <div key={link.label} className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setShopDropdownOpen(!shopDropdownOpen)}
                    onMouseEnter={() => setShopDropdownOpen(true)}
                    className={`flex items-center gap-1 text-sm font-medium transition-colors py-1 ${
                      active
                        ? "text-sky-600 dark:text-sky-400 font-semibold border-b-2 border-sky-600 dark:border-sky-400"
                        : "text-slate-700 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400"
                    }`}
                  >
                    <span>{link.label}</span>
                    <ChevronDown className="w-3.5 h-3.5 opacity-70 transition-transform duration-200" />
                  </button>

                  {/* Dropdown Menu */}
                  {shopDropdownOpen && (
                    <div 
                      onMouseLeave={() => setShopDropdownOpen(false)}
                      className="absolute top-full left-0 mt-2 w-56 rounded-2xl bg-white dark:bg-[#0f172a] shadow-xl border border-sky-100 dark:border-slate-800 py-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150"
                    >
                      {link.subItems?.map((sub) => {
                        const Icon = sub.icon;
                        return (
                          <Link
                            key={sub.label}
                            to={sub.href}
                            onClick={() => setShopDropdownOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-sky-50 dark:hover:bg-slate-800/60 transition-colors"
                          >
                            <Icon className="w-4 h-4 text-sky-500" />
                            <span>{sub.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={link.label}
                to={link.href}
                className={`text-sm font-medium transition-colors py-1 ${
                  active
                    ? "text-sky-600 dark:text-sky-400 font-semibold border-b-2 border-sky-600 dark:border-sky-400"
                    : "text-slate-700 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls: Search pill, Wishlist, Cart, User, Dark Mode Toggle */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Rounded Pill Search Bar (Matches Reference Image) */}
          <form onSubmit={handleSearch} className="relative hidden md:block">
            <Search className="absolute left-3.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search for fish, plants..."
              className="bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 text-xs text-slate-800 dark:text-white placeholder-slate-400 pl-9 pr-4 py-2 rounded-full w-44 sm:w-52 lg:w-60 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-400 transition-all"
            />
          </form>

          {/* Wishlist Icon */}
          <button
            type="button"
            onClick={handleWishlistClick}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-rose-500 dark:hover:text-rose-400 hover:bg-sky-50 dark:hover:bg-slate-800 transition-colors"
            aria-label="Wishlist"
            title="Wishlist"
          >
            <Heart className="w-4 h-4" />
          </button>

          {/* Cart Bag Icon with circular counter */}
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="relative w-9 h-9 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-sky-50 dark:hover:bg-slate-800 transition-colors"
            aria-label="Shopping Cart"
            title="Shopping Cart"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="absolute -top-0.5 -right-0.5 bg-[#0c2b48] dark:bg-sky-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
              {totalItems}
            </span>
          </button>

          {/* User Account Icon */}
          <Link
            to={isAuthenticated ? "/account" : "/login"}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-sky-50 dark:hover:bg-slate-800 transition-colors"
            aria-label="User Account"
            title={isAuthenticated ? "My Account" : "Sign In"}
          >
            <User className="w-4 h-4" />
          </Link>

          {/* Custom Dark/Light Mode Toggle Switch */}
          <div className="pl-1 border-l border-slate-200 dark:border-slate-800 ml-1">
            <button
              type="button"
              onClick={toggleTheme}
              role="switch"
              aria-checked={theme === "dark"}
              aria-label="Toggle dark and light mode"
              title={`Switch to ${theme === "dark" ? "Light" : "Dark"} mode`}
              className={`relative inline-flex h-6 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-sky-500/20 ${
                theme === "dark" ? "bg-slate-800" : "bg-sky-200"
              }`}
            >
              <span className="sr-only">Toggle theme</span>
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full shadow-md ring-0 transition duration-200 ease-in-out flex items-center justify-center ${
                  theme === "dark" ? "translate-x-6 bg-slate-950" : "translate-x-0 bg-white"
                }`}
              >
                {theme === "dark" ? (
                  <Moon className="w-3 h-3 text-sky-400" />
                ) : (
                  <Sun className="w-3 h-3 text-amber-500" />
                )}
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
