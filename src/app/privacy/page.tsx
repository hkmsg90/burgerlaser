// 개인정보처리방침 페이지 (개인정보보호법 제30조).
import Link from "next/link";
import PrivacyPolicy from "@/components/PrivacyPolicy";

export const metadata = {
  title: "개인정보처리방침 — 각인 포트폴리오",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <main className="mx-auto max-w-lg px-4 pb-10 pt-8">
        <h1 className="mb-4 text-xl font-black text-[var(--text)]">
          개인정보처리방침
        </h1>
        <PrivacyPolicy />
        <p className="mt-6 text-center text-sm text-[var(--dim)]">
          <Link href="/" className="font-semibold text-[var(--accent)] underline">
            포트폴리오로 돌아가기
          </Link>
        </p>
      </main>
    </div>
  );
}
