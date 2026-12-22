const ProductCardSkeleton = () => (
  <div className="flex flex-col bg-white rounded-2xl border border-slate-200/80 p-3 sm:p-4 shadow-sm animate-pulse h-full">
    {/* Top meta */}
    <div className="flex justify-between items-center mb-1">
      <div className="h-4 bg-slate-100 rounded w-16"></div>
      <div className="w-6 h-6 rounded-full bg-slate-100"></div>
    </div>

    {/* Image placeholder */}
    <div className="w-full h-44 sm:h-48 bg-slate-50 rounded-xl my-2 flex items-center justify-center p-4">
      <div className="w-20 h-20 rounded-lg bg-slate-200/50"></div>
    </div>

    {/* Info */}
    <div className="flex flex-col flex-grow pt-2">
      <div className="h-2.5 bg-slate-100 rounded w-16 mb-2"></div>
      <div className="space-y-1.5 mb-3">
        <div className="h-3.5 bg-slate-200 rounded w-4/5"></div>
        <div className="h-3.5 bg-slate-100 rounded w-3/5"></div>
      </div>

      <div className="h-5 bg-slate-200 rounded w-24 mb-3 mt-auto"></div>

      {/* Action Row */}
      <div className="pt-2 border-t border-slate-100 flex items-center gap-2 mt-auto">
        <div className="w-24 h-9 bg-slate-100 rounded-lg"></div>
        <div className="flex-1 h-9 bg-slate-200 rounded-lg"></div>
      </div>
    </div>
  </div>
);

export default ProductCardSkeleton;
