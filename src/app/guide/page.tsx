// 공임 안내사항 페이지 (정적 안내문).
// - 운영자의 아카라이브 공임 안내 게시글
//   (https://arca.live/b/airsoft2077/185027675)을 정리한 버전이다.
//   규칙과 금액, 조건은 원문 그대로 두고, 흩어진 내용을
//   신청 → 기본 안내 → 규칙 10가지 → 마감·소재 → 기타 순으로
//   묶고 중복을 제거했다. 원문은 페이지 아래 링크로 남겨뒀다.
// - 주문·결제는 받지 않는다. 공임 신청은 카카오톡 오픈채팅으로 연결한다.
import Link from "next/link";
import { getCustomerSession, getMasterSession } from "@/lib/auth";
import { KAKAO_OPEN_CHAT_URL } from "@/lib/inquiry";
import SiteHeader from "@/components/SiteHeader";

export const dynamic = "force-dynamic";

const ARCA_ORIGINAL = "https://arca.live/b/airsoft2077/185027675";

function ApplyButton() {
  return (
    <a
      href={KAKAO_OPEN_CHAT_URL}
      target="_blank"
      rel="noreferrer"
      className="inline-flex min-h-12 items-center rounded-[var(--radius)] bg-[var(--accent)] px-5 py-3 text-base font-bold text-[var(--accent-ink)]"
    >
      공임 신청하기 (카카오톡 오픈채팅)
    </a>
  );
}

export default async function GuidePage() {
  const [master, customer] = await Promise.all([
    getMasterSession(),
    getCustomerSession(),
  ]);
  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <SiteHeader active="guide" isMaster={!!master} customer={customer} />
      <main className="mx-auto max-w-3xl px-4 pb-10 pt-8">
        <h1 className="mb-1 text-xl font-black text-[var(--text)]">
          공임 안내사항
        </h1>
        <p className="mb-6 text-sm leading-relaxed text-[var(--dim)]">
          레이저 각인 공임 안내입니다. 신청 전에 아래 내용을 반드시 읽어주세요.
          안내를 읽지 않아 발생한 문제는 책임지지 않습니다.
        </p>

        <section
          aria-label="공임 신청"
          className="mb-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
        >
          <h2 className="mb-2 text-lg font-black text-[var(--text)]">
            공임 신청
          </h2>
          <p className="mb-3 text-sm leading-relaxed text-[var(--text)]">
            비용은 후불, 택배는 우체국 택배 배송비 기준을 따릅니다. 공임
            신청은 카카오톡 오픈채팅으로 받습니다.
          </p>
          <ApplyButton />
        </section>

        <section
          aria-label="꼭 읽어주세요"
          className="mb-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
        >
          <h2 className="mb-2 text-lg font-black text-[var(--text)]">
            꼭 읽어주세요
          </h2>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-[var(--text)]">
            <li>
              손톱만큼의 기스도 허용 안 되는 분은 공임 불가합니다. 작업
              특성상 미세한 기스가 발생할 수 있습니다.
            </li>
            <li>
              각인 하자 외 배송 중 파손, 분실에 대한 클레임은 불가합니다.
              물건은 포장되어 온 상태 그대로 포장되어 돌아갑니다.
            </li>
            <li>
              정확한 시안, 레퍼런스 없이 요청되어 작업된 각인에 대한 클레임은
              불가합니다.
            </li>
            <li>
              완성된 제품은 아카라이브 개인공임란에 게시됩니다. 민감한 정보가
              담겨 있는 분은 사전에 알려주세요.
            </li>
          </ul>
        </section>

        <section
          aria-label="공임 규칙"
          className="mb-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
        >
          <h2 className="mb-1 text-lg font-black text-[var(--text)]">
            Deep dark 각인 Fantasy
          </h2>
          <p className="mb-3 text-sm leading-relaxed text-[var(--dim)]">
            레이저 각인 공임 작업 안내입니다.
          </p>
          <figure className="mb-4">
            <img
              src="/guide/deep-engraving.jpg"
              alt="딥다크 각인 예시 — Daniel Defense DDM4 하부 리시버에 깊고 어둡게 박힌 각인"
              className="w-full rounded-[var(--radius)]"
            />
            <figcaption className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
              딥다크 각인 — 깊고 어둡게 선명하게 박힌 각인입니다
            </figcaption>
          </figure>
          <ol className="list-decimal space-y-3 pl-5 text-sm leading-relaxed text-[var(--text)]">
            <li>
              고가의 제품, 디테일한 각인은 전문 업체에 의뢰해 주세요. 저는
              취미로 하는 각인입니다.
            </li>
            <li>
              본업이 아니라 취미로 합니다. 신속한 대응, 친절한 대응은 기대하지
              말아주세요.
            </li>
            <li>
              &ldquo;각인 뭐 대충 박지 뭐&rdquo; 하시는 분, 장난감이 내 손에
              빨리 안 와도 괜찮은 분은 대환영입니다.
            </li>
            <li>
              기스에 민감하신 분, 고증에 엄격하신 분, 각인 형상과 사이즈를
              소수점 mm 단위까지 신경 쓰시는 분은 전문 업체를 이용해 주세요.
              (ㅁㄷㄹㅁㅅ or ㅂㄹㅅㅌ 추천)
            </li>
            <li>
              수십, 수백만 원짜리 총은 잘도 사면서 남의 시간과 인건비를 가볍게
              보시는 분은 각인기를 직접 사서 작업하시는 걸 추천합니다.
            </li>
            <li>
              택배는 보내주신 포장 그대로 다시 포장해서 보냅니다. 포장 잘해서
              보내주세요.
            </li>
            <li>
              분해해서 보내주세요. 분해 안 하고 보내시면 건당 10만 원 분해비가
              청구됩니다. 제가 분해하면 기스가 날 수 있고 책임지지 않습니다.
            </li>
            <li>
              요청사항을 대충 써놓고 작업 전에 초안을 보여달라는 분은 전문
              업체를 추천합니다.
            </li>
            <li>
              안내문을 다 안 읽으면 공임 신청이 안 됩니다. 시험 80점 이상
              맞아야 작업에 착수합니다.
            </li>
            <li>
              덧방(기존 각인을 더 깊게 박는 작업)은 사전에 제품 상태를 반드시
              알려주세요. 기존 각인이 보인다고 나중에 말씀하셔도 무시하고
              박습니다.
            </li>
          </ol>
        </section>

        <section
          aria-label="마감과 소재"
          className="mb-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
        >
          <h2 className="mb-2 text-lg font-black text-[var(--text)]">
            마감과 소재
          </h2>
          <ul className="list-disc space-y-3 pl-5 text-sm leading-relaxed text-[var(--text)]">
            <li>
              <strong>세라코트:</strong> 내구성이 강한 도료로 피막을 만드는
              도장입니다. 아노다이징보다 색상이 다양하고 금속성 무광 마감이
              특징입니다. 아노다이징은 알루미늄만 가능하지만, 세라코트는 어떤
              금속이든 가능하고 분해 없이 적용되는 작업도 있습니다.
            </li>
            <li>
              <strong>블루잉:</strong> 블루잉 용액으로 산화피막을 만들어
              방청 처리하는 방법입니다. 자잘한 기스를 없애는 데는 좋지만
              품질이 균일하지 않고, 제대로 된 방청 효과를 기대하기는
              어렵습니다.
              <figure className="mt-2 space-y-2">
                <img
                  src="/guide/bluing-1.jpg"
                  alt="블루잉 예시 — Colt 하부 리시버에 블루잉 용액을 바르는 중"
                  className="w-full rounded-[var(--radius)]"
                />
                <img
                  src="/guide/bluing-2.jpg"
                  alt="블루잉 예시 — 각인 후 블루잉 마감된 Colt M4A1 하부 리시버"
                  className="w-full rounded-[var(--radius)]"
                />
                <figcaption className="text-xs leading-relaxed text-[var(--dim)]">
                  각인 후 블루잉 마감된 리시버 (위: 블루잉 용액 도포 중,
                  아래: 마감 후)
                </figcaption>
              </figure>
            </li>
            <li>
              <strong>파이버 레이저와 타각:</strong> 파이버 레이저는 모재를
              균일하게 파내는 방식이라, 핀/롤을 압착해 주변을 불룩하게 만드는
              타각(롤 각인)과 같은 효과를 낼 수 없습니다. 타각은 대량 생산
              방식이라 1:1 커스텀 제작은 어렵습니다.
            </li>
            <li>
              <strong>덧방:</strong> 기존 각인 깊이가 부족하거나 세라코트
              마감 후에도 마킹 자국이 보이는 표면에 같은 위치에 다시 박는
              작업입니다. 난이도가 높고 실패 확률이 높습니다. 95%는 위치가
              맞지만, 5%의 위치 조정 실패 가능성이 30% 이상입니다.
            </li>
            <li>
              <strong>도장된 제품에 각인하면:</strong> 도장면이 절단되면서
              각인 부위부터 피막이 들뜨기 시작합니다. 특히 세라코트 같은
              고가의 리시버는 각인 후 전체 피막 박리와 전체 방청 작업을 해야
              좋은 품질을 기대할 수 있습니다.
            </li>
            <li>
              <strong>마킹:</strong> 매우 얕은 음각이라 모재가 노출되고,
              시간이 지나면 처음엔 하얗던 마킹이 점점 누렇게 녹이 슬거나(스틸)
              산화물이 생깁니다(알루미늄).
            </li>
            <li>
              너무 작은 사이즈, 섬세한 텍스트나 이미지는 음각 각인이
              불가합니다.
            </li>
          </ul>
          <figure className="mt-4">
            <img
              src="/guide/marking.jpg"
              alt="얕은 마킹 예시 — HK MP5 탄창에 박힌 작은 글자 마킹"
              className="w-full rounded-[var(--radius)]"
            />
            <figcaption className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
              얕은 마킹 — 모재가 노출돼 시간이 지나면 누렇게 녹이 슬거나
              산화물이 생깁니다
            </figcaption>
          </figure>
        </section>

        <section
          aria-label="기타 참고"
          className="mb-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
        >
          <h2 className="mb-2 text-lg font-black text-[var(--text)]">
            기타 참고
          </h2>
          <ul className="list-disc space-y-3 pl-5 text-sm leading-relaxed text-[var(--text)]">
            <li>
              <strong>스테인리스:</strong> 녹이 잘 슬지 않지만, 스틸과 닿거나
              스틸 가루가 날리면 녹이 생깁니다. (스테인리스 스틸은 크롬이
              함유된 강철 합금입니다)
            </li>
            <li>
              <strong>블루잉 품질:</strong> 재질, 작업 방식, 환경에 따라
              천차만별입니다. 균일한 피막을 만들 수 없어 산화 확률이 높습니다.
              임시 사용에만 추천하고, 나중에 제대로 된 방청 처리가 반드시
              필요합니다.
            </li>
            <li>
              <strong>플라스틱:</strong> 물성에 따라 각인이 먹을 수도,
              녹아버릴 수도 있습니다. HDPE 폴리머 같은 내열 자재는 각인이
              먹을 정도의 내구성이 있습니다.
            </li>
            <li>
              <strong>크롬 도금:</strong> 음각 작업 시 피막이 쉽게
              손상됩니다. 음각을 원한다면 각인 후 크롬 재도장이 가장 깔끔한
              결과물을 얻을 수 있습니다.
            </li>
            <li>
              챈 레이저 각인 공임은 ㄴㅇㅈ @TFOA도 진행 중이니, 비교 견적과
              공임게시판 후기 사진을 보고 입맛에 맞는 곳에 신청하세요.
            </li>
            <li>
              공임 안내 사항을 제대로 읽어보지 않고 의뢰한 건에 대해서는 책임
              지지 않습니다. (제발 읽어줘 제발)
            </li>
          </ul>
          <div className="mt-4">
            <ApplyButton />
          </div>
          <p className="mt-4 text-xs leading-relaxed text-[var(--dim)]">
            정리 전 원문이 궁금하면{" "}
            <a
              href={ARCA_ORIGINAL}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[var(--accent)] underline"
            >
              아카라이브 공임 안내 게시글
            </a>
            을 참고하세요.
          </p>
        </section>

        {/* HDRO · BUR'K · CRK 로고 (누끼 + 페이지 오렌지색) */}
        <div
          role="img"
          aria-label="HDRO Mechanical custom works, BUR'K Laser engraving works, CRK Cerakote coating works"
          className="mx-auto aspect-square w-full max-w-[7.2rem] bg-[var(--accent)] [mask-image:url(/guide/works-logos.png)] [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain] [-webkit-mask-image:url(/guide/works-logos.png)] [-webkit-mask-position:center] [-webkit-mask-repeat:no-repeat] [-webkit-mask-size:contain]"
        />

        <p className="text-center text-sm text-[var(--dim)]">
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
