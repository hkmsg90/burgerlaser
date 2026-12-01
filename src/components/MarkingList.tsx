// 각인 문구 목록 표시 (카드·상세 공통)
import type { Marking } from "@/lib/types";

export default function MarkingList({ markings }: { markings: Marking[] }) {
  if (markings.length === 0) {
    return <p className="text-sm text-[var(--dim)]">등록된 각인 문구가 없어요.</p>;
  }
  return (
    <ul className="space-y-1.5">
      {markings.map((m, i) => (
        <li key={i} className="text-sm">
          <span className="font-semibold text-[var(--dim)]">{m.position}</span>{" "}
          <span className="font-mono text-[var(--text)]">{m.text || "—"}</span>
          {(m.font || m.sizeMm != null || m.direction) && (
            <span className="block text-xs text-[var(--dim)]">
              {[m.font, m.sizeMm != null ? `${m.sizeMm}mm` : "", m.direction]
                .filter(Boolean)
                .join(" · ")}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
