import { BsHeart } from "react-icons/bs";

export default function CarDetailsSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="p-4 md:p-8 container mx-auto">
        {/* Breadcrumb Skeleton */}
        <div className="h-4 w-1/3 bg-gray-200 rounded mb-6"></div>

        <div className="flex flex-col lg:flex-row gap-6 lg:items-start">
          {/* Left Image Section */}
          <div className="w-full lg:w-1/2 space-y-3 lg:sticky lg:top-32 self-start relative overflow-hidden min-w-0">
            <div className="w-full aspect-[4/3] max-h-[500px] bg-gray-300 rounded shadow"></div>

            {/* Heart Button Skeleton */}
            <div className="flex items-center justify-center rounded-full w-10 h-10 absolute top-2 left-2 bg-gray-200">
              <BsHeart className="text-gray-400 text-lg" />
            </div>

            {/* Thumbnail Skeleton */}
            <div className="flex gap-2 overflow-x-auto mt-2 pb-2">
              {[...Array(5)].map((_, index) => (
                <div
                  key={index}
                  className="w-20 h-20 bg-gray-200 rounded"
                ></div>
              ))}
            </div>
          </div>

          {/* Right Details Section */}
          <div className="w-full lg:w-1/2 bg-white p-6 rounded shadow space-y-6 min-w-0">
            {/* Title Skeleton */}
            <div className="h-8 w-3/4 bg-gray-300 rounded"></div>
            <div className="h-5 w-1/3 bg-gray-200 rounded"></div>

            {/* Price Skeleton */}
            <div className="h-7 w-1/2 bg-gray-300 rounded"></div>

            {/* Specs Skeleton */}
            <div className="grid grid-cols-2 gap-2">
              {[...Array(8)].map((_, index) => (
                <div key={index} className="bg-gray-100 p-3 rounded">
                  <div className="h-3 w-1/2 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 w-3/4 bg-gray-300 rounded"></div>
                </div>
              ))}
            </div>

            {/* Description Skeleton */}
            <div className="space-y-2">
              <div className="h-4 w-full bg-gray-200 rounded"></div>
              <div className="h-4 w-5/6 bg-gray-200 rounded"></div>
              <div className="h-4 w-4/6 bg-gray-200 rounded"></div>
            </div>

            {/* Buttons Skeleton */}
            <div className="flex flex-col lg:flex-row gap-6">
              <div className="h-12 w-full bg-gray-300 rounded"></div>
              <div className="h-12 w-full bg-gray-300 rounded"></div>
            </div>
          </div>
        </div>

        {/* Related Cars Skeleton */}
        <div className="mt-10">
          <div className="h-8 w-1/4 bg-gray-300 rounded mb-6"></div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, index) => (
              <div
                key={index}
                className="rounded-xl border overflow-hidden bg-white shadow-sm"
              >
                <div className="w-full h-52 bg-gray-300"></div>
                <div className="p-3 space-y-2">
                  <div className="h-5 w-3/4 bg-gray-300 rounded"></div>
                  <div className="h-4 w-1/2 bg-gray-200 rounded"></div>
                  <div className="h-4 w-1/3 bg-gray-200 rounded"></div>
                  <div className="h-4 w-2/4 bg-gray-200 rounded"></div>
                  <div className="h-5 w-1/2 bg-gray-300 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}