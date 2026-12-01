# 각인 포트폴리오 — burgerlaser.com

레이저 각인 작업실 포트폴리오 확인용 웹사이트 (standalone).
손님이 포트폴리오를 보고 품목을 확정하면 해당 링크를 복사해 개인 카카오톡
채팅방에 붙여넣어 의뢰하는 흐름이다. 사이트 안에서 주문·결제를 받지 않는다.

- **스택**: Next.js 15 (App Router, TypeScript) + Supabase (Postgres + Storage) + Vercel 배포
- **도메인**: burgerlaser.com (가비아 등록 완료, 만료일 2027-11-30)
- **이전**: Muse fullstack 아티팩트 `gagin-jeobsu-hompeiji` v5(포트폴리오 재편본)를
  독립 실행형으로 다시 만든 것. 기능·문구·데이터 모델은 지금 앱과 같다.

---

## 0. 준비물 (계정·키 목록)

| 항목 | 용도 | 비용 | 비고 |
|---|---|---|---|
| Supabase 계정 | DB + 사진 저장 | 무료 플랜으로 시작 가능 | https://supabase.com |
| Vercel 계정 | 웹사이트 호스팅·배포 | 무료(Hobby) 플랜으로 시작 가능 | https://vercel.com |
| GitHub 계정 | 코드 저장소 (Vercel 연동 배포용) | 무료 | https://github.com |
| 가비아 계정 | 도메인 burgerlaser.com 관리 (이미 있음) | 등록 완료 | DNS 설정에만 사용 |
| LLM API 키 | AI 각인 문구 추천 (선택) | 사용량 과금 | 없으면 문구 직접 입력만 가능 |

> 돈이 드는 단계는 없다. Supabase·Vercel 무료 플랜으로 시작하고,
> 트래픽·용량이 커지면 그때 유료 전환을 검토한다.

---

## 1. Supabase 프로젝트 만들기

1. https://supabase.com 에 로그인 → **New project**
2. Organization 선택 → 프로젝트 이름 입력 (예: `burgerlaser`)
3. Database Password: 아무거나 안전한 비밀번호로 정한다 (잊어도 됨 — 이 앱은 이 비밀번호를 쓰지 않음)
4. **Region: Singapore** 선택 (한국에서 가장 가깝다)
5. **Create new project** → 1~2분 기다린다

## 2. 테이블 + 사진 버킷 만들기 (SQL 2번 실행)

Supabase 대시보드 왼쪽 메뉴 **SQL Editor** → **New query**:

1. `supabase/migrations/0001_init.sql` 파일 전체를 복사해 붙여넣고 **Run** (테이블 5개 생성)
2. 새 쿼리를 열고 `supabase/storage.sql` 파일 전체를 복사해 붙여넣고 **Run** (사진 버킷 `product-photos` 생성)

확인: 왼쪽 메뉴 **Table Editor**에 `products`, `masters`, `master_sessions`,
`customers`, `customer_sessions`가 보이면 성공.
**Storage** 메뉴에 `product-photos` 버킷이 보이면 성공.

## 3. API 키 확인

Supabase 대시보드 왼쪽 메뉴 **Project Settings → API**에서 아래 3개를 복사한다:

- **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- **anon public** 키 → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- **service_role** 키 → `SUPABASE_SERVICE_ROLE_KEY` (절대 외부에 노출 금지)

## 4. 로컬에서 실행해 보기 (선택이지만 권장)

```bash
cd burgerlaser-app
npm install

# .env.example을 복사해 .env.local로 만들고 3번에서 복사한 키를 채운다
cp .env.example .env.local

# 개발 서버 실행 (http://localhost:3000)
npm run dev
```

`.env.local`은 Git에 올리지 않는다 (`.gitignore`에 이미 포함).

### 예시 품목 1개 넣기

```bash
npm run seed
```

- `products` 테이블이 비어 있을 때만 "(예시) M4A1 리시버 각인 세트" 1개를 넣는다.
- 이미 품목이 있으면 아무것도 하지 않는다.
- 예시 품목은 사진이 없다. 실제 작업 사진으로 교체하거나 지우고 새로 등록하면 된다.

## 5. GitHub에 코드 올리기

Vercel은 Git 저장소에서 코드를 가져와 배포한다.

```bash
cd burgerlaser-app
git init
git add .
git commit -m "각인 포트폴리오 standalone 앱 첫 버전"
# GitHub에서 빈 저장소(burgerlaser-app)를 만든 뒤
git remote add origin https://github.com/<본인아이디>/burgerlaser-app.git
git push -u origin main
```

## 6. Vercel 프로젝트 만들기 + 배포

1. https://vercel.com 에 로그인 → **Add New → Project**
2. GitHub 저장소 `burgerlaser-app` 선택 → **Import**
3. Framework Preset이 **Next.js**로 잡혀 있는지 확인 → **Deploy**를 누르기 전에
   **Environment Variables**를 먼저 입력한다 (아래 표). 입력 후 **Deploy**.

| 변수 이름 | 값 | 어디서 |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL | 3번 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon public 키 | 3번 |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role 키 | 3번 |
| `LLM_API_KEY` | (선택) OpenAI API 키 등 | 없으면 비워 둔다 |
| `LLM_BASE_URL` | (선택) 기본값 `https://api.openai.com/v1` | 비워 두면 기본값 |
| `LLM_MODEL` | (선택) 기본값 `gpt-4o-mini` | 비워 두면 기본값 |

`NEXT_PUBLIC_SUPABASE_ANON_KEY`는 현재 앱 코드에서 직접 쓰지 않지만,
Supabase 기본 키라 함께 보관한다.

4. 배포가 끝나면 Vercel이 주는 임시 주소(`https://burgerlaser-app-xxx.vercel.app`)로
   사이트가 열리는지 확인한다. 포트폴리오 빈 화면이 뜨면 정상.

> 이후 코드를 고쳐 GitHub에 push하면 Vercel이 자동으로 다시 배포한다.

## 7. Gabia DNS 연결 + SSL 확인 (도메인 연결)

1. **Vercel 대시보드 → 프로젝트 → Settings → Domains**에서
   `burgerlaser.com`과 `www.burgerlaser.com`을 추가한다.
   (Vercel이 각 도메인에 필요한 DNS 레코드를 알려준다)
2. **가비아 → My가비아 → 도메인 관리 → burgerlaser.com → DNS 관리**에서
   기존 레코드를 지우지 말고 아래 레코드를 추가/수정한다.

   | 호스트 | 타입 | 값 |
   |---|---|---|
   | `@` (또는 빈칸) | A | `76.76.21.21` |
   | `www` | CNAME | `cname.vercel-dns.com.` |

   - `@`는 루트 도메인(burgerlaser.com 자체)을 뜻한다. 가비아 화면에서 호스트를
     비워 두거나 `@`로 적는다 (화면 안내에 따른다).
   - CNAME 값 끝에 마침표(.)를 붙이라고 나오면 붙이고, 안 붙이라고 나오면 안 붙인다.
   - TTL은 기본값 그대로 두면 된다.

3. DNS 전파에 보통 수 분~수십 분 걸린다. 전파가 끝나면 Vercel Domains 화면의
   상태가 **Valid Configuration**으로 바뀐다.
4. **SSL은 Vercel이 자동으로 발급한다** (Let's Encrypt). 상태가 Valid가 되면
   `https://burgerlaser.com`으로 열리는지 확인한다. 자물쇠 표시가 뜨면 완료.
5. `https://www.burgerlaser.com`도 열리는지 확인한다.

> 주의: DNS를 바꾸는 동안 예전 주소가 잠시 안 열릴 수 있다. 작업은 손님이
> 없는 시간대에 하는 게 좋다.

## 8. 운영 시작 체크리스트

배포·도메인 연결이 끝나면 아래 순서대로 한다.

- [ ] `https://burgerlaser.com` 접속 확인 (포트폴리오 빈 화면)
- [ ] 페이지 맨 아래 작은 **운영자 로그인** 링크 → 운영자 계정 만들기
      (처음 한 번만. 이메일 + 비밀번호 6자 이상. 계정은 딱 1개만 만들 수 있음)
- [ ] `npm run seed`로 예시 품목을 넣었으면, 사이트에서 확인
- [ ] 예시 품목의 사진·문구를 실제 작업물로 교체하거나, 예시 품목을 지우고
      실제 품목들을 등록 (품목 등록 탭에서 사진 업로드 → AI 추천 확인 → 저장)
- [ ] 손님 입장에서 테스트: 품목 상세 열기 → **의뢰 요청문 복사** →
      딥링크(`https://burgerlaser.com#item-<번호>`)가 복사문에 들어가는지 확인 →
      복사한 링크를 새 탭에 붙여넣으면 해당 품목 상세가 바로 열리는지 확인
- [ ] 손님 회원가입 테스트: 이름·연락처·주소 입력 + 동의 체크 →
      로그인하면 복사문에 이름·연락처·주소가 들어가는지 확인
- [ ] AI 추천을 쓸 거면 `LLM_API_KEY`를 Vercel 환경변수에 넣고 재배포
      (키가 없으면 문구 직접 입력만 가능)

## 9. 기능 목록 (지금 앱과 동일)

- **포트폴리오 목록**: 품목 사진 + 각인 문구만 표시 (가격 표시 없음). 최신순.
- **품목 상세 + 딥링크**: `#item-<항목번호>` 해시로 열면 해당 품목 상세 시트가
  자동으로 열리고, 닫으면 해시가 지워진다.
- **의뢰 요청문 복사** (목록·상세 모두): 작업명, 항목 번호(#id), 각인 문구,
  딥링크 줄(`링크: (페이지 주소)#item-<항목번호>`), 로그인한 손님이면
  이름·연락처·받을 주소까지 포함한 요청문을 클립보드에 복사.
- **손님 회원가입/로그인**: 이름·연락처(로그인 ID)·비밀번호·물건받을 주소만 수집.
  내 정보에서 주소 수정·탈퇴 가능.
- **개인정보보호법 대응**: 가입 시 수집 항목·목적·보유기간 고지 후 동의 체크 필수
  (미리 체크 안 함), 개인정보처리방침 페이지(푸터·가입 화면에서 연결),
  비밀번호 bcrypt 암호화, 탈퇴 시 계정 정보 즉시 삭제.
- **마스터 로그인**: 메뉴에 노출하지 않고 페이지 맨 아래 작은 링크로만 진입.
  로그인하면 품목 등록·수정·숨김·삭제 메뉴가 나타난다. 계정은 1개만 만들 수 있다.
- **품목 등록**: 레퍼런스 사진 수동 업로드(JPEG로 자동 정규화, 최대 1600px),
  각인 문구(위치·문구·폰트·크기·방향) 입력, AI 자동 추천 + 수동 수정,
  등록 즉시 목록 최상단에 표시.
- **AI 각인 문구 추천**: LLM 키가 있을 때만 동작. 사진에서 읽을 수 없는 문구는
  지어내지 않고 비워 두며, 아무것도 확인할 수 없으면 "확인 불가"로 표시.

## 10. 파일 구조

```
burgerlaser-app/
├── README.md                      이 문서
├── package.json                   의존성 (next, react, supabase-js, bcryptjs, zod)
├── next.config.ts / tsconfig.json / postcss.config.mjs
├── .env.example                   환경변수 목록 (복사해서 .env.local로 사용)
├── public/favicon.svg
├── supabase/
│   ├── migrations/0001_init.sql   테이블 5개 (products, masters, master_sessions,
│   │                               customers, customer_sessions) + RLS
│   └── storage.sql                사진 버킷 product-photos (공개 버킷)
├── scripts/seed.mjs               예시 품목 1개 시드 (npm run seed)
└── src/
    ├── app/
    │   ├── layout.tsx / globals.css / page.tsx   홈(포트폴리오)
    │   ├── login/page.tsx         손님 로그인·회원가입
    │   ├── my/page.tsx            내 정보 (주소 수정·탈퇴)
    │   ├── master/page.tsx        운영자 로그인·가입 (푸터 링크에서만 연결)
    │   ├── privacy/page.tsx       개인정보처리방침
    │   └── api/
    │       ├── products/route.ts          목록·등록
    │       ├── products/[id]/route.ts     1건 조회·수정·삭제
    │       ├── auth/master/route.ts       운영자 로그인·가입·세션·로그아웃
    │       ├── auth/customer/route.ts     손님 로그인·가입·프로필·탈퇴
    │       ├── auth/customer/logout/route.ts  손님 로그아웃
    │       └── suggest-markings/route.ts  AI 각인 문구 추천
    ├── components/
    │   ├── PortfolioHome.tsx      홈 화면 (헤더·히어로·그리드·상세 시트·해시 처리·푸터)
    │   ├── ProductCard.tsx / ProductDetailSheet.tsx / MarkingList.tsx
    │   ├── ProductForm.tsx        품목 등록·수정 (사진 업로드·AI 추천·문구 편집)
    │   ├── CustomerAuthForm.tsx / MasterAuthForm.tsx / MyPageForm.tsx
    │   └── PrivacyPolicy.tsx / ConsentNotice.tsx
    └── lib/
        ├── types.ts / supabase.ts / auth.ts / products.ts
        ├── inquiry.ts             의뢰 요청문 + 딥링크 + 클립보드 복사
        ├── privacy.ts             방침·동의 안내 문구
        └── http.ts                API 응답 헬퍼
```

## 11. 운영 참고

- **무료 플랜 한도 (Supabase)**: DB 500MB, Storage 1GB, 월 50,000 MAU.
  사진은 Storage에 쌓이므로, 품목이 늘면 용량을 가끔 확인한다.
  (대시보드 → Settings → Usage)
- **무료 플랜 한도 (Vercel Hobby)**: 개인·취미 용도 무료. 트래픽이 커지면
  Pro 전환을 검토한다.
- **사진**: Storage `product-photos` 버킷은 공개 버킷이다. 포트폴리오 사진은
  누구나 볼 수 있는 공개 자료라서 맞는 설정이다.
- **백업**: Supabase 무료 플랜은 자동 백업이 없다. 품목이 쌓이면 가끔
  Table Editor에서 `products`를 CSV로 내보내 보관하는 게 안전하다.
- **운영자 비밀번호를 잊었을 때**: Supabase Table Editor에서 `masters`
  테이블의 행을 지우고, 사이트 푸터 **운영자 로그인**에서 계정을 다시 만든다.
  (계정은 1개만 만들 수 있어서, 기존 행을 지워야 새로 만들 수 있다)
- **손님 비밀번호 찾기**: 현재 비밀번호 찾기(재설정) 기능이 없다. 손님이
  비밀번호를 잊으면 운영자가 Supabase `customers` 테이블에서 해당 손님 행을
  지워 주고, 손님이 다시 가입하게 한다. (필요하면 나중에 재설정 기능을 추가한다)
- **주문 기능이 없는 이유**: 이 사이트는 포트폴리오 확인용이다. 주문·결제는
  카카오톡 상담에서 진행한다. 그래서 주문 테이블이 없다.

## 12. 트러블슈팅

| 증상 | 원인·대처 |
|---|---|
| 사이트가 "환경변수가 설정되지 않았어요"를 보여준다 | Vercel 환경변수가 빠졌다. 6번 표를 다시 확인하고 재배포한다. (환경변수를 바꾼 뒤에는 꼭 Redeploy) |
| 사진이 안 올라간다 | Storage 버킷이 없거나 `storage.sql`을 안 실행했다. 2번을 다시 확인한다. |
| 사진이 안 보인다 | 버킷이 private로 만들어졌을 수 있다. Storage → product-photos → public인지 확인한다. |
| AI 추천이 "키가 설정되지 않았어요"라고 한다 | `LLM_API_KEY`가 없다. 키를 넣고 재배포하거나, 문구를 직접 입력한다. |
| AI 추천이 자주 시간 초과된다 | Vercel Hobby는 함수 실행이 10초로 제한돼서, 느린 응답은 끊긴다. 문구 직접 입력으로 진행하거나, Pro 플랜에서 `src/app/api/suggest-markings/route.ts`의 `maxDuration`을 60으로 올린다. |
| 도메인으로 안 열린다 | DNS 전파 대기(수십 분) 또는 레코드 오타. Vercel Domains 화면의 안내와 가비아 레코드를 대조한다. |
| `https://` 자물쇠가 안 뜬다 | Vercel SSL 발급 대기 중이다. Domains 상태가 Valid가 된 뒤 몇 분 더 기다린다. |
| 운영자 로그인이 안 된다 | 이메일·비밀번호 오타 확인. 그래도 안 되면 11번 "비밀번호를 잊었을 때" 참고. |

---

## 지금 앱과 달라진 점 (재구축 시 내린 결정)

- **주문 테이블 없음**: 포트폴리오 전용이라 `orders` 테이블과 주문 API를 만들지
  않았다. 탈퇴 시 진행 중 접수 검사도 없다 (진행 중 접수가 생길 수 없으므로).
  카카오톡 거래 기록 보존은 방침 문구에 그대로 둔다.
- **비밀번호 해시 bcrypt로 변경**: 지금 앱은 SHA-256(salt+비밀번호)였고, 새 앱은
  bcrypt를 쓴다 (더 안전하고 업계 표준). 지금 앱 DB가 넘어오지 않으므로
  기존 비밀번호 마이그레이션 문제는 없다. 운영자 계정은 새로 만들어야 한다.
- **세션 저장 방식 변경**: 지금 앱은 토큰을 localStorage에 두었고, 새 앱은
  httpOnly 쿠키로 둔다 (자바스크립트로 토큰을 훔쳐갈 수 없어 더 안전하다).
  토큰 자체는 DB에 SHA-256 해시로만 저장한다.
- **로그인·회원가입·내 정보는 페이지로**: 지금 앱은 모달 시트였고, 새 앱은
  `/login`, `/my`, `/master` 페이지다. 카톡 링크로 들어온 손님도 뒤로가기·새로고침이
  자연스럽다. 푸터의 "운영자 로그인" 작은 링크와 개인정보처리방침 연결은 그대로다.
- **AI 추천은 OpenAI 호환 API로**: 지금 앱은 플랫폼 내장 비전 AI였고, 새 앱은
  `LLM_API_KEY`로 OpenAI 호환 채팅 API를 직접 호출한다. 키가 없으면 503을
  돌려주고 문구 직접 입력만 가능하게 한다. 읽을 수 없는 문구는 지어내지 않는다.
