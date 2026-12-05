// 포트폴리오 홈 (메인 화면, 클라이언트 컴포넌트).
// - 헤더: 포트폴리오 / 품목 등록(운영자만) / 내 정보(손님만, /my 페이지로 이동)
// - 히어로 카드: 3단계 의뢰 방법 안내
// - 품목 그리드 + 상세 시트 + 딥링크(#item-<id>) 해시 처리
// - 푸터: 개인정보처리방침(/privacy), 공임 안내사항(/guide). 운영자 로그인은 로그인 화면 안에 있다.
// - 로그아웃은 API 호출 후 화면 새로고침
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { parseItemHash } from "@/lib/inquiry";
import type {
  Customer,
  Platform,
  Product,
  ProductListItem,
} from "@/lib/types";
import { PLATFORMS } from "@/lib/types";
import ProductCard from "./ProductCard";
import ProductDetailSheet from "./ProductDetailSheet";
import ProductForm from "./ProductForm";
import SiteHeader from "./SiteHeader";
import DragScrollRow from "./DragScrollRow";

type Tab = "products" | "register";
type PlatformFilter = "전체" | Platform;

export default function PortfolioHome({
  initialProducts,
  isMaster,
  customer,
  initialTab = "products",
}: {
  initialProducts: ProductListItem[];
  isMaster: boolean;
  customer: Customer | null;
  initialTab?: Tab;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>(initialTab);
  const [editing, setEditing] = useState<Product | null>(null);
  const [viewing, setViewing] = useState<Product | null>(null);
  const [products, setProducts] =
    useState<ProductListItem[]>(initialProducts);
  // 포트폴리오 하위 메뉴: 계열 선택. "전체"면 모든 계열을 보여준다.
  const [platformFilter, setPlatformFilter] =
    useState<PlatformFilter>("전체");
  const [brandFilter, setBrandFilter] = useState("전체 브랜드");
  // 카드가 수백 개라 처음엔 일부만 그리고, 더 보기로 늘린다.
  const [visibleCount, setVisibleCount] = useState(60);

  const platformProducts =
    platformFilter === "전체"
      ? products
      : products.filter((p) => p.platform === platformFilter);
  const brandOptions = Array.from(
    platformProducts.reduce((counts, product) => {
      const brand = product.category.trim() || "브랜드 미확인";
      counts.set(brand, (counts.get(brand) ?? 0) + 1);
      return counts;
    }, new Map<string, number>()),
  ).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "ko"));
  const visibleProducts =
    brandFilter === "전체 브랜드"
      ? platformProducts
      : platformProducts.filter(
          (p) => (p.category.trim() || "브랜드 미확인") === brandFilter,
        );

  const platformCount = (value: PlatformFilter) =>
    value === "전체"
      ? products.length
      : products.filter((p) => p.platform === value).length;

  useEffect(() => {
    setVisibleCount(60);
  }, [platformFilter, brandFilter]);

  useEffect(() => {
    if (
      brandFilter !== "전체 브랜드" &&
      !brandOptions.some(([brand]) => brand === brandFilter)
    ) {
      setBrandFilter("전체 브랜드");
    }
  }, [brandFilter, brandOptions]);

  // 서버에서 새로 받아온 목록으로 동기화 (품목 저장·삭제 후 router.refresh() 경유)
  useEffect(() => {
    setProducts(initialProducts);
  }, [initialProducts]);

  // 딥링크(#item-<id>)로 들어오면 해당 항목 상세를 바로 연다.
  useEffect(() => {
    const id = parseItemHash();
    if (id == null) return;
    const target = products.find((p) => p.id === id);
    if (target) {
      setTab("products");
      openProduct(target);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products]);

  useEffect(() => {
    const onHashChange = () => {
      const id = parseItemHash();
      if (id == null) return;
      const target = products.find((p) => p.id === id);
      if (target) {
        setTab("products");
        openProduct(target);
      }
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [products]);

  // 상세 데이터(사진 전체·설명·공임 비용)는 열 때 따로 받아온다.
  const fetchDetail = useCallback(
    async (id: number): Promise<Product | null> => {
      try {
        const res = await fetch(`/api/products/${id}`);
        if (!res.ok) return null;
        const data = (await res.json()) as { product?: Product };
        return data.product ?? null;
      } catch {
        return null;
      }
    },
    [],
  );

  const openProduct = useCallback(
    (item: ProductListItem) => {
      // 대표 사진으로 먼저 열고, 상세 데이터가 오면 교체한다.
      setViewing({
        id: item.id,
        name: item.name,
        category: item.category,
        platform: item.platform,
        description: item.description,
        photoUrl: item.photoUrl,
        photoUrls: item.photoUrl ? [item.photoUrl] : [],
        photoPaths: [],
        laborCost: null,
        sortOrder: item.sortOrder,
        notes: "",
        status: item.status,
        createdAt: "",
      });
      void fetchDetail(item.id).then((full) => {
        if (full) {
          setViewing((prev) => (prev?.id === full.id ? full : prev));
        }
      });
      try {
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${window.location.search}#item-${item.id}`,
        );
      } catch {
        // ignore
      }
    },
    [fetchDetail],
  );

  const closeProduct = useCallback(() => {
    setViewing(null);
    try {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}`,
      );
    } catch {
      // ignore
    }
  }, []);

  const goRegister = useCallback(
    (item: ProductListItem | null) => {
      if (!item) {
        setEditing(null);
        setTab("register");
        return;
      }
      void fetchDetail(item.id).then((full) => {
        if (full) {
          setEditing(full);
          setTab("register");
        }
      });
    },
    [fetchDetail],
  );

  const handleDeleteProduct = useCallback(
    async (product: ProductListItem) => {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "DELETE",
      });
      const data: unknown = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          (data as { error?: string } | null)?.error ??
            "삭제에 실패했어요. 다시 시도해 주세요.",
        );
      }
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      if (viewing?.id === product.id) closeProduct();
      if (editing?.id === product.id) setEditing(null);
      router.refresh();
    },
    [closeProduct, editing, router, viewing],
  );

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <SiteHeader
        active="portfolio"
        isMaster={isMaster}
        customer={customer}
        tab={tab}
        editing={!!editing}
        onSelectTab={setTab}
      >
        {tab === "products" && (
          <>
            <div className="border-t border-[var(--border)]">
              <DragScrollRow>
                <span className="mr-1 shrink-0 text-xs font-bold text-[var(--dim)]">
                  계열
                </span>
                {(["전체", ...PLATFORMS] as PlatformFilter[]).map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={platformFilter === value}
                    onClick={() => {
                      setPlatformFilter(value);
                      setBrandFilter("전체 브랜드");
                    }}
                    className={`min-h-9 shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-bold ${
                      platformFilter === value
                        ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                        : "text-[var(--dim)]"
                    }`}
                  >
                    {value} {platformCount(value)}
                  </button>
                ))}
              </DragScrollRow>
            </div>
            <div className="border-t border-[var(--border)]">
              <DragScrollRow>
                <span className="mr-1 shrink-0 text-xs font-bold text-[var(--dim)]">
                  브랜드
                </span>
                <button
                  type="button"
                  aria-pressed={brandFilter === "전체 브랜드"}
                  onClick={() => setBrandFilter("전체 브랜드")}
                  className={`min-h-9 shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-bold ${
                    brandFilter === "전체 브랜드"
                      ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                      : "text-[var(--dim)]"
                  }`}
                >
                  전체 브랜드 {platformProducts.length}
                </button>
                {brandOptions.map(([brand, count]) => (
                  <button
                    key={brand}
                    type="button"
                    aria-pressed={brandFilter === brand}
                    onClick={() => setBrandFilter(brand)}
                    className={`min-h-9 shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-bold ${
                      brandFilter === brand
                        ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                        : "text-[var(--dim)]"
                    }`}
                  >
                    {brand} {count}
                  </button>
                ))}
              </DragScrollRow>
            </div>
          </>
        )}
      </SiteHeader>

      <main className="mx-auto max-w-3xl px-4 pb-10 pt-4">
        {tab === "products" && (
          <section aria-label="포트폴리오">
            <div className="mb-5 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
              <h2 className="text-lg font-black text-[var(--text)]">
                레이저 각인 포트폴리오
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
                지금까지 작업한 각인들을 모아둔 확인용 페이지예요. 이
                사이트에서는 주문·결제를 받지 않아요.
              </p>
              <ol className="mt-3 space-y-1 text-sm leading-relaxed text-[var(--text)]">
                <li>
                  <span className="font-bold text-[var(--accent)]">1.</span>{" "}
                  마음에 드는 작업을 고르세요.
                </li>
                <li>
                  <span className="font-bold text-[var(--accent)]">2.</span>{" "}
                  &quot;의뢰 상세 검토&quot;를 눌러 총번 등 선택사항을
                  정하세요.
                </li>
                <li>
                  <span className="font-bold text-[var(--accent)]">3.</span>{" "}
                  &quot;의뢰문 복사하고 오픈카카오 열기&quot;를 누른 뒤
                  입력창에 붙여넣어 보내면 의뢰가 시작돼요.
                </li>
              </ol>
              {!customer && !isMaster && (
                <p className="mt-3 text-xs leading-relaxed text-[var(--dim)]">
                  로그인하면 요청문에 이름·연락처·받을 주소가 자동으로
                  들어가고, 작업이 끝나면 등록 주소로 우체국 택배를
                  보내 드려요. 회원이 아니어도 포트폴리오 확인과 카톡
                  의뢰는 그대로 할 수 있어요.
                </p>
              )}
            </div>
            {visibleProducts.length === 0 && (
              <div className="py-12 text-center">
                <p className="text-lg font-bold text-[var(--text)]">
                  {brandFilter !== "전체 브랜드"
                    ? `${brandFilter} 브랜드에 아직 등록된 작업이 없어요`
                    : platformFilter === "전체"
                      ? "아직 등록된 작업이 없어요"
                      : `${platformFilter} 계열에 아직 등록된 작업이 없어요`}
                </p>
                {isMaster ? (
                  <>
                    <p className="mt-1 text-sm text-[var(--dim)]">
                      작업 사진을 올려 첫 품목을 등록하면 여기에
                      포트폴리오로 올라가요.
                    </p>
                    <button
                      type="button"
                      onClick={() => goRegister(null)}
                      className="mt-4 min-h-12 rounded-[var(--radius)] bg-[var(--accent)] px-5 py-3 font-bold text-[var(--accent-ink)]"
                    >
                      첫 품목 등록하기
                    </button>
                  </>
                ) : (
                  <p className="mt-1 text-sm text-[var(--dim)]">
                    새 작업이 등록되면 여기에 올라와요.
                  </p>
                )}
              </div>
            )}
            {visibleProducts.length > 0 && (
              <>
              <div className="grid gap-4 sm:grid-cols-2">
                {visibleProducts.slice(0, visibleCount).map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    isMaster={isMaster}
                    onView={openProduct}
                    onEdit={goRegister}
                    onDelete={handleDeleteProduct}
                  />
                ))}
              </div>
              {visibleProducts.length > visibleCount && (
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + 120)}
                  className="mt-6 min-h-12 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-3 font-bold text-[var(--text)]"
                >
                  더 보기 ({visibleCount} / {visibleProducts.length})
                </button>
              )}
              </>
            )}
          </section>
        )}

        {tab === "register" && isMaster && (
          <section aria-label={editing ? "품목 수정" : "품목 등록"}>
            <h2 className="mb-1 text-xl font-black text-[var(--text)]">
              {editing ? "품목 수정" : "새 품목 등록"}
            </h2>
            <p className="mb-4 text-sm text-[var(--dim)]">
              작업 사진과 공임 비용을 입력해 저장하면 포트폴리오에 바로
              올라갑니다.
            </p>
            <ProductForm
              key={editing?.id ?? "new"}
              product={editing}
              onDone={() => {
                setEditing(null);
                setTab("products");
              }}
            />
          </section>
        )}
      </main>

      <footer className="mx-auto max-w-3xl px-4 pb-10">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[var(--border)] pt-4">
          <Link
            href="/privacy"
            className="min-h-11 px-1 text-xs font-semibold text-[var(--dim)]"
          >
            개인정보처리방침
          </Link>
          <Link
            href="/guide"
            className="min-h-11 px-1 text-xs font-semibold text-[var(--dim)]"
          >
            공임 안내사항
          </Link>
          {isMaster && (
            <span className="px-1 text-xs font-semibold text-[var(--accent)]">
              운영자 모드
            </span>
          )}
        </div>
      </footer>

      {viewing && (
        <ProductDetailSheet
          product={viewing}
          customer={customer}
          isMaster={isMaster}
          onClose={closeProduct}
          onEdit={(prod) => {
            closeProduct();
            goRegister(prod);
          }}
          onDelete={handleDeleteProduct}
        />
      )}
    </div>
  );
}
