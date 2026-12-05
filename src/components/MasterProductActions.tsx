// 운영자 전용 품목 수정·삭제 버튼.
// 삭제는 사진 파일까지 함께 지우므로 한 번 더 확인한다.
"use client";

import { useState } from "react";
import type { ProductListItem } from "@/lib/types";

export default function MasterProductActions({
  product,
  onEdit,
  onDelete,
  layout = "card",
}: {
  product: ProductListItem;
  onEdit: (product: ProductListItem) => void;
  onDelete: (product: ProductListItem) => Promise<void>;
  layout?: "card" | "detail";
}) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    setDeleting(true);
    setError("");
    try {
      await onDelete(product);
    } catch (e) {
      setError(e instanceof Error ? e.message : "삭제에 실패했어요.");
      setDeleting(false);
    }
  };

  if (confirming) {
    return (
      <div className="mt-2 rounded-[var(--radius)] border border-red-600/50 p-3">
        <p className="text-sm font-semibold text-[var(--text)]">
          #{product.sortOrder} {product.name} 품목을 삭제할까요?
        </p>
        <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
          사진도 함께 삭제되고 되돌릴 수 없어요.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={deleting}
            onClick={() => void handleDelete()}
            className="min-h-11 rounded-[var(--radius)] bg-red-600 px-3 py-2 text-sm font-bold text-white disabled:opacity-60"
          >
            {deleting ? "삭제 중…" : "품목 삭제"}
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={() => {
              setConfirming(false);
              setError("");
            }}
            className="min-h-11 rounded-[var(--radius)] border border-[var(--border)] px-3 py-2 text-sm font-bold text-[var(--text)] disabled:opacity-60"
          >
            취소
          </button>
        </div>
        {error && (
          <p role="alert" className="mt-2 text-sm font-semibold text-red-600">
            {error}
          </p>
        )}
      </div>
    );
  }

  if (layout === "detail") {
    return (
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onEdit(product)}
          className="min-h-11 rounded-[var(--radius)] border border-[var(--border)] px-3 py-2 text-sm font-bold text-[var(--text)]"
        >
          품목 수정
        </button>
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="min-h-11 rounded-[var(--radius)] border border-red-600/50 px-3 py-2 text-sm font-bold text-red-600"
        >
          품목 삭제
        </button>
      </div>
    );
  }

  return (
    <div className="mt-1 flex flex-wrap items-center gap-1">
      <button
        type="button"
        onClick={() => onEdit(product)}
        className="min-h-11 px-2 text-sm font-semibold text-[var(--dim)]"
      >
        품목 수정
      </button>
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="min-h-11 px-2 text-sm font-semibold text-red-600"
      >
        품목 삭제
      </button>
    </div>
  );
}
