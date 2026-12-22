export default function Pagination({
  currentPage,
  totalItems,
  itemsPerPage,
  setCurrentPage,
}) {
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  if (totalPages <= 1) return null;

  const getPages = () => {
    let pages = [];

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } 
    else if (currentPage <= 4) {
      pages = [1, 2, 3, 4, 5, "...", totalPages];
    } 
    else if (currentPage >= totalPages - 3) {
      pages = [
        1,
        "...",
        totalPages - 4,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    } 
    else {
      pages = [
        1,
        "...",
        currentPage - 1,
        currentPage,
        currentPage + 1,
        "...",
        totalPages,
      ];
    }

    return pages;
  };


  return (
    <div className="flex justify-center items-center gap-2 my-8">

      <button
        onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
        disabled={currentPage === 1}
        className="px-4 py-2 border border-gray-200 rounded-xl text-sm bg-white text-gray-700 hover:bg-[#364f85] hover:text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50"
      >
        Prev
      </button>


      {getPages().map((page, index) =>
        page === "..." ? (
          <span key={index} className="px-2">
            ...
          </span>
        ) : (
          <button
            key={index}
            onClick={() => setCurrentPage(page)}
            className={`px-4 py-2 border rounded-xl text-sm font-semibold transition-all ${
              currentPage === page
                ? "primarycolor text-white"
                : "bg-gray-100 hover:bg-gray-200"
            }`}
          >
            {page}
          </button>
        )
      )}


      <button
        onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
        disabled={currentPage === totalPages}
        className="px-4 py-2 border border-gray-200 rounded-xl text-sm bg-white text-gray-700 hover:bg-[#364f85] hover:text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50"
      >
        Next
      </button>

    </div>
  );
}