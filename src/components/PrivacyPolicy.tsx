// 개인정보처리방침 전문 (개인정보보호법 제30조 항목).
// /privacy 페이지와 회원가입 화면이 같은 문구를 공유한다.
import { POLICY_INTRO, POLICY_SECTIONS, POLICY_EFFECTIVE_DATE } from "@/lib/privacy";

export default function PrivacyPolicy() {
  return (
    <div className="space-y-4 text-sm leading-relaxed text-[var(--text)]">
      <p className="text-[var(--dim)]">
        {POLICY_INTRO} 시행일: {POLICY_EFFECTIVE_DATE}
      </p>
      {POLICY_SECTIONS.map((section) => (
        <section key={section.heading}>
          <h3 className="mb-1 font-bold">{section.heading}</h3>
          {section.bullets && (
            <ul className="list-disc space-y-1 pl-5">
              {section.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          )}
          {section.paragraphs.map((p) => (
            <p key={p} className="mt-1">
              {p}
            </p>
          ))}
        </section>
      ))}
    </div>
  );
}
