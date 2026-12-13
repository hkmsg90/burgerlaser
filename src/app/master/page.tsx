// 운영자(마스터) 페이지.
// - 로그인 안 한 상태: 운영자 로그인·가입 폼 (로그인 화면 안의
//   "운영자 로그인" 링크에서만 연결된다).
// - 로그인한 상태: 운영자 대시보드 — 공임 안내 추가 안내(어덴덤) 편집 등.
import Link from "next/link";
import {
  getCustomerSession,
  getMasterSession,
  masterAccountExists,
} from "@/lib/auth";
import { getGuideAddendum } from "@/lib/guideAddendum";
import GuideAddendumEditor from "@/components/GuideAddendumEditor";
import MasterAuthForm from "@/components/MasterAuthForm";
import SiteHeader from "@/components/SiteHeader";

export const dynamic = "force-dynamic";

export default async function MasterPage() {
  const [session, customer] = await Promise.all([
    getMasterSession(),
    getCustomerSession(),
  ]);

  if (!session) {
    const accountExists = await masterAccountExists();
    return (
      <div className="min-h-screen bg-[var(--bg)]">
        <SiteHeader active="none" isMaster={false} customer={customer} />
        <main className="mx-auto max-w-lg px-4 pb-10 pt-8">
          <h1 className="mb-1 text-xl font-black text-[var(--text)]">
            운영자 로그인
          </h1>
          <p className="mb-5 text-sm leading-relaxed text-[var(--dim)]">
            작업실 운영자 전용 페이지예요. 손님은 로그인할 필요가 없어요.
          </p>
          <MasterAuthForm accountExists={accountExists} />
          <p className="mt-6 text-center text-sm text-[var(--dim)]">
            <Link
              href="/"
              className="font-semibold text-[var(--accent)] underline"
            >
              포트폴리오로 돌아가기
            </Link>
          </p>
        </main>
      </div>
    );
  }

  const addendum = await getGuideAddendum();

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <SiteHeader active="none" isMaster customer={customer} />
      <main className="mx-auto max-w-3xl px-4 pb-10 pt-8">
        <h1 className="mb-1 text-xl font-black text-[var(--text)]">
          운영자 페이지
        </h1>
        <p className="mb-6 text-sm leading-relaxed text-[var(--dim)]">
          {session.email} 계정으로 로그인 중이에요.
        </p>

        <section
          aria-label="공임 안내 추가 안내 편집"
          className="mb-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
        >
          <h2 className="mb-2 text-lg font-black text-[var(--text)]">
            공임 안내 추가 안내 (어덴덤)
          </h2>
          <p className="mb-3 text-sm leading-relaxed text-[var(--dim)]">
            주의사항을 새로 추가하거나 바꿀 때 여기에 적으면{" "}
            <Link
              href="/guide#addendum"
              className="font-semibold text-[var(--accent)] underline"
            >
              공임 안내 페이지
            </Link>
            에 바로 반영돼요.
          </p>
          <GuideAddendumEditor
            initialText={addendum.text}
            initialUpdatedAt={addendum.updatedAt}
          />
        </section>

        <section
          aria-label="운영자 바로가기"
          className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
        >
          <h2 className="mb-3 text-lg font-black text-[var(--text)]">
            바로가기
          </h2>
          <ul className="space-y-2 text-sm leading-relaxed">
            <li>
              <Link
                href="/?register=1"
                className="font-semibold text-[var(--accent)] underline"
              >
                품목 등록
              </Link>
            </li>
            <li>
              <Link
                href="/guide"
                className="font-semibold text-[var(--accent)] underline"
              >
                공임 안내 페이지 보기
              </Link>
            </li>
            <li>
              <Link
                href="/"
                className="font-semibold text-[var(--accent)] underline"
              >
                포트폴리오 보기
              </Link>
            </li>
          </ul>
        </section>
      </main>
    </div>
  );
}
