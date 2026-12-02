// 품목 등록·수정 폼 (운영자만).
// - 작업 사진 수동 업로드 → AI가 각인 문구를 자동 추천해 폼을 채운다
//   (키는 서버에 설정돼 있을 때만 동작, 없으면 직접 입력).
// - 사진에서 읽을 수 없는 문구는 지어내지 않는다. 추천이 비어 있으면
//   "확인 불가"로 표시하고 직접 입력하게 한다.
// - 저장하면 포트폴리오 최상단에 바로 올라간다. 가격은 받지 않는다.
"use client";

import { useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import type {
  ImagePayload,
  Marking,
  Platform,
  Product,
} from "@/lib/types";
import { MAX_PHOTOS_PER_PRODUCT, PLATFORMS } from "@/lib/types";

const POSITIONS = [
  "리시버 좌측",
  "리시버 우측",
  "상부 리시버",
  "볼트 캐리어",
  "총열",
  "가스블럭",
  "슬라이드",
  "셀렉터",
  "기타",
];

type SuggestResponse = {
  itemName: string;
  category: string;
  summary: string;
  markings: {
    position: string;
    text: string;
    font: string;
    sizeMm: number | null;
    direction: string;
  }[];
  unreadable: boolean;
};

// 사진은 JPEG(최대 1600px)로 정규화한다. AI 추천(JPG/PNG만 읽음)이
// 어떤 사진에서도 동작하게 하기 위해서다. 브라우저가 사진을 못 읽으면
// 원본 파일을 그대로 보낸다.
async function fileToImagePayload(file: File): Promise<ImagePayload> {
  try {
    const bitmap = await createImageBitmap(file);
    const maxDim = 1600;
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas");
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    return { dataBase64: dataUrl.split(",")[1] ?? "", mimeType: "image/jpeg" };
  } catch {
    const buf = await file.arrayBuffer();
    let binary = "";
    const bytes = new Uint8Array(buf);
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
    }
    return { dataBase64: btoa(binary), mimeType: file.type || "image/jpeg" };
  }
}

async function apiJson(input: string, init: RequestInit) {
  const res = await fetch(input, init);
  const data: unknown = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      (data as { error?: string } | null)?.error ??
      "요청에 실패했어요. 다시 시도해 주세요.";
    throw new Error(message);
  }
  return data as Record<string, unknown>;
}

export default function ProductForm({
  product,
  onDone,
}: {
  product: Product | null;
  onDone: () => void;
}) {
  const router = useRouter();
  const [name, setName] = useState(product?.name ?? "");
  const [category, setCategory] = useState(product?.category ?? "");
  const [platform, setPlatform] = useState<Platform>(
    product?.platform ?? "AR",
  );
  const [description, setDescription] = useState(product?.description ?? "");
  const [notes, setNotes] = useState(product?.notes ?? "");
  const [status, setStatus] = useState<"판매중" | "숨김">(
    product?.status ?? "판매중",
  );
  const [markings, setMarkings] = useState<Marking[]>(
    product?.markings ?? [],
  );
  // 유지할 기존 사진 (Storage 경로 + 보여줄 URL, 순서대로).
  const [keptPhotos, setKeptPhotos] = useState<
    { path: string; url: string }[]
  >(() =>
    (product?.photoPaths ?? []).map((path, i) => ({
      path,
      url: product?.photoUrls[i] ?? "",
    })),
  );
  // 이번에 새로 추가한 사진 (보낼 payload + 미리보기 URL).
  const [newPhotos, setNewPhotos] = useState<
    { payload: ImagePayload; preview: string }[]
  >([]);
  const totalPhotos = keptPhotos.length + newPhotos.length;
  const canAddMore = totalPhotos < MAX_PHOTOS_PER_PRODUCT;
  // AI 추천은 새로 올린 첫 번째 사진을 기준으로 한다.
  const firstNewPhoto = newPhotos[0]?.payload ?? null;
  const [aiSummary, setAiSummary] = useState("");
  const [aiUnreadable, setAiUnreadable] = useState(false);
  const [suggesting, setSuggesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const requestSuggest = async (image: ImagePayload, itemHint: string) => {
    setSuggesting(true);
    setAiUnreadable(false);
    try {
      const data = (await apiJson("/api/suggest-markings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image, itemHint }),
      })) as unknown as SuggestResponse;
      if (!name.trim() && data.itemName) setName(data.itemName);
      if (!category.trim() && data.category) setCategory(data.category);
      const suggested: Marking[] = data.markings.map((m) => ({
        position: m.position || "기타",
        text: m.text,
        font: m.font,
        sizeMm: m.sizeMm,
        direction: m.direction,
        aiSuggested: true,
      }));
      if (data.unreadable) {
        setAiUnreadable(true);
        setAiSummary(
          data.summary || "사진에서 각인 문구를 확인할 수 없어요.",
        );
      } else {
        setMarkings((prev) => {
          const untouched =
            prev.length === 0 || prev.every((m) => m.aiSuggested);
          return untouched ? suggested : [...prev, ...suggested];
        });
        setAiSummary(data.summary);
      }
      setFormError("");
    } catch (error) {
      // AI 추천이 안 돼도 폼은 그대로 쓸 수 있다. 문구는 직접 입력한다.
      setFormError(
        `AI 추천을 받지 못했어요: ${error instanceof Error ? error.message : String(error)} 문구는 직접 입력할 수 있어요.`,
      );
    } finally {
      setSuggesting(false);
    }
  };

  const handlePhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = [...(e.target.files ?? [])];
    e.target.value = "";
    if (files.length === 0) return;
    const slots = MAX_PHOTOS_PER_PRODUCT - totalPhotos;
    const chosen = files.slice(0, Math.max(0, slots));
    if (chosen.length === 0) return;
    const payloads = await Promise.all(chosen.map(fileToImagePayload));
    const withPreviews = chosen.map((file, i) => ({
      payload: payloads[i]!,
      preview: URL.createObjectURL(file),
    }));
    setNewPhotos((prev) => [...prev, ...withPreviews]);
    // AI 추천은 첫 사진을 기준으로 한 번만 자동 실행된다.
    if (totalPhotos === 0 && withPreviews[0]) {
      void requestSuggest(withPreviews[0].payload, name.trim());
    }
  };

  const removeKeptPhoto = (path: string) => {
    setKeptPhotos((prev) => prev.filter((p) => p.path !== path));
  };

  const removeNewPhoto = (index: number) => {
    setNewPhotos((prev) => {
      const target = prev[index];
      if (target) URL.revokeObjectURL(target.preview);
      return prev.filter((_, i) => i !== index);
    });
  };

  const updateMarking = (index: number, patch: Partial<Marking>) => {
    setMarkings((prev) =>
      prev.map((m, i) => (i === index ? { ...m, ...patch } : m)),
    );
  };

  const addMarking = () => {
    setMarkings((prev) => [
      ...prev,
      {
        position: "기타",
        text: "",
        font: "",
        sizeMm: null,
        direction: "",
        aiSuggested: false,
      },
    ]);
  };

  const removeMarking = (index: number) => {
    setMarkings((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!name.trim()) {
      setFormError("품목명을 입력해 주세요.");
      return;
    }
    setFormError("");
    setSaving(true);
    try {
      if (product) {
        await apiJson(`/api/products/${product.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            category: category.trim(),
            platform,
            price: null,
            description: description.trim(),
            keepPhotoPaths: keptPhotos.map((p) => p.path),
            newPhotos: newPhotos.map((p) => p.payload),
            markings,
            notes: notes.trim(),
            status,
          }),
        });
      } else {
        await apiJson("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            category: category.trim(),
            platform,
            price: null,
            description: description.trim(),
            photos: newPhotos.map((p) => p.payload),
            markings,
            notes: notes.trim(),
          }),
        });
      }
      router.push("/");
      router.refresh();
      onDone();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "저장에 실패했어요.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!product) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setSaving(true);
    try {
      await apiJson(`/api/products/${product.id}`, { method: "DELETE" });
      router.push("/");
      router.refresh();
      onDone();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "삭제에 실패했어요.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void handleSave();
      }}
      className="space-y-5"
    >
      <div>
        <p className="mb-1 text-sm font-bold text-[var(--text)]">
          작업 사진 ({totalPhotos}/{MAX_PHOTOS_PER_PRODUCT}장)
        </p>
        {totalPhotos === 0 ? (
          <div className="mb-2 flex aspect-[4/3] w-full items-center justify-center rounded-[var(--radius)] border border-dashed border-[var(--border)] text-sm text-[var(--dim)]">
            아직 등록된 사진이 없어요
          </div>
        ) : (
          <div className="mb-2 grid grid-cols-3 gap-2">
            {keptPhotos.map((p, i) => (
              <div key={p.path} className="relative">
                <img
                  src={p.url}
                  alt={`작업 사진 ${i + 1}`}
                  className="aspect-square w-full rounded-[var(--radius)] border border-[var(--border)] object-cover"
                />
                {i === 0 && (
                  <span className="absolute bottom-1 left-1 rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-bold text-white">
                    대표
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => removeKeptPhoto(p.path)}
                  aria-label={`사진 ${i + 1} 지우기`}
                  className="absolute right-1 top-1 flex min-h-8 min-w-8 items-center justify-center rounded-full bg-black/60 text-sm text-white"
                >
                  ✕
                </button>
              </div>
            ))}
            {newPhotos.map((p, i) => (
              <div key={p.preview} className="relative">
                <img
                  src={p.preview}
                  alt={`새 작업 사진 ${keptPhotos.length + i + 1}`}
                  className="aspect-square w-full rounded-[var(--radius)] border border-[var(--border)] object-cover"
                />
                {keptPhotos.length + i === 0 && (
                  <span className="absolute bottom-1 left-1 rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-bold text-white">
                    대표
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => removeNewPhoto(i)}
                  aria-label={`새 사진 ${keptPhotos.length + i + 1} 지우기`}
                  className="absolute right-1 top-1 flex min-h-8 min-w-8 items-center justify-center rounded-full bg-black/60 text-sm text-white"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          {canAddMore ? (
            <>
              <label
                htmlFor="pf-photo"
                className="inline-flex min-h-11 cursor-pointer items-center rounded-[var(--radius)] bg-[var(--accent)] px-4 py-2 text-sm font-bold text-[var(--accent-ink)]"
              >
                사진 추가
              </label>
              <input
                id="pf-photo"
                type="file"
                accept="image/*"
                multiple
                aria-label="작업 사진 파일 여러 장 선택"
                className="sr-only"
                onChange={handlePhoto}
              />
            </>
          ) : (
            <p className="text-sm text-[var(--dim)]">
              최대 {MAX_PHOTOS_PER_PRODUCT}장까지 올릴 수 있어요. 사진을
              지우고 다시 추가할 수 있어요.
            </p>
          )}
          {firstNewPhoto && (
            <button
              type="button"
              disabled={suggesting}
              onClick={() => void requestSuggest(firstNewPhoto, name.trim())}
              className="min-h-11 rounded-[var(--radius)] border border-[var(--border)] px-4 py-2 text-sm font-semibold text-[var(--text)] disabled:opacity-50"
            >
              {suggesting ? "AI 분석 중…" : "AI 문구 추천 다시 받기"}
            </button>
          )}
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[var(--dim)]">
          사진은 순서대로 보여지고, 첫 번째 사진이 목록의 대표 사진이 돼요.
          상세 화면에서는 사진 사이에 한 줄씩 간격을 두고 보여줘요.
        </p>
        {aiSummary && (
          <p className="mt-2 text-xs leading-relaxed text-[var(--dim)]">
            AI: {aiSummary}
          </p>
        )}
        {aiUnreadable && (
          <p
            role="alert"
            className="mt-2 text-sm font-semibold text-[var(--accent)]"
          >
            사진에서 각인 문구를 확인할 수 없어요 — 확인 불가. 아래 문구는
            직접 입력해 주세요.
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="pf-name"
          className="mb-1 block text-sm font-bold text-[var(--text)]"
        >
          품목명
        </label>
        <input
          id="pf-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="예: M4A1 리시버 각인 세트"
          className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)]"
        />
      </div>

      <div>
        <label
          htmlFor="pf-category"
          className="mb-1 block text-sm font-bold text-[var(--text)]"
        >
          분류
        </label>
        <input
          id="pf-category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="예: 리시버, 슬라이드, 가스블럭"
          className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)]"
        />
      </div>

      <div>
        <label
          htmlFor="pf-platform"
          className="mb-1 block text-sm font-bold text-[var(--text)]"
        >
          계열 (하위 메뉴)
        </label>
        <select
          id="pf-platform"
          value={platform}
          onChange={(e) => setPlatform(e.target.value as Platform)}
          className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)]"
        >
          {PLATFORMS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <p className="mt-1 text-xs text-[var(--dim)]">
          포트폴리오 하위 메뉴에서 이 계열로 보여져요.
        </p>
      </div>

      <div>
        <label
          htmlFor="pf-description"
          className="mb-1 block text-sm font-bold text-[var(--text)]"
        >
          설명
        </label>
        <textarea
          id="pf-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          placeholder="작업에 대한 간단한 설명 (손님에게 보입니다)"
          className="w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)]"
        />
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between">
          <span className="text-sm font-bold text-[var(--text)]">
            각인 문구
          </span>
          <button
            type="button"
            onClick={addMarking}
            className="min-h-9 rounded-[var(--radius)] border border-[var(--border)] px-3 py-1 text-sm font-semibold text-[var(--text)]"
          >
            + 문구 추가
          </button>
        </div>
        {markings.length === 0 && (
          <p className="text-sm text-[var(--dim)]">
            아직 문구가 없어요. 사진을 올리면 AI가 추천하고, 직접 추가할 수도
            있어요.
          </p>
        )}
        <div className="space-y-3">
          {markings.map((m, i) => (
            <div
              key={i}
              className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <select
                  aria-label="각인 위치"
                  value={m.position}
                  onChange={(e) =>
                    updateMarking(i, { position: e.target.value })
                  }
                  className="min-h-11 flex-1 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-sm text-[var(--text)]"
                >
                  {POSITIONS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                  {!POSITIONS.includes(m.position) && (
                    <option value={m.position}>{m.position}</option>
                  )}
                </select>
                <button
                  type="button"
                  onClick={() => removeMarking(i)}
                  aria-label="이 문구 지우기"
                  className="min-h-11 min-w-11 rounded-full border border-[var(--border)] text-[var(--dim)]"
                >
                  ✕
                </button>
              </div>
              <input
                aria-label="각인 문구"
                value={m.text}
                onChange={(e) => updateMarking(i, { text: e.target.value })}
                placeholder={
                  m.aiSuggested ? "확인 불가 — 직접 입력" : "새길 문구"
                }
                className="mb-2 min-h-11 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-mono text-sm text-[var(--text)]"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  aria-label="폰트"
                  value={m.font}
                  onChange={(e) => updateMarking(i, { font: e.target.value })}
                  placeholder="폰트 (선택)"
                  className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
                />
                <input
                  aria-label="크기(mm)"
                  type="number"
                  min={0}
                  step="0.1"
                  value={m.sizeMm ?? ""}
                  onChange={(e) =>
                    updateMarking(i, {
                      sizeMm: e.target.value === "" ? null : Number(e.target.value),
                    })
                  }
                  placeholder="크기 mm (선택)"
                  className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
                />
              </div>
              <input
                aria-label="방향 주의"
                value={m.direction}
                onChange={(e) => updateMarking(i, { direction: e.target.value })}
                placeholder="방향 주의 (예: 총구 방향 기준 정방향)"
                className="mt-2 min-h-11 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
              />
              {m.aiSuggested && (
                <p className="mt-1 text-xs text-[var(--dim)]">
                  AI 추천 — 확인하고 필요하면 고쳐 주세요.
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      <div>
        <label
          htmlFor="pf-notes"
          className="mb-1 block text-sm font-bold text-[var(--text)]"
        >
          작업 메모 (손님에게 안 보임)
        </label>
        <textarea
          id="pf-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          placeholder="운영자만 보는 메모"
          className="w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)]"
        />
      </div>

      <div>
        <label
          htmlFor="pf-status"
          className="mb-1 block text-sm font-bold text-[var(--text)]"
        >
          공개 상태
        </label>
        <select
          id="pf-status"
          value={status}
          onChange={(e) => setStatus(e.target.value as "판매중" | "숨김")}
          className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)]"
        >
          <option value="판매중">공개</option>
          <option value="숨김">숨김</option>
        </select>
      </div>

      {formError && (
        <p role="alert" className="text-sm font-semibold text-red-600">
          {formError}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={saving}
          className="min-h-12 flex-1 rounded-[var(--radius)] bg-[var(--accent)] px-5 py-3 font-bold text-[var(--accent-ink)] disabled:opacity-50"
        >
          {saving ? "저장 중…" : product ? "수정 저장" : "품목 등록"}
        </button>
        {product && (
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleDelete()}
            className="min-h-12 rounded-[var(--radius)] border border-red-300 px-4 py-3 font-bold text-red-600 disabled:opacity-50"
          >
            {confirmDelete ? "정말 삭제할까요? 한 번 더 누르세요" : "품목 삭제"}
          </button>
        )}
      </div>
    </form>
  );
}
