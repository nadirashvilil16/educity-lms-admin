import { useSearchParams } from "react-router-dom";

export const PAGE_SIZE = 10;

// reads/writes a page number in the URL's query string under `key`, so pages
// are bookmarkable and survive a refresh (defaults to 1, omitted from the URL when 1)
export function usePageParam(key = "page") {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, parseInt(searchParams.get(key) || "1", 10) || 1);

  function setPage(next) {
    const params = new URLSearchParams(searchParams);
    if (next <= 1) params.delete(key);
    else params.set(key, String(next));
    setSearchParams(params);
  }

  return [page, setPage];
}

export function paginate(items, page, pageSize = PAGE_SIZE) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const clampedPage = Math.min(page, totalPages);
  const start = (clampedPage - 1) * pageSize;
  return { pageItems: items.slice(start, start + pageSize), totalPages, page: clampedPage };
}

export function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="admin-pagination">
      <button type="button" className="admin-link-btn" disabled={page <= 1} onClick={() => onChange(page - 1)}>‹</button>
      {pages.map((p) => (
        <button
          key={p}
          type="button"
          className={`admin-link-btn${p === page ? " is-active" : ""}`}
          onClick={() => onChange(p)}
        >
          {p}
        </button>
      ))}
      <button type="button" className="admin-link-btn" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>›</button>
    </div>
  );
}
