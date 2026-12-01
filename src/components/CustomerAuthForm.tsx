// 손님 로그인·회원가입 폼.
// - 로그인 ID는 가입한 연락처.
// - 가입 수집 항목: 이름·연락처·비밀번호·물건 받을 주소.
//   개인정보 수집·이용 동의는 필수이며, 체크박스는 미리 체크하지 않는다.
"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CONSENT_NOTICE } from "@/lib/privacy";
import ConsentNotice from "./ConsentNotice";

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

export default function CustomerAuthForm({
  initialMode,
}: {
  initialMode: "login" | "signup";
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/";
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [address, setAddress] = useState("");
  const [addressDetail, setAddressDetail] = useState("");
  const [consent, setConsent] = useState(false);
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async () => {
    if (!contact.trim()) {
      setFormError("연락처를 입력해 주세요.");
      return;
    }
    if (!password) {
      setFormError("비밀번호를 입력해 주세요.");
      return;
    }
    if (mode === "signup") {
      if (!name.trim()) {
        setFormError("이름을 입력해 주세요.");
        return;
      }
      if (!address.trim()) {
        setFormError("주소를 입력해 주세요.");
        return;
      }
      if (!consent) {
        setFormError("개인정보 수집·이용에 동의해 주세요.");
        return;
      }
    }
    setFormError("");
    setBusy(true);
    try {
      await apiJson("/api/auth/customer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          name: name.trim(),
          contact: contact.trim(),
          password,
          postalCode: postalCode.trim(),
          address: address.trim(),
          addressDetail: addressDetail.trim(),
          privacyConsent: mode === "signup" ? consent : undefined,
        }),
      });
      router.push(next);
      router.refresh();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "다시 시도해 주세요.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void handleSubmit();
      }}
      className="space-y-4"
    >
      <div className="flex gap-1 rounded-full border border-[var(--border)] p-1">
        <button
          type="button"
          aria-pressed={mode === "login"}
          onClick={() => setMode("login")}
          className={`min-h-11 flex-1 rounded-full px-3 py-2 text-sm font-bold ${
            mode === "login"
              ? "bg-[var(--accent)] text-[var(--accent-ink)]"
              : "text-[var(--dim)]"
          }`}
        >
          로그인
        </button>
        <button
          type="button"
          aria-pressed={mode === "signup"}
          onClick={() => setMode("signup")}
          className={`min-h-11 flex-1 rounded-full px-3 py-2 text-sm font-bold ${
            mode === "signup"
              ? "bg-[var(--accent)] text-[var(--accent-ink)]"
              : "text-[var(--dim)]"
          }`}
        >
          회원가입
        </button>
      </div>

      {mode === "signup" && (
        <div>
          <label
            htmlFor="ca-name"
            className="mb-1 block text-sm font-bold text-[var(--text)]"
          >
            이름
          </label>
          <input
            id="ca-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)]"
          />
        </div>
      )}

      <div>
        <label
          htmlFor="ca-contact"
          className="mb-1 block text-sm font-bold text-[var(--text)]"
        >
          연락처 {mode === "signup" ? "(로그인 ID로 씁니다)" : "(로그인 ID)"}
        </label>
        <input
          id="ca-contact"
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          placeholder="예: 010-1234-5678"
          autoComplete="tel"
          className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)]"
        />
      </div>

      <div>
        <label
          htmlFor="ca-password"
          className="mb-1 block text-sm font-bold text-[var(--text)]"
        >
          비밀번호
        </label>
        <input
          id="ca-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)]"
        />
        {mode === "signup" && (
          <p className="mt-1 text-xs text-[var(--dim)]">
            6자 이상으로 해 주세요.
          </p>
        )}
      </div>

      {mode === "signup" && (
        <>
          <div>
            <label
              htmlFor="ca-postal"
              className="mb-1 block text-sm font-bold text-[var(--text)]"
            >
              우편번호
            </label>
            <input
              id="ca-postal"
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              placeholder="예: 12973"
              autoComplete="postal-code"
              className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)]"
            />
          </div>
          <div>
            <label
              htmlFor="ca-address"
              className="mb-1 block text-sm font-bold text-[var(--text)]"
            >
              물건 받을 주소
            </label>
            <input
              id="ca-address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="예: 경기도 하남시 덕풍공원로 38"
              autoComplete="street-address"
              className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)]"
            />
          </div>
          <div>
            <label
              htmlFor="ca-address-detail"
              className="mb-1 block text-sm font-bold text-[var(--text)]"
            >
              상세주소
            </label>
            <input
              id="ca-address-detail"
              value={addressDetail}
              onChange={(e) => setAddressDetail(e.target.value)}
              placeholder="예: 103동 802호"
              className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)]"
            />
          </div>
          <ConsentNotice />
          <label className="flex items-start gap-2 text-sm text-[var(--text)]">
            <input
              id="ca-consent"
              type="checkbox"
              aria-label="개인정보 수집·이용 동의"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--accent)]"
            />
            <span>{CONSENT_NOTICE.checkboxLabel}</span>
          </label>
          <p className="text-xs leading-relaxed text-[var(--dim)]">
            여기에 등록한 이름·연락처·주소는 의뢰 요청문에 자동으로 들어가고,
            작업이 끝나면 등록 주소로 우체국 방문택배를 보내 드려요.
          </p>
        </>
      )}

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
        {busy ? "처리 중…" : mode === "signup" ? "가입하기" : "로그인"}
      </button>

      {mode === "login" && (
        <p className="text-center text-sm text-[var(--dim)]">
          아직 계정이 없으세요?{" "}
          <button
            type="button"
            onClick={() => setMode("signup")}
            className="font-bold text-[var(--accent)] underline"
          >
            회원가입하기
          </button>
        </p>
      )}
    </form>
  );
}
