// 운영자(마스터) 로그인·가입 페이지.
// - 이 페이지는 로그인 화면 안의 "운영자 로그인" 링크에서만 연결된다.
// - 이미 로그인한 운영자가 오면 홈으로 돌려보낸다.
import Link from "next/link";
import { redirect } from "next/navigation";
import { getMasterSession, masterAccountExists } from "@/lib/auth";
import MasterAuthForm from "@/components/MasterAuthForm";
import SiteHeader from "@/components/SiteHeader";

export const dynamic = "force-dynamic";

export default async function MasterPage() {
  const session = await getMasterSession();
  if (session) redirect("/");

  const accountExists = await masterAccountExists();

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <SiteHeader active="none" isMaster={false} customer={null} />
      <main className="mx-auto max-w-lg px-4 pb-10 pt-8">
        <h1 className="mb-1 text-xl font-black text-[var(--text)]">
          운영자 로그인
        </h1>
        <p className="mb-5 text-sm leading-relaxed text-[var(--dim)]">
          작업실 운영자 전용 페이지예요. 손님은 로그인할 필요가 없어요.
        </p>
        <MasterAuthForm accountExists={accountExists} />
        <p className="mt-6 text-center text-sm text-[var(--dim)]">
          <Link href="/" className="font-semibold text-[var(--accent)] underline">
            포트폴리오로 돌아가기
          </Link>
        </p>
      </main>
    </div>
  );
}
