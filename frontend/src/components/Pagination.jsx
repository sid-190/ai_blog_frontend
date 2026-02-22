const Pagination = ({ page, pages, onPageChange }) => {
  if (pages <= 1) return null;

  const getPageNumbers = () => {
    const delta = 2;
    const range = [];
    for (let i = Math.max(2, page - delta); i <= Math.min(pages - 1, page + delta); i++) {
      range.push(i);
    }
    if (page - delta > 2) range.unshift('...');
    if (page + delta < pages - 1) range.push('...');
    range.unshift(1);
    if (pages !== 1) range.push(pages);
    return range;
  };

  const btnBase = 'px-3 py-2 text-sm rounded-lg border transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500';
  const active = `${btnBase} bg-primary-600 text-white border-primary-600`;
  const inactive = `${btnBase} bg-white text-gray-700 border-gray-300 hover:bg-gray-50`;

  return (
    <div className="flex items-center justify-center gap-1 mt-10">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        className={`${inactive} disabled:opacity-40 disabled:cursor-not-allowed`}
      >
        ← Prev
      </button>

      {getPageNumbers().map((num, idx) =>
        num === '...' ? (
          <span key={`ellipsis-${idx}`} className="px-3 py-2 text-gray-500">…</span>
        ) : (
          <button
            key={num}
            onClick={() => onPageChange(num)}
            className={num === page ? active : inactive}
          >
            {num}
          </button>
        )
      )}

      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page === pages}
        className={`${inactive} disabled:opacity-40 disabled:cursor-not-allowed`}
      >
        Next →
      </button>
    </div>
  );
};

export default Pagination;
