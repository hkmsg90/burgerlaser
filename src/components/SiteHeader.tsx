"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Customer } from "@/lib/types";

type HeaderTab = "products" | "register";

export default function SiteHeader({
  active,
  isMaster,
  customer,
  tab,
  editing = false,
  onSelectTab,
  children,
}: {
  active: "portfolio" | "guide" | "none";
  isMaster: boolean;
  customer: Customer | null;
  tab?: HeaderTab;
  editing?: boolean;
  onSelectTab?: (tab: HeaderTab) => void;
  children?: React.ReactNode;
}) {
  const router = useRouter();

  const handleMasterLogout = async () => {
    await fetch("/api/auth/master", { method: "DELETE" }).catch(() => undefined);
    router.push("/");
    router.refresh();
  };

  const handleCustomerLogout = async () => {
    await fetch("/api/auth/customer/logout", { method: "POST" }).catch(
      () => undefined,
    );
    router.push("/");
    router.refresh();
  };

  const menuClass = (selected: boolean) =>
    `flex min-h-11 flex-1 items-center justify-center rounded-full px-3 py-2 text-center text-sm font-bold ${
      selected
        ? "bg-[var(--accent)] text-[var(--accent-ink)]"
        : "text-[var(--dim)]"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]">
      <div className="mx-auto flex max-w-3xl items-center gap-1 px-3 py-2">
        <Link
          href="/"
          aria-label="메인 홈으로"
          className="flex min-h-11 shrink-0 items-center rounded-full px-1"
        >
          {/* 임시 햄버거 로고 — 나중에 실제 로고 이미지로 교체 */}
          <img src="/burger.svg" alt="" width={30} height={30} />
        </Link>
        <nav aria-label="주요 메뉴" className="flex min-w-0 flex-1 gap-1">
          {onSelectTab ? (
            <button
              type="button"
              aria-pressed={active === "portfolio" && tab === "products"}
              onClick={() => onSelectTab("products")}
              className={menuClass(active === "portfolio" && tab === "products")}
            >
              포트폴리오
            </button>
          ) : (
            <Link href="/" className={menuClass(active === "portfolio")}>
              포트폴리오
            </Link>
          )}
          {isMaster &&
            (onSelectTab ? (
              <button
                type="button"
                aria-pressed={tab === "register"}
                onClick={() => onSelectTab("register")}
                className={menuClass(tab === "register")}
              >
                {editing ? "품목 수정" : "품목 등록"}
              </button>
            ) : (
              <Link href="/?register=1" className={menuClass(false)}>
                품목 등록
              </Link>
            ))}
          <Link href="/guide" className={menuClass(active === "guide")}>
            공임 안내
          </Link>
          {isMaster && (
            <Link href="/master" className={menuClass(false)}>
              운영자
            </Link>
          )}
          {customer && (
            <Link href="/my" className={menuClass(false)}>
              내 정보
            </Link>
          )}
        </nav>
        {isMaster ? (
          <button
            type="button"
            onClick={() => void handleMasterLogout()}
            className="min-h-11 shrink-0 rounded-full px-3 py-2 text-sm font-semibold text-[var(--dim)]"
          >
            운영자 로그아웃
          </button>
        ) : customer ? (
          <span className="flex shrink-0 items-center gap-1">
            <span className="hidden px-1 text-sm font-semibold text-[var(--dim)] sm:inline">
              {customer.name}님
            </span>
            <button
              type="button"
              onClick={() => void handleCustomerLogout()}
              className="min-h-11 rounded-full px-3 py-2 text-sm font-semibold text-[var(--dim)]"
            >
              로그아웃
            </button>
          </span>
        ) : (
          <span className="flex shrink-0 items-center gap-1">
            <Link
              href="/login"
              className="flex min-h-11 items-center rounded-full px-3 py-2 text-sm font-bold text-[var(--text)]"
            >
              로그인
            </Link>
            <Link
              href="/login?mode=signup"
              className="flex min-h-11 items-center rounded-full px-3 py-2 text-sm font-bold text-[var(--accent)]"
            >
              회원가입
            </Link>
          </span>
        )}
      </div>
      {children}
    </header>
  );
}
