"use client";

import { useT } from "@/hooks/useLocale";
import { PAGE_SIZES } from "@/lib/types";
import styles from "@/styles/Ui.module.css";

interface PaginationProps {
  page: number;
  totalPages: number;
  pageSize: number;
  onPage: (page: number) => void;
  onPageSize: (size: number) => void;
}

export function Pagination({ page, totalPages, pageSize, onPage, onPageSize }: PaginationProps) {
  const t = useT();
  return (
    <nav className={styles.pagination} aria-label={t("Pages", "Страницы")}>
      <div className="row">
        <button type="button" className="btn btnSmall" disabled={page <= 1} onClick={() => onPage(1)} aria-label={t("First page", "Первая страница")}>
          «
        </button>
        <button type="button" className="btn btnSmall" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          {t("Back", "Назад")}
        </button>
        <span aria-current="page">
          {page} {t("of", "из")} {totalPages}
        </span>
        <button type="button" className="btn btnSmall" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
          {t("Next", "Вперёд")}
        </button>
        <button type="button" className="btn btnSmall" disabled={page >= totalPages} onClick={() => onPage(totalPages)} aria-label={t("Last page", "Последняя страница")}>
          »
        </button>
      </div>
      <label className={styles.pageSize}>
        {t("Per page", "На странице")}
        <select value={pageSize} onChange={(e) => onPageSize(Number(e.target.value))}>
          {PAGE_SIZES.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </label>
    </nav>
  );
}
