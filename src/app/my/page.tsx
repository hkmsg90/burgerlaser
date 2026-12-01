// 내 정보 페이지 (로그인한 손님만).
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCustomerSession } from "@/lib/auth";
import MyPageForm from "@/components/MyPageForm";

export const dynamic = "force-dynamic";

export default async function MyPage() {
  const customer = await getCustomerSession();
  if (!customer) redirect("/login?next=/my");

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <main className="mx-auto max-w-lg px-4 pb-10 pt-8">
        <h1 className="mb-4 text-xl font-black text-[var(--text)]">내 정보</h1>
        <MyPageForm customer={customer} />
        <p className="mt-6 text-center text-sm text-[var(--dim)]">
          <Link href="/" className="font-semibold text-[var(--accent)] underline">
            포트폴리오로 돌아가기
          </Link>
        </p>
      </main>
    </div>
  );
}
