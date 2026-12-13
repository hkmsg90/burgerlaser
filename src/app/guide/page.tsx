// 공임 안내사항 페이지.
// - 2026-12-13 전면 개정: 아카라이브 에어소프트 채널 여러 게시물에
//   흩어져 있던 주의사항을 이 한 페이지로 통합했다. 특히 플라스틱·
//   폴리머 각인의 결과 편차(같은 제품·같은 세팅이어도 결과가 다를 수
//   있음)와 클레임·재작업 기준을 명시했다.
// - "추가 안내(어덴덤)" 항목은 운영자가 /master 페이지에서 수정할 수
//   있고, 저장 즉시 이 페이지에 반영된다 (src/lib/guideAddendum.ts).
// - 주문·결제는 받지 않는다. 공임 신청은 카카오톡 오픈채팅으로 연결한다.
import Link from "next/link";
import { getCustomerSession, getMasterSession } from "@/lib/auth";
import { getGuideAddendum } from "@/lib/guideAddendum";
import { KAKAO_OPEN_CHAT_URL } from "@/lib/inquiry";
import GuideAddendumText from "@/components/GuideAddendumText";
import SiteHeader from "@/components/SiteHeader";

export const dynamic = "force-dynamic";

const ARCA_ORIGINAL = "https://arca.live/b/airsoft2077/185027675";
const GUIDE_REVISED = "2026-12-13";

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

function Section({
  id,
  label,
  title,
  children,
}: {
  id: string;
  label: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-label={label}
      className="mb-6 scroll-mt-20 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
    >
      <h2 className="mb-3 text-lg font-black text-[var(--text)]">{title}</h2>
      {children}
    </section>
  );
}

const TOC: { href: string; label: string }[] = [
  { href: "#must-read", label: "꼭 읽어주세요" },
  { href: "#plastic", label: "플라스틱 각인 주의사항" },
  { href: "#materials", label: "재질·마감별 주의사항" },
  { href: "#shipping", label: "배송·포장·분해" },
  { href: "#claims", label: "클레임·재작업 기준" },
  { href: "#rules", label: "공임 규칙 10가지" },
  { href: "#addendum", label: "추가 안내" },
];

export default async function GuidePage() {
  const [master, customer, addendum] = await Promise.all([
    getMasterSession(),
    getCustomerSession(),
    getGuideAddendum(),
  ]);
  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <SiteHeader active="guide" isMaster={!!master} customer={customer} />
      <main className="mx-auto max-w-3xl px-4 pb-10 pt-8">
        <h1 className="mb-1 text-xl font-black text-[var(--text)]">
          공임 안내사항
        </h1>
        <p className="mb-2 text-sm leading-relaxed text-[var(--dim)]">
          레이저 각인 공임 안내입니다. 신청 전에 아래 내용을 반드시
          읽어주세요. 공임을 신청하시면 이 안내의 모든 내용에 동의한 것으로
          봅니다. 안내를 읽지 않아 발생한 문제는 책임지지 않습니다.
        </p>
        <p className="mb-4 text-xs leading-relaxed text-[var(--dim)]">
          최종 개정: {GUIDE_REVISED}
          {addendum.updatedAt
            ? ` · 추가 안내 수정: ${new Date(addendum.updatedAt).toLocaleDateString("ko-KR")}`
            : ""}
        </p>

        <nav aria-label="공임 안내 목차" className="mb-6 flex flex-wrap gap-2">
          {TOC.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--text)]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {master && (
          <p className="mb-6 rounded-[var(--radius)] border border-dashed border-[var(--accent)] p-3 text-sm leading-relaxed text-[var(--text)]">
            운영자님, 주의사항 추가·수정은{" "}
            <Link
              href="/master"
              className="font-bold text-[var(--accent)] underline"
            >
              운영자 페이지의 추가 안내(어덴덤)
            </Link>
            에서 바로 할 수 있어요.
          </p>
        )}

        <Section id="apply" label="공임 신청" title="공임 신청">
          <p className="mb-3 text-sm leading-relaxed text-[var(--text)]">
            비용은 후불, 택배는 우체국 택배 배송비 기준을 따릅니다. 공임
            신청은 카카오톡 오픈채팅으로 받습니다. 신청하실 때 제품명, 재질
            (금속/플라스틱 등), 각인 위치와 시안·레퍼런스를 함께 보내주세요.
          </p>
          <ApplyButton />
        </Section>

        <Section id="must-read" label="꼭 읽어주세요" title="꼭 읽어주세요">
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-[var(--text)]">
            <li>
              <strong>
                플라스틱·폴리머 각인은 같은 제품, 같은 세팅으로 작업해도
                결과가 다를 수 있습니다.
              </strong>{" "}
              자세한 내용은 아래{" "}
              <a href="#plastic" className="font-bold text-[var(--accent)] underline">
                플라스틱 각인 주의사항
              </a>
              을 반드시 확인해 주세요. 이 내용을 납득하지 못하시면 플라스틱
              각인은 신청하지 말아주세요.
            </li>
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
            <li>
              고가의 제품, 고증에 엄격한 각인, 소수점 mm 단위까지 신경 쓰시는
              각인은 전문 업체에 의뢰해 주세요. 저는 취미로 하는 각인입니다.
            </li>
          </ul>
        </Section>

        <Section
          id="plastic"
          label="플라스틱 각인 주의사항"
          title="플라스틱·폴리머 각인 주의사항 (필독)"
        >
          <p className="mb-3 rounded-[var(--radius)] border border-[var(--accent)] p-3 text-sm font-bold leading-relaxed text-[var(--text)]">
            플라스틱은 금속과 달리 밀도가 균일하지 않고 녹는점이 낮아, 같은
            제품에 같은 세팅으로 각인해도 개체마다 결과가 다를 수 있습니다.
            플라스틱 각인은 이 편차를 감수하시는 경우에만 신청해 주세요.
          </p>
          <figure className="mb-4">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <img
                  src="/guide/plastic-apc-good.jpg"
                  alt="플라스틱 각인 성공 예시 — B&T APC 리시버에 선명하게 박힌 각인"
                  className="w-full rounded-[var(--radius)]"
                />
                <figcaption className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
                  성공 예시 — 선명하게 박힌 경우
                </figcaption>
              </div>
              <div>
                <img
                  src="/guide/plastic-apc-bad.jpg"
                  alt="플라스틱 각인 실패 예시 — 동일한 B&T APC 리시버 동일 위치 각인이 녹아 굵고 번지게 나온 경우"
                  className="w-full rounded-[var(--radius)]"
                />
                <figcaption className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
                  실패 예시 — 동일 총기, 동일 위치인데 녹아 굵고 번지게 나온
                  경우
                </figcaption>
              </div>
            </div>
            <figcaption className="mt-2 text-xs leading-relaxed text-[var(--dim)]">
              위 두 사진은 동일한 총기의 동일 위치에 같은 작업으로 각인한
              결과입니다. 하나는 성공, 하나는 실패로, 플라스틱은 같은
              작업에도 결과물이 다를 수밖에 없습니다.
            </figcaption>
          </figure>
          <ul className="list-disc space-y-3 pl-5 text-sm leading-relaxed text-[var(--text)]">
            <li>
              <strong>같은 제품이라도 결과가 다를 수 있습니다.</strong> 같은
              브랜드, 같은 모델, 같은 재질로 보이는 제품이라도 원자재 배치,
              성형 조건, 밀도, 녹는점의 차이로 각인 결과가 달라집니다. 고정
              부위만 다르게 가공된 동일 제품 두 개를 같은 세팅으로 작업해도
              한쪽은 선명하고 한쪽은 굵거나 번지게 나올 수 있습니다.
            </li>
            <li>
              <strong>차이가 날 수 있는 부분:</strong> 글자·선 두께(굵기),
              번짐 정도, 각인 깊이, 색이 들어가는 정도, 셀렉터 마킹(S/E/F
              등)처럼 여러 곳에 나뉜 각인의 균일도가 개체마다 다르게 나올 수
              있습니다. 작업마다 약간씩 다른 수준을 넘어 눈에 띄게 차이 나는
              경우도 있습니다.
            </li>
            <li>
              <strong>기존 성공 사례가 다음 결과를 보장하지 않습니다.</strong>{" "}
              이전에 같은 제품으로 만족스러운 결과가 나왔다고 해서, 다음
              개체도 같은 결과가 나온다는 보장은 없습니다. 포트폴리오 사진과
              똑같은 결과를 기대하고 신청하시면 안 됩니다.
            </li>
            <li>
              <strong>테스트 각인에 대해:</strong> 플라스틱 음각 테스트는
              모재가 녹지 않고 각인 형상이 살아 있을 정도의 밀도가 되는지
              확인하는 절차입니다. 테스트를 해도 글자 두께 차이, 번짐, 색
              들어감의 정도까지 미리 가늠할 수는 없습니다. 테스트는 해당
              개체·해당 부위에 한정되며, 다른 개체의 결과를 보장하지
              않습니다.
            </li>
            <li>
              테스트를 원하시면 신청하실 때 먼저 말씀해 주세요. 테스트 비용이
              별도로 드는 경우 사전에 고지합니다. 기존에 같은 제품을 작업한
              이력이 있어 테스트를 생략하고 진행하는 경우에도, 위 결과 편차에
              대한 기준은 동일하게 적용됩니다.
            </li>
            <li>
              <strong>플라스틱 각인은 클레임·재작업 대상이 아닙니다.</strong>{" "}
              위 편차로 인한 결과 불만으로 재각인, 새 제품에 다시 작업,
              환불 등을 요구하실 수 없습니다. 이미 각인된 플라스틱 제품에
              같은 위치로 다시 박는 덧방 공정도 불가능합니다.
            </li>
            <li>
              각인 후 페인트·도색을 하시면 각인 선이 굵어 보이거나 색이 번져
              보일 수 있습니다. 도색이 끝난 뒤 상태를 기준으로 한 재작업
              요구도 위 기준과 동일하게 처리합니다.
            </li>
            <li>
              물성에 따라 각인이 먹을 수도, 녹아버릴 수도 있습니다. HDPE
              폴리머 같은 내열 자재는 각인이 먹을 정도의 내구성이 있지만,
              자재 정보를 정확히 모르는 제품은 그만큼 결과 편차가 큽니다.
              제품 재질을 아시면 신청하실 때 함께 알려주세요.
            </li>
            <li>
              위 내용을 이해하지 못하시거나 납득이 가지 않으시면, 플라스틱
              각인은 신청하지 말아주세요. 전문 업체를 알아보시는 편이 서로
              좋습니다.
            </li>
          </ul>
        </Section>

        <Section
          id="materials"
          label="재질·마감별 주의사항"
          title="재질·마감별 주의사항"
        >
          <ul className="list-disc space-y-3 pl-5 text-sm leading-relaxed text-[var(--text)]">
            <li>
              <strong>금속 각인:</strong> 금속은 파이버 레이저로 폰트의 위치,
              두께 등을 정밀하게 컨트롤할 수 있습니다. 다만 너무 작은
              사이즈, 섬세한 텍스트나 이미지는 음각 각인이 불가합니다.
            </li>
            <li>
              <strong>파이버 레이저와 타각:</strong> 파이버 레이저는 모재를
              균일하게 파내는 방식이라, 핀/롤을 압착해 주변을 불룩하게 만드는
              타각(롤 각인)과 같은 효과를 낼 수 없습니다. 타각은 대량 생산
              방식이라 1:1 커스텀 제작은 어렵습니다.
            </li>
            <li>
              <strong>도장된 제품에 각인하면:</strong> 도장면이 절단되면서
              각인 부위부터 피막이 들뜨기 시작합니다. 특히 세라코트 같은
              고가의 리시버는 각인 후 전체 피막 박리와 전체 방청 작업을 해야
              좋은 품질을 기대할 수 있습니다.
            </li>
            <li>
              <strong>세라코트:</strong> 내구성이 강한 도료로 피막을 만드는
              도장입니다. 아노다이징보다 색상이 다양하고 금속성 무광 마감이
              특징입니다. 아노다이징은 알루미늄만 가능하지만, 세라코트는 어떤
              금속이든 가능하고 분해 없이 적용되는 작업도 있습니다.
            </li>
            <li>
              <strong>블루잉:</strong> 블루잉 용액으로 산화피막을 만들어
              방청 처리하는 방법입니다. 자잘한 기스를 없애는 데는 좋지만
              재질, 작업 방식, 환경에 따라 품질이 천차만별이고 균일한 피막을
              만들 수 없어 산화 확률이 높습니다. 임시 사용에만 추천하고,
              나중에 제대로 된 방청 처리가 반드시 필요합니다.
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
              <strong>마킹:</strong> 매우 얕은 음각이라 모재가 노출되고,
              시간이 지나면 처음엔 하얗던 마킹이 점점 누렇게 녹이 슬거나
              (스틸) 산화물이 생깁니다(알루미늄).
            </li>
            <li>
              <strong>덧방:</strong> 기존 각인 깊이가 부족하거나 세라코트
              마감 후에도 마킹 자국이 보이는 표면에 같은 위치에 다시 박는
              작업입니다. 난이도가 높고 실패 확률이 높습니다. 95%는 위치가
              맞지만, 5%의 위치 조정 실패 가능성이 30% 이상입니다. 덧방은
              사전에 제품 상태를 반드시 알려주세요. 기존 각인이 보인다고
              나중에 말씀하셔도 무시하고 박습니다.
            </li>
            <li>
              <strong>크롬 도금:</strong> 음각 작업 시 피막이 쉽게
              손상됩니다. 음각을 원한다면 각인 후 크롬 재도장이 가장 깔끔한
              결과물을 얻을 수 있습니다.
            </li>
            <li>
              <strong>스테인리스:</strong> 녹이 잘 슬지 않지만, 스틸과 닿거나
              스틸 가루가 날리면 녹이 생깁니다. (스테인리스 스틸은 크롬이
              함유된 강철 합금입니다)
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
        </Section>

        <Section id="shipping" label="배송·포장·분해" title="배송·포장·분해">
          <ul className="list-disc space-y-3 pl-5 text-sm leading-relaxed text-[var(--text)]">
            <li>비용은 후불, 택배는 우체국 택배 배송비 기준을 따릅니다.</li>
            <li>
              택배는 보내주신 포장 그대로 다시 포장해서 보냅니다. 포장 잘해서
              보내주세요. 배송 중 파손, 분실에 대한 클레임은 불가합니다.
            </li>
            <li>
              분해해서 보내주세요. 분해 안 하고 보내시면 건당 10만 원 분해비가
              청구됩니다. 제가 분해하면 기스가 날 수 있고 책임지지 않습니다.
            </li>
            <li>
              주소는 정확히 적어 보내주세요. 주소 오기로 인한 배송 지연·반송은
              책임지지 않습니다.
            </li>
          </ul>
        </Section>

        <Section
          id="claims"
          label="클레임·재작업 기준"
          title="클레임·재작업 기준"
        >
          <ul className="list-disc space-y-3 pl-5 text-sm leading-relaxed text-[var(--text)]">
            <li>
              각인 내용·위치를 의뢰 내용과 다르게 잘못 박은 경우는 제가
              책임집니다.
            </li>
            <li>
              다만 재질 특성으로 인한 결과 편차(특히 플라스틱·폴리머), 안내에
              미리 고지한 주의사항에 해당하는 결과는 클레임·재작업 대상이
              아닙니다.
            </li>
            <li>
              정확한 시안, 레퍼런스 없이 요청되어 작업된 각인, 안내문을 읽지
              않고 의뢰한 건에 대해서는 책임지지 않습니다.
            </li>
            <li>
              전문 업체가 아닌 취미 공임인 점, 주의사항을 미리 고지한 점을
              헤아려 양해 부탁드립니다.
            </li>
          </ul>
        </Section>

        <Section id="rules" label="공임 규칙" title="Deep dark 각인 Fantasy">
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
        </Section>

        {(addendum.text || master) && (
          <Section id="addendum" label="추가 안내" title="추가 안내 (어덴덤)">
            {addendum.text ? (
              <GuideAddendumText text={addendum.text} />
            ) : (
              <p className="text-sm leading-relaxed text-[var(--dim)]">
                아직 추가 안내가 없어요.{" "}
                <Link
                  href="/master"
                  className="font-bold text-[var(--accent)] underline"
                >
                  운영자 페이지
                </Link>
                에서 작성하면 여기에 표시돼요. (이 안내는 운영자에게만
                보여요)
              </p>
            )}
          </Section>
        )}

        <Section id="etc" label="기타 참고" title="기타 참고">
          <ul className="list-disc space-y-3 pl-5 text-sm leading-relaxed text-[var(--text)]">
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
        </Section>

        {/* HDRO · BUR'K · CRK 자매 사이트 로고 (누끼 + 페이지 오렌지색). 추후 각 로고에 링크 연결 예정 */}
        <div
          role="img"
          aria-label="HDRO Mechanical custom works, BUR'K Laser engraving works, CRK Cerakote coating works"
          className="mx-auto aspect-square w-full max-w-[7.2rem] bg-[var(--accent)] [mask-image:url(/guide/works-logos.png)] [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain] [-webkit-mask-image:url(/guide/works-logos.png)] [-webkit-mask-position:center] [-webkit-mask-repeat:no-repeat] [-webkit-mask-size:contain]"
        />
      </main>
    </div>
  );
}
