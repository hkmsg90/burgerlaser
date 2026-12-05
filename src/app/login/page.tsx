// 손님 로그인·회원가입 페이지.
// 이미 로그인한 손님이 오면 홈으로 돌려보낸다.
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCustomerSession, getMasterSession } from "@/lib/auth";
import SiteHeader from "@/components/SiteHeader";
import CustomerAuthForm from "@/components/CustomerAuthForm";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const [customer, master] = await Promise.all([
    getCustomerSession(),
    getMasterSession(),
  ]);
  if (customer) redirect("/");

  const mode = (await searchParams).mode === "signup" ? "signup" : "login";

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <SiteHeader active="none" isMaster={!!master} customer={customer} />
      <main className="mx-auto max-w-lg px-4 pb-10 pt-8">
        <h1 className="mb-1 text-xl font-black text-[var(--text)]">
          {mode === "signup" ? "회원가입" : "로그인"}
        </h1>
        <p className="mb-5 text-sm leading-relaxed text-[var(--dim)]">
          로그인하면 의뢰 요청문에 이름·연락처·받을 주소가 자동으로 들어가고,
          작업이 끝나면 등록 주소로 우체국 택배를 보내 드려요. 회원이
          아니어도 포트폴리오 확인과 카카오톡 의뢰는 그대로 할 수 있어요.
        </p>
        <Suspense>
          <CustomerAuthForm initialMode={mode} />
        </Suspense>
        <p className="mt-6 text-center text-sm text-[var(--dim)]">
          <Link href="/" className="font-semibold text-[var(--accent)] underline">
            포트폴리오로 돌아가기
          </Link>
        </p>
      </main>
    </div>
  );
}
