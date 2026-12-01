// 수집·이용 동의 안내문 (개인정보보호법 제15조: 수집 항목·목적·보유기간 고지)
import Link from "next/link";
import { CONSENT_NOTICE } from "@/lib/privacy";

export default function ConsentNotice() {
  return (
    <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-3 text-xs leading-relaxed text-[var(--dim)]">
      <p className="mb-1 font-bold text-[var(--text)]">{CONSENT_NOTICE.title}</p>
      <ul className="list-disc space-y-0.5 pl-4">
        {CONSENT_NOTICE.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <Link
        href="/privacy"
        className="mt-1 inline-block min-h-8 font-semibold text-[var(--accent)] underline"
      >
        개인정보처리방침 전문 보기
      </Link>
    </div>
  );
}
