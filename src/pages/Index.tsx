import { Link } from "react-router-dom";
import { ArrowRight, MessageSquare, Fish, Leaf, Box, FlaskConical, Sparkles } from "lucide-react";
import Layout from "@/components/layout/Layout";
import ShopProductCard from "@/components/shop/ShopProductCard";
import { products as fallbackProducts } from "@/data/products";
import { useAdmin } from "@/contexts/AdminContext";
import { useSEO } from "@/hooks/use-seo";

const categoryCards = [
  {
    id: "ornamental-fish",
    name: "Ornamental Fish",
    image: "https://images.unsplash.com/photo-1524704654690-b56c05c78a00?auto=format&fit=crop&w=800&q=80",
    link: "/shop?category=ornamental-fish",
    icon: Fish,
  },
  {
    id: "aquatic-plants",
    name: "Aquatic Plants",
    image: "https://images.unsplash.com/photo-1584282479905-24d1933a32dc?auto=format&fit=crop&w=800&q=80",
    link: "/shop?category=aquarium-plants",
    icon: Leaf,
  },
  {
    id: "aquariums-setup",
    name: "Aquariums & Setup",
    image: "https://images.unsplash.com/photo-1546026423-cc4642628d2b?auto=format&fit=crop&w=800&q=80",
    link: "/shop?category=filters",
    icon: Box,
  },
  {
    id: "food-care-products",
    name: "Food & Care Products",
    image: "https://images.unsplash.com/photo-1520302630591-fd1c66edc19d?auto=format&fit=crop&w=800&q=80",
    link: "/shop?category=fish-food",
    icon: FlaskConical,
  },
];

const Index = () => {
  const { adminProducts } = useAdmin();

  // Prefer the 4 reference featured products or top items
  const allProducts = adminProducts && adminProducts.length > 0 ? adminProducts : fallbackProducts;
  
  // Find or slice the 4 featured products
  const featuredProducts = [
    allProducts.find((p) => p.name === "Guppy") || allProducts[0],
    allProducts.find((p) => p.name === "Neon Tetra") || allProducts[1],
    allProducts.find((p) => p.name === "Cherry Shrimp") || allProducts[2],
    allProducts.find((p) => p.name === "Betta Fish") || allProducts[3],
  ].filter(Boolean);

  useSEO({
    title: "CBR AQUA CULTURE — Beauty of Aquatic Life",
    description: "Premium ornamental fish, lush aquatic plants and everything you need for a thriving aquarium.",
    path: "/",
  });

  return (
    <Layout noPaddingTop>
      <div className="relative overflow-hidden bg-gradient-to-b from-sky-50/70 via-sky-100/30 to-white dark:from-[#070b13] dark:via-[#0a1220] dark:to-[#070b13] pt-24 sm:pt-28 pb-16 transition-colors duration-300">
        
        {/* Subtle Decorative Floating Bubbles (Matching Template) */}
        <div className="absolute top-24 right-1/4 w-7 h-7 rounded-full border border-sky-300/50 dark:border-sky-500/30 pointer-events-none animate-pulse" />
        <div className="absolute top-36 right-1/3 w-4 h-4 rounded-full border border-sky-300/40 dark:border-sky-500/20 pointer-events-none" />
        <div className="absolute top-48 right-1/4 w-10 h-10 rounded-full border border-sky-300/30 dark:border-sky-500/20 pointer-events-none" />

        {/* 1. HERO SECTION (Matches Reference Template) */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left Content Column */}
            <div className="lg:col-span-6 z-10">
              {/* Tagline / Subtitle */}
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xs sm:text-sm font-semibold tracking-wider text-slate-500 dark:text-slate-400 uppercase">
                  BRING HOME THE
                </span>
                <span className="h-[1px] w-12 bg-slate-400 dark:bg-slate-600" />
              </div>

              {/* Main Headline */}
              <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-[#0a2540] dark:text-white leading-[1.1] mb-6">
                Beauty of{" "}
                <span className="italic text-sky-600 dark:text-sky-400 font-serif block sm:inline">
                  Aquatic Life
                </span>
              </h1>

              {/* Description */}
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-lg mb-8">
                Premium ornamental fish, lush aquatic plants and everything you need for a thriving aquarium.
              </p>

              {/* Amber / Gold CTA Button */}
              <Link
                to="/shop"
                className="inline-flex items-center gap-3 px-7 py-3.5 rounded-full bg-[#f59e0b] hover:bg-[#d97706] text-slate-950 font-bold text-sm sm:text-base shadow-lg shadow-amber-500/25 transition-all duration-300 hover:gap-4 hover:shadow-amber-500/35"
              >
                <span>Explore Our Collection</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Right Visual: Organic Teardrop Frame with Royal Blue Betta & Greenery */}
            <div className="lg:col-span-6 relative flex justify-center lg:justify-end">
              {/* Water wave backdrop accents */}
              <div className="absolute -inset-4 bg-gradient-to-tr from-sky-200/50 via-sky-100/40 to-transparent dark:from-sky-900/20 dark:via-sky-800/10 rounded-full blur-2xl pointer-events-none" />

              {/* Floating Bubbles near visual */}
              <div className="absolute -top-6 left-12 w-6 h-6 rounded-full border border-sky-400/50 dark:border-sky-400/30 pointer-events-none" />
              <div className="absolute top-4 left-6 w-3 h-3 rounded-full border border-sky-400/40 dark:border-sky-400/20 pointer-events-none" />
              <div className="absolute -bottom-4 right-16 w-8 h-8 rounded-full border border-sky-400/40 dark:border-sky-400/20 pointer-events-none" />

              {/* Teardrop / Curved Masked Aquarium Visual (Matches Reference Screenshot) */}
              <div className="relative w-full max-w-[500px] aspect-[4/3] sm:aspect-[1.15/1] rounded-[2.5rem] sm:rounded-[3.5rem] overflow-hidden shadow-2xl border-4 border-white/80 dark:border-slate-800/80 bg-sky-900 group">
                <img
                  src="https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=1200&q=85"
                  alt="Vibrant Blue Betta fish in lush planted aquarium"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a2540]/30 via-transparent to-transparent pointer-events-none" />
              </div>
            </div>

          </div>
        </section>

        {/* 2. SHOP BY CATEGORY SECTION */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          {/* Section Header with Side Accents */}
          <div className="flex items-center justify-center gap-4 mb-10">
            <span className="h-[1px] w-12 sm:w-20 bg-slate-300 dark:bg-slate-700" />
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#0a2540] dark:text-white tracking-tight">
              Shop by Category
            </h2>
            <span className="h-[1px] w-12 sm:w-20 bg-slate-300 dark:bg-slate-700" />
          </div>

          {/* Categories Grid (4 items matching reference) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categoryCards.map((category) => {
              const Icon = category.icon;
              return (
                <Link
                  key={category.id}
                  to={category.link}
                  className="group rounded-3xl bg-white dark:bg-[#0f172a] border border-slate-200/80 dark:border-slate-800/80 p-2.5 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col hover:-translate-y-1.5"
                >
                  {/* Category Image */}
                  <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-sky-50 dark:bg-slate-900">
                    <img
                      src={category.image}
                      alt={category.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-108"
                      loading="lazy"
                    />
                  </div>

                  {/* Bottom Rounded Pill Banner */}
                  <div className="mt-3 px-3 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 flex items-center justify-between group-hover:bg-sky-50 dark:group-hover:bg-sky-950/40 transition-colors">
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                      <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                        {category.name}
                      </span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-600 dark:group-hover:text-sky-400 group-hover:translate-x-1 transition-all" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 3. ABOUT BANNER / COMMUNITY SECTION */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left Column: Glass Rimless Nature Aquarium Tank */}
            <div className="lg:col-span-6">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white/80 dark:border-slate-800 bg-sky-950 group">
                <img
                  src="https://images.unsplash.com/photo-1546026423-cc4642628d2b?auto=format&fit=crop&w=1200&q=85"
                  alt="Rimless nature planted aquarium tank with schooling tetras"
                  className="w-full aspect-[4/3] object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
            </div>

            {/* Right Column: About Content */}
            <div className="lg:col-span-6 relative">
              {/* Floating bubbles */}
              <div className="absolute -top-10 right-6 w-7 h-7 rounded-full border border-sky-300/50 dark:border-sky-500/30 pointer-events-none" />
              <div className="absolute -top-2 right-16 w-4 h-4 rounded-full border border-sky-300/40 dark:border-sky-500/20 pointer-events-none" />

              {/* Label */}
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs sm:text-sm font-bold tracking-wider text-sky-600 dark:text-sky-400 uppercase">
                  ABOUT CBR AQUA CULTURE
                </span>
                <span className="h-[1px] w-12 bg-sky-600 dark:bg-sky-400" />
              </div>

              {/* Title */}
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#0a2540] dark:text-white leading-[1.2] mb-5">
                More than an Aquarium Shop, we are a community for aquarium lovers.
              </h2>

              {/* Description */}
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed mb-8">
                Discover the joy of aquatic life with our premium products, expert advice and a passion for nature.
              </p>

              {/* Outlined Pill Button */}
              <Link
                to="/about"
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full border-2 border-[#0a2540] dark:border-sky-400 text-[#0a2540] dark:text-sky-400 hover:bg-[#0a2540] hover:text-white dark:hover:bg-sky-400 dark:hover:text-slate-950 font-semibold text-sm transition-all duration-300 hover:gap-3"
              >
                <span>Know More About Us</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

          </div>
        </section>

        {/* 4. FEATURED PRODUCTS SECTION */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          {/* Section Header with Side Accents */}
          <div className="flex items-center justify-center gap-4 mb-10">
            <span className="h-[1px] w-12 sm:w-20 bg-slate-300 dark:bg-slate-700" />
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#0a2540] dark:text-white tracking-tight">
              Featured Products
            </h2>
            <span className="h-[1px] w-12 sm:w-20 bg-slate-300 dark:bg-slate-700" />
          </div>

          {/* 4 Product Cards Grid (Matching Guppy, Neon Tetra, Cherry Shrimp, Betta Fish in reference) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ShopProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* 5. CALL TO ACTION BANNER (Bottom Floating Ribbon) */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
          <div className="relative rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-sky-100 via-sky-200 to-sky-100 dark:from-[#0c243b] dark:via-[#11314f] dark:to-[#0c243b] border border-sky-200/80 dark:border-sky-800/40 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
            
            {/* Left: Leaf Motif & Callout */}
            <div className="flex items-center gap-4 text-center md:text-left">
              <div className="w-12 h-12 rounded-2xl bg-white/70 dark:bg-slate-800/80 border border-sky-200 dark:border-sky-700 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0 shadow-sm">
                <Leaf className="w-6 h-6 stroke-[1.8]" />
              </div>
              <div>
                <span className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 block">
                  Let's create your
                </span>
                <span className="font-serif italic text-xl sm:text-2xl font-bold text-[#0a2540] dark:text-sky-300 leading-tight">
                  own underwater paradise!
                </span>
              </div>
            </div>

            {/* Vertical Divider */}
            <div className="hidden md:block h-12 w-[1px] bg-sky-300/70 dark:bg-sky-700/50" />

            {/* Middle: WhatsApp Chat Action */}
            <a
              href="https://wa.me/919481816563"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 group"
            >
              <div className="w-12 h-12 rounded-full bg-[#25d366] text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform shrink-0">
                <MessageSquare className="w-6 h-6 fill-current" />
              </div>
              <div className="text-left">
                <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white block group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                  Chat with us
                </span>
                <span className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 block">
                  for queries &amp; orders
                </span>
              </div>
            </a>

            {/* Right: Visit Store Button */}
            <Link
              to="/shop"
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#0a2540] hover:bg-[#06182a] dark:bg-sky-600 dark:hover:bg-sky-500 text-white font-semibold text-sm shadow-md transition-all duration-300 hover:gap-3 shrink-0"
            >
              <span>Visit Our Store</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

          </div>
        </section>

      </div>
    </Layout>
  );
};

export default Index;
