"use client";

// 운영자 페이지의 공임 안내 추가 안내(어덴덤) 편집기.
// - 저장하면 공임 안내 페이지(/guide)의 "추가 안내" 항목에 바로 반영된다.
// - "- "로 시작하는 줄은 목록으로 표시된다.
import { useState } from "react";
import GuideAddendumText from "./GuideAddendumText";

export default function GuideAddendumEditor({
  initialText,
  initialUpdatedAt,
}: {
  initialText: string;
  initialUpdatedAt: string | null;
}) {
  const [text, setText] = useState(initialText);
  const [updatedAt, setUpdatedAt] = useState(initialUpdatedAt);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const save = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/guide-addendum", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = (await res.json().catch(() => null)) as {
        addendum?: { text: string; updatedAt: string | null };
        error?: string;
      } | null;
      if (!res.ok || !data?.addendum) {
        throw new Error(data?.error ?? "저장에 실패했어요.");
      }
      setText(data.addendum.text);
      setUpdatedAt(data.addendum.updatedAt);
      setMessage(
        data.addendum.text
          ? "저장했어요. 공임 안내 페이지에 바로 반영됐어요."
          : "추가 안내를 비웠어요. 공임 안내 페이지에서 항목이 사라져요.",
      );
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "저장에 실패했어요.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <label
        htmlFor="guide-addendum"
        className="mb-1 block text-sm font-bold text-[var(--text)]"
      >
        추가 안내 (어덴덤) 내용
      </label>
      <p className="mb-2 text-xs leading-relaxed text-[var(--dim)]">
        공임 안내 페이지 맨 아래쪽 &ldquo;추가 안내&rdquo; 항목에 그대로
        표시돼요. 한 줄에 하나씩 쓰고, &ldquo;- &rdquo;로 시작하면 목록으로
        나와요. 비워서 저장하면 항목이 사라져요.
        {updatedAt
          ? ` 마지막 수정: ${new Date(updatedAt).toLocaleString("ko-KR")}`
          : ""}
      </p>
      <textarea
        id="guide-addendum"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={10}
        maxLength={10000}
        placeholder={"예)\n- 플라스틱 각인은 같은 제품이라도 결과가 다를 수 있습니다.\n- 자세한 내용은 위 주의사항을 확인해 주세요."}
        className="w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-3 text-sm leading-relaxed text-[var(--text)]"
      />
      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          onClick={() => void save()}
          disabled={saving}
          className="inline-flex min-h-11 items-center rounded-[var(--radius)] bg-[var(--accent)] px-5 py-2 text-sm font-bold text-[var(--accent-ink)] disabled:opacity-60"
        >
          {saving ? "저장 중…" : "추가 안내 저장"}
        </button>
        {message && (
          <p role="status" className="text-sm text-[var(--dim)]">
            {message}
          </p>
        )}
      </div>
      {text.trim() && (
        <div className="mt-4 rounded-[var(--radius)] border border-dashed border-[var(--border)] p-3">
          <p className="mb-2 text-xs font-bold text-[var(--dim)]">미리보기</p>
          <GuideAddendumText text={text} />
        </div>
      )}
    </div>
  );
}
