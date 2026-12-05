// 포트폴리오 홈 (서버 컴포넌트).
// - 품목 목록 + 로그인 상태(운영자·손님)를 서버에서 읽어 클라이언트 홈에 넘긴다.
// - 품목이 없으면 빈 목록을 그대로 보여준다 (예시 품목은 seed 스크립트로 1번만 넣는다).
import { getCustomerSession, getMasterSession } from "@/lib/auth";
import {
  listProductRows,
  listPublicProductItems,
  toProductListItem,
  db,
} from "@/lib/products";
import type { ProductListItem } from "@/lib/types";
import PortfolioHome from "@/components/PortfolioHome";

export const dynamic = "force-dynamic";
// DB(Supabase 싱가포르)와 같은 리전에서 실행해 왕복 지연을 줄인다.
export const preferredRegion = "sin1";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ register?: string }>;
}) {
  const [master, customer] = await Promise.all([
    getMasterSession(),
    getCustomerSession(),
  ]);
  let products: ProductListItem[] = [];
  try {
    products = master
      ? (await listProductRows(db(), { includeHidden: true })).map(
          toProductListItem,
        )
      : await listPublicProductItems();
  } catch {
    // DB/환경변수 문제면 빈 목록으로 렌더링한다. (API가 에러를 안내한다)
    products = [];
  }

  const initialTab =
    master && (await searchParams).register === "1"
      ? "register"
      : "products";
  return (
    <PortfolioHome
      initialProducts={products}
      isMaster={!!master}
      customer={customer}
      initialTab={initialTab}
    />
  );
}
