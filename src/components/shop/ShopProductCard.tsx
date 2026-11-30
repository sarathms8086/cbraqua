import { useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingCart, Check } from "lucide-react";
import { Product } from "@/data/products";
import { useCart } from "@/components/cart/CartContext";
import { toast } from "sonner";

interface ShopProductCardProps {
  product: Product;
  unitLabel?: string;
}

const ShopProductCard = ({ product, unitLabel }: ShopProductCardProps) => {
  const { addItem, setIsOpen } = useCart();
  const [added, setAdded] = useState(false);

  const primaryColor = product.colors?.[0];
  const image = primaryColor?.image || "https://images.unsplash.com/photo-1520302630591-fd1c66edc19d?auto=format&fit=crop&w=800&q=80";

  // Check if quantity unit is in details or fallback to "/ pair" for live fish
  const detailUnit = product.details?.find((d) => d.label === "Quantity")?.value;
  const displayPriceLabel = detailUnit || `₹ ${product.price}${unitLabel ? ` / ${unitLabel}` : ""}`;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      size: product.sizes?.[0] || "Standard",
      color: primaryColor?.name || "Default",
      image,
    });

    setAdded(true);
    toast.success(`Added ${product.name} to cart!`);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div className="group rounded-2xl sm:rounded-3xl bg-white dark:bg-[#0f172a] border border-slate-200/80 dark:border-slate-800/80 p-2.5 sm:p-3 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col justify-between hover:-translate-y-1">
      {/* Product Image Link */}
      <Link
        to={`/product/${product.slug}`}
        className="relative block w-full aspect-[4/3] rounded-xl sm:rounded-2xl overflow-hidden bg-sky-50 dark:bg-slate-900"
      >
        <img
          src={image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />

        {product.isNew && (
          <span className="absolute top-2.5 left-2.5 bg-sky-500/90 text-white text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shadow-sm backdrop-blur-xs">
            NEW
          </span>
        )}

        {/* Official CBR Aqua Culture Watermark Overlay */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-6">
          <img
            src="/cbr-watermark.png"
            alt="CBR Aqua Culture"
            className="w-1/2 max-w-[120px] object-contain opacity-35 drop-shadow select-none"
            loading="lazy"
          />
        </div>

        {/* Corner Watermark Brand Tag */}
        <div className="absolute bottom-2 right-2 pointer-events-none bg-slate-950/60 backdrop-blur-[3px] rounded-lg px-1.5 py-0.5 flex items-center gap-1 border border-white/15 shadow-xs">
          <img src="/cbr-watermark.png" alt="" className="h-3.5 w-auto object-contain opacity-90" />
          <span className="text-[8px] font-bold text-white tracking-wider uppercase">CBR</span>
        </div>
      </Link>

      {/* Card Info & Action Button */}
      <div className="mt-3 px-1 flex items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <Link
            to={`/product/${product.slug}`}
            className="text-sm sm:text-base font-semibold text-slate-800 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors truncate block"
            title={product.name}
          >
            {product.name}
          </Link>
          <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 mt-0.5">
            {displayPriceLabel}
          </p>
        </div>

        {/* Circular Add to Cart Button (Matches Reference Template) */}
        <button
          type="button"
          onClick={handleAddToCart}
          className={`shrink-0 w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-all duration-200 ${
            added
              ? "bg-emerald-600 text-white scale-110"
              : "bg-[#0c2b48] hover:bg-[#06182a] dark:bg-sky-600 dark:hover:bg-sky-500 text-white shadow-sm hover:scale-105"
          }`}
          aria-label={`Add ${product.name} to cart`}
          title="Add to Cart"
        >
          {added ? (
            <Check className="w-4 h-4 stroke-[2.5]" />
          ) : (
            <ShoppingCart className="w-4 h-4" />
          )}
        </button>
      </div>
    </div>
  );
};

export default ShopProductCard;
