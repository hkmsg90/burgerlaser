// 운영자(마스터) 로그인·가입 폼 (/master 페이지).
// - 계정이 아직 없으면 가입 폼(계정은 딱 1개만 만들 수 있음),
//   있으면 로그인 폼.
// - 이 페이지는 로그인 화면 안의 "운영자 로그인" 링크에서만 연결된다.
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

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

export default function MasterAuthForm({
  accountExists,
}: {
  accountExists: boolean;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">(
    accountExists ? "login" : "signup",
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim()) {
      setFormError("이메일을 입력해 주세요.");
      return;
    }
    if (!password) {
      setFormError("비밀번호를 입력해 주세요.");
      return;
    }
    if (mode === "signup" && password.length < 6) {
      setFormError("비밀번호는 6자 이상으로 해 주세요.");
      return;
    }
    setFormError("");
    setBusy(true);
    try {
      await apiJson("/api/auth/master", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, email: email.trim(), password }),
      });
      router.push("/");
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
      <p className="text-sm leading-relaxed text-[var(--dim)]">
        {accountExists
          ? "운영자 계정으로 로그인하면 품목 등록·수정 메뉴가 나타나요."
          : "아직 운영자 계정이 없어요. 처음 한 번만 계정을 만들 수 있어요. 만든 뒤에는 이 화면에서 로그인합니다."}
      </p>

      <div>
        <label
          htmlFor="ma-email"
          className="mb-1 block text-sm font-bold text-[var(--text)]"
        >
          이메일
        </label>
        <input
          id="ma-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)]"
        />
      </div>

      <div>
        <label
          htmlFor="ma-password"
          className="mb-1 block text-sm font-bold text-[var(--text)]"
        >
          비밀번호
        </label>
        <input
          id="ma-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)]"
        />
        {mode === "signup" && (
          <p className="mt-1 text-xs text-[var(--dim)]">
            6자 이상으로 해 주세요. 운영자 계정은 딱 1개만 만들 수 있어요.
          </p>
        )}
      </div>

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
        {busy ? "처리 중…" : mode === "signup" ? "운영자 계정 만들기" : "로그인"}
      </button>

      {accountExists && mode === "login" && (
        <p className="text-center text-xs text-[var(--dim)]">
          비밀번호를 잊으셨으면 Supabase masters 테이블에서 계정을 지우고
          다시 만드세요. (README 참고)
        </p>
      )}
    </form>
  );
}
