export interface PaginationParams {
  page: number;
  pageSize: number;
  from: number;
  to: number;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export function parsePagination(
  searchParams: URLSearchParams,
  options?: { pageKey?: string; pageSizeKey?: string; defaultPageSize?: number; maxPageSize?: number },
): PaginationParams {
  const pageKey = options?.pageKey ?? 'page';
  const pageSizeKey = options?.pageSizeKey ?? 'pageSize';
  const defaultPageSize = options?.defaultPageSize ?? 10;
  const maxPageSize = options?.maxPageSize ?? 50;

  const rawPage = Number(searchParams.get(pageKey) ?? '1');
  const rawSize = Number(searchParams.get(pageSizeKey) ?? String(defaultPageSize));
  const page = Number.isFinite(rawPage) ? Math.max(1, Math.floor(rawPage)) : 1;
  const pageSize = Number.isFinite(rawSize)
    ? Math.min(maxPageSize, Math.max(1, Math.floor(rawSize)))
    : defaultPageSize;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  return { page, pageSize, from, to };
}

export function buildPaginationMeta(page: number, pageSize: number, total: number): PaginationMeta {
  const safeTotal = Math.max(0, Math.floor(total));
  return {
    page,
    pageSize,
    total: safeTotal,
    totalPages: Math.max(1, Math.ceil(safeTotal / Math.max(1, pageSize))),
  };
}
