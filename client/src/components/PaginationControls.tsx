import { ChevronLeft, ChevronRight } from "lucide-react";
import type { EquipmentPagination } from "../types/equipment";

export default function PaginationControls({
  pagination,
  onPageChange,
}: {
  pagination: EquipmentPagination;
  onPageChange: (page: number) => void;
}) {
  if (pagination.totalPages <= 1) return null;
  return (
    <nav className="pagination-controls" aria-label="Marketplace pages">
      <button
        className="button-secondary"
        type="button"
        disabled={pagination.page <= 1}
        onClick={() => onPageChange(pagination.page - 1)}
      >
        <ChevronLeft size={17} /> Previous
      </button>
      <span>Page {pagination.page} of {pagination.totalPages}</span>
      <button
        className="button-secondary"
        type="button"
        disabled={pagination.page >= pagination.totalPages}
        onClick={() => onPageChange(pagination.page + 1)}
      >
        Next <ChevronRight size={17} />
      </button>
    </nav>
  );
}
