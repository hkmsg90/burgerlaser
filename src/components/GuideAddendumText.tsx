// 추가 안내(어덴덤) 본문 렌더러.
// - "- "로 시작하는 줄은 목록 항목으로, 그 외 줄은 문단으로 표시한다.
// - 공임 안내 페이지와 운영자 편집 미리보기에서 같이 쓴다.
export default function GuideAddendumText({ text }: { text: string }) {
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) return null;

  const blocks: React.ReactNode[] = [];
  let bullets: string[] = [];
  const flushBullets = () => {
    if (bullets.length === 0) return;
    const items = bullets;
    blocks.push(
      <ul
        key={`ul-${blocks.length}`}
        className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-[var(--text)]"
      >
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>,
    );
    bullets = [];
  };

  for (const line of lines) {
    if (line.startsWith("- ")) {
      bullets.push(line.slice(2));
    } else {
      flushBullets();
      blocks.push(
        <p
          key={`p-${blocks.length}`}
          className="text-sm leading-relaxed text-[var(--text)]"
        >
          {line}
        </p>,
      );
    }
  }
  flushBullets();

  return <div className="space-y-3">{blocks}</div>;
}
