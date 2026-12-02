// 포트폴리오 카드 1개: 사진 + 이름 + 분류 + 각인 문구 + 의뢰 버튼.
// 가격은 표시하지 않는다.
"use client";

import { useState } from "react";
import {
  buildInquiryText,
  copyInquiryAndOpenKakao,
  KAKAO_OPEN_CHAT_URL,
} from "@/lib/inquiry";
import type { Customer, Product } from "@/lib/types";
import MarkingList from "./MarkingList";
import MasterProductActions from "./MasterProductActions";

export default function ProductCard({
  product,
  isMaster,
  customer,
  onView,
  onEdit,
  onDelete,
}: {
  product: Product;
  isMaster: boolean;
  customer: Customer | null;
  onView: (product: Product) => void;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => Promise<void>;
}) {
  const hidden = product.status === "숨김";
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  const handleCopyAndOpen = () => {
    void copyInquiryAndOpenKakao(buildInquiryText(product, customer)).then(
      (ok) => {
        setCopied(ok);
        setCopyFailed(!ok);
      },
    );
  };

  return (
    <article
      className={`overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] ${
        hidden ? "opacity-60" : ""
      }`}
    >
      <button
        type="button"
        onClick={() => onView(product)}
        aria-label={`${product.name} 자세히 보기`}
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
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onView(product)}
            className="min-h-12 rounded-[var(--radius)] border border-[var(--border)] px-3 py-2 text-sm font-bold text-[var(--text)]"
          >
            자세히 보기
          </button>
          <button
            type="button"
            onClick={handleCopyAndOpen}
            className="min-h-12 rounded-[var(--radius)] bg-[var(--accent)] px-3 py-2 text-sm font-bold text-[var(--accent-ink)]"
          >
            {copied ? "복사됐어요" : "복사 후 오픈카카오"}
          </button>
        </div>
        {copyFailed && (
          <p role="alert" className="mt-2 text-sm font-semibold text-red-600">
            자동 복사가 안 됐어요. 자세히 보기에서 요청문을 직접 복사한 뒤{" "}
            <a
              href={KAKAO_OPEN_CHAT_URL}
              className="underline"
              target="_blank"
              rel="noreferrer"
            >
              오픈카카오
            </a>
            에 붙여넣어 주세요.
          </p>
        )}
        <p className="mt-2 text-xs text-[var(--dim)]">
          버튼을 누르면 의뢰 요청문이 복사되고 오픈카카오가 열려요.
          입력창에 붙여넣어 보내 주세요. 요청문에는 이 작업으로 바로
          연결되는 링크가 함께 들어가요.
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
