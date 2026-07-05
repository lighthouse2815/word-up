import type { PaginationMeta } from '../../types/responses';
import { HandDrawnButton } from '../common/HandDrawnButton';

type PaginationProps = {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
};

export function Pagination({ meta, onPageChange }: PaginationProps) {
  return (
    <div className="flex flex-col gap-3 rounded-[26px] border border-[color:var(--line)]/18 bg-white/74 px-4 py-4 shadow-[var(--shadow-soft)] sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-[color:var(--ink)]/72">
        Trang {meta.page}/{meta.totalPages} · {meta.totalItems} mục
      </p>
      <div className="flex items-center gap-3">
        <HandDrawnButton
          disabled={!meta.hasPreviousPage}
          onClick={() => onPageChange(meta.page - 1)}
          size="compact"
          variant="secondary"
        >
          Trang trước
        </HandDrawnButton>
        <HandDrawnButton
          disabled={!meta.hasNextPage}
          onClick={() => onPageChange(meta.page + 1)}
          size="compact"
          variant="secondary"
        >
          Trang sau
        </HandDrawnButton>
      </div>
    </div>
  );
}
