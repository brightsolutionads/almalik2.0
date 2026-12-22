import { useState } from "react";
import { Link } from "react-router-dom";
import { BsHeart, BsHeartFill, BsCart3, BsDash, BsPlus } from "react-icons/bs";
import { FaWhatsapp } from "react-icons/fa";
import { useCart } from "../context/CartContext";
import { useSiteConfig } from "../context/SiteConfigContext";

const ProductCard = ({ product, isFavorite, toggleFavorite }) => {
  const [qty, setQty] = useState(1);
  const { addToCart } = useCart();
  const { config, getWhatsAppLink } = useSiteConfig();

  const isOutOfStock = product.quantity <= 0;
  const hasPrice = product.price && Number(product.price) > 0;
  const isFav = typeof isFavorite === "function" ? isFavorite(product._id) : false;

  const handleDecrement = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setQty((prev) => Math.max(1, prev - 1));
  };

  const handleIncrement = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const maxQty = product.quantity > 0 ? product.quantity : 99;
    setQty((prev) => Math.min(maxQty, prev + 1));
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isOutOfStock && hasPrice) {
      addToCart(product._id, qty);
    }
  };

  const handleRequestPrice = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const text = `Hello! I would like to request the price for "${product.productName}".\nBrand: ${product.brand || "N/A"}\nLink: ${window.location.origin}/product/${product._id}`;
    const target = config?.whatsappWidgetNumber || config?.whatsapp || "";
    const url = getWhatsAppLink ? getWhatsAppLink(text, target) : `https://wa.me/${target.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  return (
    <Link
      to={`/product/${product._id}`}
      className="group relative flex flex-col bg-white rounded-2xl border border-slate-200/80 hover:border-[#364f85]/50 shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:shadow-[0_10px_28px_rgba(0,0,0,0.08)] transition-all duration-300 p-3 sm:p-4 hover:-translate-y-1 h-full"
    >
      {/* Top Header: Stock Status (Left) & Wishlist Button (Right) */}
      <div className="flex items-center justify-between gap-2 mb-1 z-10">
        {!isOutOfStock ? (
          <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md inline-flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            In Stock
          </span>
        ) : (
          <span className="text-[11px] font-semibold text-rose-500 bg-rose-50 px-2 py-0.5 rounded-md inline-flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
            Out of Stock
          </span>
        )}

        {toggleFavorite && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleFavorite(product);
            }}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-slate-50 transition-all cursor-pointer"
            title={isFav ? "Remove from Wishlist" : "Add to Wishlist"}
          >
            {isFav ? (
              <BsHeartFill className="text-rose-500 text-base" />
            ) : (
              <BsHeart className="text-base" />
            )}
          </button>
        )}
      </div>

      {/* Product Image Area */}
      <div className="relative w-full h-44 sm:h-48 overflow-hidden bg-white flex items-center justify-center p-3 my-1">
        <img
          src={product.images?.[0] || "https://placehold.co/400x300?text=No+Image"}
          alt={product.productName}
          loading="lazy"
          className={`w-full h-full object-contain mix-blend-multiply transition-transform duration-500 ease-out group-hover:scale-105 ${
            isOutOfStock ? "grayscale opacity-50" : ""
          }`}
        />
      </div>

      {/* Product Information */}
      <div className="flex flex-col flex-grow pt-2">
        {/* Category / Brand subtle overline */}
        <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400 truncate mb-1">
          {product.brand || product.categoryId?.name || "Stationery"}
        </span>

        {/* Product Title (2-Line Clamp) */}
        <h3
          className="text-slate-800 font-semibold text-sm leading-snug line-clamp-2 min-h-[2.5rem] group-hover:text-[#364f85] transition-colors mb-2"
          title={product.productName}
        >
          {product.productName}
        </h3>

        {/* Price Display */}
        <div className="mb-3 mt-auto">
          {hasPrice ? (
            <p className="text-[#364f85] font-extrabold text-base sm:text-lg tracking-tight">
              AED {Number(product.price).toFixed(2)}
            </p>
          ) : (
            <p className="text-[#364f85] font-extrabold text-base sm:text-lg tracking-tight">
              Request on Price
            </p>
          )}
        </div>

        {/* Action Row: Stepper & Cart Button OR Request Price Button */}
        <div className="mt-auto pt-2 border-t border-slate-100">
          {isOutOfStock ? (
            <span className="w-full h-9 bg-slate-100 text-slate-400 rounded-lg flex items-center justify-center text-xs font-semibold">
              Out of Stock
            </span>
          ) : hasPrice ? (
            <div className="flex items-center gap-2">
              {/* Stepper: - [qty] + */}
              <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50/50 overflow-hidden">
                <button
                  type="button"
                  onClick={handleDecrement}
                  className="w-8 h-9 flex items-center justify-center text-slate-600 hover:bg-slate-200/70 active:scale-95 transition-all text-xs cursor-pointer font-bold"
                  title="Decrease Quantity"
                >
                  <BsDash size={15} />
                </button>
                <span className="w-8 h-9 flex items-center justify-center text-xs font-bold text-slate-800 bg-white border-x border-slate-200 select-none">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={handleIncrement}
                  className="w-8 h-9 flex items-center justify-center text-slate-600 hover:bg-slate-200/70 active:scale-95 transition-all text-xs cursor-pointer font-bold"
                  title="Increase Quantity"
                >
                  <BsPlus size={15} />
                </button>
              </div>

              {/* Add to Cart Button */}
              <button
                type="button"
                onClick={handleAddToCart}
                className="flex-1 h-9 rounded-lg bg-[#364f85] hover:bg-[#25375d] text-white flex items-center justify-center gap-1.5 text-xs font-bold shadow-sm hover:shadow active:scale-95 transition-all cursor-pointer"
                title="Add to Cart"
              >
                <BsCart3 size={15} />
                <span className="hidden sm:inline">Add</span>
              </button>
            </div>
          ) : (
            /* No Price -> Request on Price Button */
            <button
              type="button"
              onClick={handleRequestPrice}
              className="w-full h-9 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-1.5 text-xs font-bold shadow-sm hover:shadow active:scale-95 transition-all cursor-pointer"
              title="Request Price via WhatsApp"
            >
              <FaWhatsapp size={14} />
              <span>Request on Price</span>
            </button>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
