// 포트폴리오 상세 시트: 큰 사진과 공임 비용을 보여주고, 의뢰 요청문을
// 복사한 뒤 오픈카카오를 열어 붙여넣는 흐름을 안내한다.
// 사이트 안에서 주문·결제는 받지 않는다.
"use client";

import { useEffect, useState } from "react";
import {
  buildInquiryText,
  copyInquiryAndOpenKakao,
  KAKAO_OPEN_CHAT_URL,
} from "@/lib/inquiry";
import type { Customer, Product, ProductListItem } from "@/lib/types";
import MasterProductActions from "./MasterProductActions";

export default function ProductDetailSheet({
  product,
  customer,
  isMaster,
  onClose,
  onEdit,
  onDelete,
}: {
  product: Product;
  customer: Customer | null;
  isMaster: boolean;
  onClose: () => void;
  onEdit: (product: ProductListItem) => void;
  onDelete: (product: ProductListItem) => Promise<void>;
}) {
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  // 손님이 원하는 총번. 입력하면 요청문에 "총번요청 : <총번>" 줄이 들어간다.
  const [serial, setSerial] = useState("");
  const inquiry = buildInquiryText(product, customer, serial);

  // 팝업이 열려 있는 동안 배경 페이지 스크롤을 잠근다.
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
    };
  }, []);

  const handleCopyAndOpen = () => {
    void copyInquiryAndOpenKakao(inquiry).then((ok) => {
      setCopied(ok);
      setCopyFailed(!ok);
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={`${product.name} 상세`}
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-t-2xl bg-[var(--surface)] pb-8 sm:rounded-2xl">
        {product.photoUrls.length > 0 ? (
          <div className="space-y-6">
            {product.photoUrls.map((url, i) => (
              <img
                key={url}
                src={url}
                alt={`${product.name} 작업 사진 ${i + 1}`}
                className="aspect-[4/3] w-full object-cover"
              />
            ))}
          </div>
        ) : (
          <div className="flex aspect-[4/3] w-full items-center justify-center bg-[var(--surface2)] text-sm text-[var(--dim)]">
            사진 없음
          </div>
        )}
        <div className="p-4">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-black text-[var(--text)]">
                {product.name}
              </h2>
              <p className="mt-0.5 flex flex-wrap items-center gap-2 text-sm text-[var(--dim)]">
                <span className="rounded-full bg-[var(--surface2)] px-2 py-0.5 text-xs font-bold text-[var(--text)]">
                  #{product.sortOrder}
                </span>
                {product.category && <span>{product.category}</span>}
              </p>
            </div>
            <button
              type="button"
              aria-label="닫기"
              onClick={onClose}
              className="min-h-11 min-w-11 shrink-0 rounded-full border border-[var(--border)] text-lg text-[var(--dim)]"
            >
              ✕
            </button>
          </div>

          {product.description && (
            <p className="mb-3 text-sm leading-relaxed text-[var(--text)]">
              {product.description}
            </p>
          )}

          <div className="mb-4 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-3">
            <p className="text-sm font-semibold text-[var(--text)]">
              공임 비용 :{" "}
              {product.laborCost != null
                ? `${product.laborCost.toLocaleString("ko-KR")} 파라과이`
                : "상담 후 안내"}
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-sm leading-relaxed text-[var(--dim)]">
              이 작업과 같은 각인을 원하시면 아래 버튼을 눌러 주세요.
              의뢰 요청문이 복사되고 오픈카카오가 열리면, 입력창에
              붙여넣어 보내 주세요. 요청문에는 이 작업으로 바로 연결되는
              링크가 함께 들어가요. 상담과 일정·결제 안내는 카카오톡에서
              이어집니다.
              {customer
                ? " 로그인한 정보(이름·연락처·받을 주소)가 요청문에 함께 들어가요."
                : " 로그인하면 이름·연락처·받을 주소가 요청문에 자동으로 들어가고, 작업 후 그 주소로 보내 드려요."}
            </p>
            <pre className="whitespace-pre-wrap rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-xs leading-relaxed text-[var(--text)]">
              {inquiry}
            </pre>
            {!isMaster && (
              <div>
                <label
                  htmlFor="serial-request"
                  className="mb-1 block text-sm font-bold text-[var(--text)]"
                >
                  총번 요청
                </label>
                <input
                  id="serial-request"
                  value={serial}
                  onChange={(e) => setSerial(e.target.value)}
                  placeholder="원하는 총번을 입력하세요"
                  className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
                />
                <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
                  링크 누르기 전 총번을 선택해 넣어주세요.
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={handleCopyAndOpen}
              className="min-h-12 w-full rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 text-base font-bold text-[var(--accent-ink)]"
            >
              {copied
                ? "복사됐어요 — 오픈카카오에 붙여넣어 주세요"
                : "의뢰문 복사하고 오픈카카오 열기"}
            </button>
            {copyFailed && (
              <p role="alert" className="text-sm font-semibold text-red-600">
                자동 복사가 안 됐어요. 위 요청문을 길게 눌러 직접 복사한
                뒤{" "}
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
            {isMaster && (
              <MasterProductActions
                product={product}
                onEdit={onEdit}
                onDelete={onDelete}
                layout="detail"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
