// 공임 안내사항 페이지 (정적 안내문).
// - 운영자가 공임 접수 시 고객에게 보내는 기본 안내문과, 아카라이브
//   공임 안내 게시글(https://arca.live/b/airsoft2077/185027675)의
//   내용을 그대로 옮겼다. 아카라이브 접속이 안 돼 운영자가 직접
//   붙여넣어 준 원문을 기준으로 했다.
// - 주문·결제는 받지 않는다. 공임 신청은 카카오톡 오픈채팅으로 연결한다.
import Link from "next/link";

const KAKAO_OPEN_CHAT = "https://open.kakao.com/o/sZd3AqXc";

export default function GuidePage() {
  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <main className="mx-auto max-w-3xl px-4 pb-10 pt-8">
        <h1 className="mb-1 text-xl font-black text-[var(--text)]">
          공임 안내사항
        </h1>
        <p className="mb-6 text-sm leading-relaxed text-[var(--dim)]">
          레이저 각인 공임 안내입니다. 아래 내용을 반드시 읽고 숙지한 뒤에
          신청해 주세요. 안내를 읽지 않아 발생한 문제는 책임지지 않습니다.
        </p>

        <section
          aria-label="기본 안내"
          className="mb-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
        >
          <h2 className="mb-2 text-lg font-black text-[var(--text)]">
            기본 안내
          </h2>
          <p className="mb-3 text-sm leading-relaxed text-[var(--text)]">
            비용은 후불, 택배는 우체국 택배 배송비 기준을 따릅니다.
          </p>
          <p className="mb-3 text-sm leading-relaxed text-[var(--text)]">
            공임 방법 안내 및 주의사항을 반드시 읽어주시고 숙지 하시기
            바랍니다, 아래 사항 및 링크의 내용을 숙지하지 않아 발생한 문제는
            책임지지 않습니다.
          </p>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-[var(--text)]">
            <li>
              본인 제품에 손톱만큼의 기스도 허용 안되는 분은 공임 불가합니다
              (작업 특성상 미세한 기스가 발생할 수 있습니다)
            </li>
            <li>
              각인 하자 외 배송중 파손, 분실등에 대한 클레임은 불가합니다
              (물건은 포장되어 온 상태 그대로 포장되어 돌아갑니다)
            </li>
            <li>
              정확한 시안, 레퍼런스 없이 요청되어 작업된 각인에 대한 클레임은
              불가합니다.
            </li>
          </ul>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text)]">
            안내 드린 모든 주의 사항 및 공임 안내 링크의 내용을 인지한 것으로
            알고 작업 진행 합니다, 공지 및 안내를 읽지 않아 발생한 문제는
            책임지지 않습니다.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text)]">
            완성된 제품은 아카라이브 개인공임란에 개시됩니다, 민감한 정보가
            담겨있는 분은 사전 안내 바랍니다.
          </p>
          <a
            href={KAKAO_OPEN_CHAT}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex min-h-12 items-center rounded-[var(--radius)] bg-[var(--accent)] px-5 py-3 text-base font-bold text-[var(--accent-ink)]"
          >
            공임 신청하기 (카카오톡 오픈채팅)
          </a>
        </section>

        <section
          aria-label="Deep dark 각인 Fantasy"
          className="mb-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
        >
          <h2 className="mb-1 text-lg font-black text-[var(--text)]">
            Deep dark 각인 Fantasy
          </h2>
          <p className="mb-3 text-sm leading-relaxed text-[var(--dim)]">
            이하 레이저 각인 공임 작업 안내를 리뉴얼 합니다. 원문:{" "}
            <a
              href="https://arca.live/b/airsoft2077/185027675"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[var(--accent)] underline"
            >
              아카라이브 공임 안내 게시글
            </a>
          </p>
          <ol className="list-decimal space-y-3 pl-5 text-sm leading-relaxed text-[var(--text)]">
            <li>
              와타시는 각인좆밥입니다. 제발 고가의 제품 &amp; 디테일한 각인은
              전문 업체에 의뢰해 주세요.
            </li>
            <li>
              본업으로 하는 각인 공임이 아니라 취미로 합니다. 신속한 대응,
              친절한 대응은 기대 하시면 아니됩니다.
            </li>
            <li>
              그까이꺼 각인 뭐 대충 박지뭐~ 유치한 장난감 따위 내손안에 빨리
              안와도 그만이여 하시는 분은 대 환영
            </li>
            <li>
              기스나면 좆되는분, 고증에 미치신분, 각인 형상 &amp; 사이징
              소숫점자리 단위 mm도 신경쓰이시는분은 제발 적절한 수준의 각인을
              받을 수 있는 전문업체로 ㄱㄱ (ㅁㄷㄹㅁㅅ or ㅂㄹㅅㅌ 추천)
            </li>
            <li>
              수십 수백만원 총은 잘도 사면서, 남의 귀한시간 인건비 좆으로
              보시는분은 그냥 각인기 보닌이 직접사서 보닌 MH로 작업하시는걸
              추천
            </li>
            <li>
              택배는 포장 해오신 그대로 포장해서 나갑니다, 제발 포장 좀 잘해
              보내이소
            </li>
            <li>
              각인할 제품 분해 안해주시면 분해비용으로 건당 10만원 청구 함
              ㅇㅇ, 분해 비용 안내려면 분해해 보내주시면 앙망 (내가분해하면
              기스 좆됨, 책임 안짐)
            </li>
            <li>
              요청사항을 지좆대로 써놓고, 작업 전에 초안 보고하라는 하는 사람이
              많은데 &gt; 그냥 전문업체 추천 드림 (특히 챈 문화권이 아닌 것으로
              추정 되는 사람들)
            </li>
            <li>
              안내문 다 안읽으면 공임 신청 못함 (시험봐서 80점 이상 맞아야
              작업 착수됨 ㅇㅇ)
            </li>
            <li>
              덧방 &gt;&gt; 기존 각인이 눈에 보이거나, 혹은 기존의 얕은
              각인을 더 깊게 만들고 싶으신 분 = 사전에 보는 제품의 상태를
              반드시 고지하고 사전 협의 바람. 물건 받았는데 기존 각인이
              보인다라던가 하면 무시하고 걍 박을거임 ㅇㅇ
            </li>
          </ol>
        </section>

        <section
          aria-label="덧방과 마감"
          className="mb-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
        >
          <h2 className="mb-2 text-lg font-black text-[var(--text)]">
            덧방과 마감
          </h2>
          <h3 className="mb-1 text-base font-bold text-[var(--text)]">
            세라코트
          </h3>
          <p className="mb-4 text-sm leading-relaxed text-[var(--text)]">
            대표적인 도장 방법 중의 하나로 내구성이 강한 세라코트라는 도료
            제품으로 도장하여 피막을 형성, 아노다이징 대비 다양한 색상을 구현할
            수 있으며 특유의 금속성 무광 마감이 훌륭하여 커스텀 제품의 마감
            처리에 많이 애용 됨. 아노다이징은 알루미늄만 적용 가능한 단점이
            있지만, 세라코트는 외부 도장 방식임에 따라 어떤 금속이든, 특정
            작업은 제품의 분해 없이도 적용이 가능한 장점이 있음. (세라코트
            마감된 리시버 및 기타 부속품)
          </p>
          <h3 className="mb-1 text-base font-bold text-[var(--text)]">
            블루잉
          </h3>
          <p className="text-sm leading-relaxed text-[var(--text)]">
            에어소프트에서는 간단하게 블루잉 용액을 통해 스틸, 아연 잡철 및
            알루미늄 등에 산화피막을 형성하여 방청 처리하는 방법으로 주로
            활용되며, 개인이 직접 구하기 쉬운 블루잉 용액을 통해 작업이
            가능함. 보통 자잘한 기스를 없애기 위한 용도로는 최고의 방법이나
            가내 수공업이 이루어 져야 하는 만큼 품질이 균일하지 못하고 피막이
            제대로 생성되지 않아 제대로 된 방청 효과를 기대하기는 힘듬. (각인
            후 블루잉 마감된 리시버 및 기타 부속품)
          </p>
        </section>

        <section
          aria-label="챈 공임의 특성"
          className="mb-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
        >
          <h2 className="mb-2 text-lg font-black text-[var(--text)]">
            챈 공임의 특성
          </h2>
          <p className="mb-3 text-sm leading-relaxed text-[var(--text)]">
            많은 챈럼들이 시중에 없는 자기만의 창작물 또는 완제품 대비 저렴한
            가격으로 제품을 얻기 위해 챈 공임을 두드릴텐데, 기본적으로 챈
            공임은 전문업체처럼 턴키 공사가 아닌 특정 종목 별로 공임을 받아야
            하기 때문에 (집 인테리어를 한개 시공사에 돈주고 전부 처리하는게
            아니라 도배/벽지/마루/주방/화장실 등등 업체를 전부 따로 하는거라
            보면 이해가 빠르지) 모든 과정을 사전에 스터디하여 각각의 과정에
            문제가 없도록 해야 함.
          </p>
          <p className="text-sm leading-relaxed text-[var(--text)]">
            보닌은 깊고 어두운 각인만을 제공하기 때문에 사전에 용접 평탄화나
            가공이 필요한 부분이 있다면 타공임을 통해 처리 해야 하며, 후처리에
            대한 방법도 반드시 사전에 계획을 하고 나에게 정보를 제공해야 그에
            따른 적절한 방법을 제시하고 작업이 이루어져 서로 불편한 일 없이
            공임을 완료할 수 있음.
          </p>
        </section>

        <section
          aria-label="기타 정보"
          className="mb-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
        >
          <h2 className="mb-2 text-lg font-black text-[var(--text)]">
            기타 정보
          </h2>
          <ul className="list-disc space-y-3 pl-5 text-sm leading-relaxed text-[var(--text)]">
            <li>
              스뎅은 녹이 슬지 않는다, 다만 산화 반응이 쉽게 일어날 수 있는
              제품(스틸)과 닿거나 스틸 가루가 날리게 되면 녹이 발생하게 된다
              (스테인리스 스틸은 크롬이 함유된 강철 합금이다 : Stainless
              Steel)
            </li>
            <li>
              도장 마감된 제품에 각인을 하게 되면 도장면이 절단됨에 따라 각인
              부분을 시작으로 피막이 들뜨게(벗겨짐) 된다, 특히 세라코트 같은
              고가의 리시버에 각인 작업을 하면 반드시 전체 피막 박리 후
              아노다이징이든 세라코트든 전체 방청 작업을 해야 좋은 품질을
              기대할 수 있다
            </li>
            <li>
              파이버 레이저를 통한 각인 작업으로는 타각 각인과 같은 효과를
              기대할 수 없다, 레이저 각인으로 타각을 재현한다고 하는건 그저
              폰트나 압착 방향에 따라 굵기 차이점 등을 XY (2D) 방향으로 재현할
              뿐이다. 기본적으로 레이저 각인은 설정된 이미지 혹은 폰트 등 각인
              작업물 범위의 모재를 균일하게 파내려 간다. 타각/롤 각인은 특정
              텍스트 또는 마크로 제작된 핀/롤을 모재에 압착해 만드는 각인으로
              압착 함에 따라 각인 주변이 밀려 불룩하게 튀어나오게 된다, XYZ
              (3D) 방향 변형이 특징, 대량 생산에 적용되는 방식으로 1:1 커스텀
              제작은 어렵다
            </li>
            <li>
              너무 작은 사이즈, 섬세한 텍스트 또는 이미지는 음각 각인이 불가
              하다
            </li>
            <li>
              블루잉은 제품 재질의 특성에 따라, 작업 방식/환경에 따라 품질이
              천차만별이다, 균일한 피막을 형성할 수 없기 때문에 높은 확율로
              산화가 발생한다, 임시적인 사용에만 추천하며 향후 제대로 된 방청
              처리가 반드시 필요하다
            </li>
            <li>
              마킹 작업은 매우 얕은 음각과 같다고 생각하면 된다, 이는 모재가
              노출됨에 따라 산화가 발생하며 시간이 흐름에 따라 처음엔 하얗던
              마킹은 점점 누렇게 녹이 슬거나(스틸) 산화물이 발생한다
              (알루미늄)
            </li>
            <li>
              플라스틱 제품은, 제품의 물성에 따라 각인이 먹을 수도,
              녹아버릴수도 있음 (HDPE 폴리머등 내열 자재는 각인이 먹을 정도의
              내구성을 지님) 이점 고려하여 각인 신청 바람
            </li>
            <li>
              크롬 도금 제품은 음각 작업 시 피막이 쉽게 손상됨 (각인 주변 부)
              음각 작업을 원한다면 각인 작업 후 크롬 재도장이 가장 깔끔한
              결과물을 얻을 수 있는 점 고려하여 공임 신청 바람
            </li>
            <li>
              덧방은 기존 제품의 각인 깊이가 부족할 때, 혹은 세라코트 마감
              후에도 얕게 마킹 자국이 보이는 표면에 동일한 위치에 각인을 박는
              작업으로, 난이도가 높고 실패 확율이 높음, 95% 위치는 맞출 수
              있으나 5%의 위치 조정 실패 가능성이 30% 이상임으로 감안하고
              신청 바람
            </li>
            <li>
              챈 레이저 각인 공임은 ㄴㅇㅈ @TFOA 도 공임을 진행 중이니 비교
              견적 및 공임게시판 공임 후기 사진을 보고 입맛에 맞는 곳에 신청
              바람
            </li>
            <li>
              공임 안내 사항을 제대로 읽어보지 않고 의뢰한 건에 대해서는 책임
              지지 않음 (제발 읽어줘 제발)
            </li>
          </ul>
          <a
            href={KAKAO_OPEN_CHAT}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex min-h-12 items-center rounded-[var(--radius)] bg-[var(--accent)] px-5 py-3 text-base font-bold text-[var(--accent-ink)]"
          >
            공임 신청하기 (카카오톡 오픈채팅)
          </a>
        </section>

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
