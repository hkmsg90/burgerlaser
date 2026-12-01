// 예시 품목 1개 시드 스크립트.
// 사용법: .env.local을 채운 뒤 `npm run seed` (또는 `node scripts/seed.mjs`)
// - products 테이블이 비어 있을 때만 예시 품목 1개를 넣는다.
// - 이미 품목이 있으면 아무것도 하지 않는다 (중복 시드 방지).
// - 예시 품목은 지금 앱의 seedExampleProduct와 같은 내용이다.
//   사진은 없다. 실제 작업 사진으로 교체하거나 지우고 새로 등록하면 된다.
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

// .env.local을 직접 읽는다 (dotenv 의존성 없이).
function loadEnvLocal() {
  const path = join(root, ".env.local");
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}

loadEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error(
    "환경변수가 없어요. .env.local에 NEXT_PUBLIC_SUPABASE_URL과 SUPABASE_SERVICE_ROLE_KEY를 채워 주세요.",
  );
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const { data: existing, error: checkError } = await supabase
  .from("products")
  .select("id")
  .limit(1);
if (checkError) {
  console.error("품목 확인에 실패했어요:", checkError.message);
  console.error("마이그레이션(0001_init.sql)을 Supabase SQL Editor에서 먼저 실행했는지 확인해 주세요.");
  process.exit(1);
}
if ((existing?.length ?? 0) > 0) {
  console.log("이미 품목이 있어요. 시드를 건너뜁니다.");
  process.exit(0);
}

const { data, error } = await supabase
  .from("products")
  .insert({
    name: "(예시) M4A1 리시버 각인 세트",
    category: "리시버",
    price: 100000,
    description:
      "예시로 등록된 품목이에요. 사진은 실제 작업 사진으로 교체하고, 문구와 가격은 품목 수정에서 바꾸거나 이 품목을 지우고 새로 등록해 주세요.",
    photo_path: null,
    photo_mime: null,
    markings: [
      {
        position: "리시버 좌측",
        text: "PROPERTY OF U.S. GOVT. M4A1 CARBINE CAL. 5.56 MM",
        font: "",
        sizeMm: null,
        direction: "총구 방향 기준 정방향",
        aiSuggested: false,
      },
      {
        position: "리시버 우측",
        text: "총번 각인 (의뢰 시 본인 총번으로 교체)",
        font: "",
        sizeMm: null,
        direction: "",
        aiSuggested: false,
      },
      {
        position: "셀렉터",
        text: "SAFE · SEMI · AUTO",
        font: "",
        sizeMm: null,
        direction: "",
        aiSuggested: false,
      },
    ],
    notes: "예시 품목 — 실제 접수 전에 내용을 확인해 주세요.",
    status: "판매중",
  })
  .select("id")
  .single();

if (error) {
  console.error("예시 품목 등록에 실패했어요:", error.message);
  process.exit(1);
}
console.log(`예시 품목 1개를 등록했어요. (id: ${data.id})`);
