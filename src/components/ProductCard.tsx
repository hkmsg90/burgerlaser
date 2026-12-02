// 포트폴리오 카드 1개: 사진 + 이름 + 분류 + 각인 문구 + 상세 검토 버튼.
// 총번 선택과 의뢰문 복사는 상세 화면에서만 한다. 가격은 표시하지 않는다.
"use client";

import type { Product } from "@/lib/types";
import MarkingList from "./MarkingList";
import MasterProductActions from "./MasterProductActions";

export default function ProductCard({
  product,
  isMaster,
  onView,
  onEdit,
  onDelete,
}: {
  product: Product;
  isMaster: boolean;
  onView: (product: Product) => void;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => Promise<void>;
}) {
  const hidden = product.status === "숨김";

  return (
    <article
      className={`overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] ${
        hidden ? "opacity-60" : ""
      }`}
    >
      <button
        type="button"
        onClick={() => onView(product)}
        aria-label={`${product.name} 의뢰 상세 검토`}
        className="block w-full text-left"
      >
        {product.photoUrl ? (
          <img
            src={product.photoUrl}
            alt={`${product.name} 작업 사진`}
            className="aspect-[4/3] w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex aspect-[4/3] w-full items-center justify-center bg-[var(--surface2)] text-sm text-[var(--dim)]">
            사진 없음
          </div>
        )}
      </button>
      <div className="p-4">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-black text-[var(--text)]">
            {product.name}
          </h2>
          <span className="rounded-full bg-[var(--surface2)] px-2 py-0.5 text-xs font-bold text-[var(--text)]">
            #{product.id}
          </span>
          {product.category && (
            <span className="rounded-full border border-[var(--border)] px-2 py-0.5 text-xs font-semibold text-[var(--dim)]">
              {product.category}
            </span>
          )}
          {hidden && (
            <span className="rounded-full bg-[var(--surface2)] px-2 py-0.5 text-xs font-bold text-[var(--dim)]">
              숨김
            </span>
          )}
        </div>
        {product.description && (
          <p className="mt-1 text-sm text-[var(--dim)]">{product.description}</p>
        )}
        <div className="mt-3 border-t border-[var(--border)] pt-3">
          <MarkingList markings={product.markings} />
        </div>
        <button
          type="button"
          onClick={() => onView(product)}
          className="mt-4 min-h-12 w-full rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 text-sm font-bold text-[var(--accent-ink)]"
        >
          의뢰 상세 검토
        </button>
        <p className="mt-2 text-xs text-[var(--dim)]">
          상세 화면에서 총번을 정하고 의뢰문을 복사해 오픈카카오로 보낼 수
          있어요.
        </p>
        {isMaster && (
          <MasterProductActions
            product={product}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        )}
      </div>
    </article>
  );
}
