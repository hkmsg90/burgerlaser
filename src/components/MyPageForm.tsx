// 내 정보: 가입 정보 열람·수정(개인정보 열람·정정권)과 회원 탈퇴(삭제권).
// 등록 주소는 의뢰 요청문에 들어가고, 작업 후 우체국 방문택배 발송에 쓰인다.
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Customer } from "@/lib/types";

async function apiJson(input: string, init: RequestInit) {
  const res = await fetch(input, init);
  const data: unknown = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      (data as { error?: string } | null)?.error ??
      "요청에 실패했어요. 다시 시도해 주세요.";
    throw new Error(message);
  }
  return data as Record<string, unknown>;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

export default function MyPageForm({ customer }: { customer: Customer }) {
  const router = useRouter();
  const [name, setName] = useState(customer.name);
  const [postalCode, setPostalCode] = useState(customer.postalCode);
  const [address, setAddress] = useState(customer.address);
  const [addressDetail, setAddressDetail] = useState(customer.addressDetail);
  const [formError, setFormError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirmingWithdraw, setConfirmingWithdraw] = useState(false);
  const [withdrawPassword, setWithdrawPassword] = useState("");

  const handleSave = async () => {
    if (!name.trim()) {
      setFormError("이름을 입력해 주세요.");
      return;
    }
    if (!address.trim()) {
      setFormError("주소를 입력해 주세요.");
      return;
    }
    setFormError("");
    setSaved(false);
    setBusy(true);
    try {
      await apiJson("/api/auth/customer", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          postalCode: postalCode.trim(),
          address: address.trim(),
          addressDetail: addressDetail.trim(),
        }),
      });
      setSaved(true);
      router.refresh();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "수정에 실패했어요.",
      );
    } finally {
      setBusy(false);
    }
  };

  const handleWithdraw = async () => {
    if (!withdrawPassword) {
      setFormError("탈퇴하려면 비밀번호를 입력해 주세요.");
      return;
    }
    setFormError("");
    setBusy(true);
    try {
      await apiJson("/api/auth/customer", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: withdrawPassword }),
      });
      router.push("/");
      router.refresh();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "탈퇴에 실패했어요.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
        <h2 className="mb-3 text-base font-black text-[var(--text)]">
          내 정보
        </h2>
        <p className="mb-4 text-sm text-[var(--dim)]">
          로그인 ID(연락처): <span className="font-semibold text-[var(--text)]">{customer.contact}</span>
          <br />
          가입일 {formatDate(customer.createdAt)} · 개인정보 수집·이용 동의일{" "}
          {formatDate(customer.consentAt)}
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSave();
          }}
          className="space-y-4"
        >
          <div>
            <label
              htmlFor="mp-name"
              className="mb-1 block text-sm font-bold text-[var(--text)]"
            >
              이름
            </label>
            <input
              id="mp-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-[var(--text)]"
            />
          </div>
          <div>
            <label
              htmlFor="mp-postal"
              className="mb-1 block text-sm font-bold text-[var(--text)]"
            >
              우편번호
            </label>
            <input
              id="mp-postal"
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-[var(--text)]"
            />
          </div>
          <div>
            <label
              htmlFor="mp-address"
              className="mb-1 block text-sm font-bold text-[var(--text)]"
            >
              물건 받을 주소
            </label>
            <input
              id="mp-address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-[var(--text)]"
            />
          </div>
          <div>
            <label
              htmlFor="mp-address-detail"
              className="mb-1 block text-sm font-bold text-[var(--text)]"
            >
              상세주소
            </label>
            <input
              id="mp-address-detail"
              value={addressDetail}
              onChange={(e) => setAddressDetail(e.target.value)}
              className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-[var(--text)]"
            />
          </div>
          <p className="text-xs leading-relaxed text-[var(--dim)]">
            여기에 등록한 이름·연락처·주소는 의뢰 요청문에 자동으로 들어가고,
            작업 후 우체국 방문택배 발송에 쓰입니다.{" "}
            <Link href="/privacy" className="font-semibold text-[var(--accent)] underline">
              개인정보처리방침
            </Link>
          </p>
          {formError && (
            <p role="alert" className="text-sm font-semibold text-red-600">
              {formError}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="min-h-12 w-full rounded-[var(--radius)] bg-[var(--accent)] px-4 py-3 font-bold text-[var(--accent-ink)] disabled:opacity-50"
          >
            {busy ? "저장 중…" : saved ? "저장됐어요" : "정보 저장"}
          </button>
        </form>
      </section>

      <section className="rounded-[var(--radius)] border border-red-200 bg-[var(--surface)] p-4">
        <h2 className="mb-1 text-base font-black text-[var(--text)]">
          회원 탈퇴
        </h2>
        <p className="mb-3 text-sm leading-relaxed text-[var(--dim)]">
          탈퇴하면 계정 정보는 지체 없이 삭제됩니다. 카카오톡 상담으로 실제
          거래가 이뤄진 기록은 전자상거래법에 따라 보관 후 파기합니다.
        </p>
        {confirmingWithdraw ? (
          <div className="space-y-3">
            <input
              type="password"
              value={withdrawPassword}
              onChange={(e) => setWithdrawPassword(e.target.value)}
              placeholder="비밀번호를 입력해 주세요"
              autoComplete="current-password"
              className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-[var(--text)]"
            />
            <div className="flex gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleWithdraw()}
                className="min-h-11 flex-1 rounded-[var(--radius)] bg-red-600 px-4 py-2 font-bold text-white disabled:opacity-50"
              >
                탈퇴하기
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmingWithdraw(false);
                  setWithdrawPassword("");
                }}
                className="min-h-11 rounded-[var(--radius)] border border-[var(--border)] px-4 py-2 font-semibold text-[var(--text)]"
              >
                취소
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmingWithdraw(true)}
            className="min-h-11 rounded-[var(--radius)] border border-red-300 px-4 py-2 font-bold text-red-600"
          >
            회원 탈퇴
          </button>
        )}
      </section>
    </div>
  );
}
