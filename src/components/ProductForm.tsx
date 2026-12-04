// 품목 등록·수정 폼 (운영자만).
// - 작업 사진, 브랜드, 계열, 공임 비용을 입력한다.
// - 저장하면 포트폴리오 최상단에 바로 올라간다.
"use client";

import { useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import type { ImagePayload, Platform, Product } from "@/lib/types";
import { MAX_PHOTOS_PER_PRODUCT, PLATFORMS } from "@/lib/types";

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
  const [laborCost, setLaborCost] = useState(
    product?.laborCost != null ? String(product.laborCost) : "",
  );
  const [displayNo, setDisplayNo] = useState(
    product ? String(product.sortOrder) : "",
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
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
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

  const handleSave = async () => {
    if (!name.trim()) {
      setFormError("품목명을 입력해 주세요.");
      return;
    }
    const laborCostValue =
      laborCost.trim() === "" ? null : Number(laborCost.replaceAll(",", ""));
    if (
      laborCostValue != null &&
      (!Number.isSafeInteger(laborCostValue) || laborCostValue < 0)
    ) {
      setFormError("공임 비용은 0 이상의 정수(파라과이)로 입력해 주세요.");
      return;
    }
    const displayNoValue =
      displayNo.trim() === "" ? undefined : Number(displayNo.trim());
    if (
      displayNoValue != null &&
      (!Number.isSafeInteger(displayNoValue) || displayNoValue < 1)
    ) {
      setFormError("표시 번호는 1 이상의 정수로 입력해 주세요.");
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
            price: laborCostValue,
            description: description.trim(),
            keepPhotoPaths: keptPhotos.map((p) => p.path),
            newPhotos: newPhotos.map((p) => p.payload),
            notes: notes.trim(),
            displayNo: displayNoValue,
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
            price: laborCostValue,
            description: description.trim(),
            photos: newPhotos.map((p) => p.payload),
            notes: notes.trim(),
            displayNo: displayNoValue,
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
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[var(--dim)]">
          사진은 순서대로 보여지고, 첫 번째 사진이 목록의 대표 사진이 돼요.
          상세 화면에서는 사진 사이에 한 줄씩 간격을 두고 보여줘요.
        </p>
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
          브랜드
        </label>
        <input
          id="pf-category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="예: KAC, Daniel Defense, Colt"
          className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)]"
        />
      </div>

      <div>
        <label
          htmlFor="pf-platform"
          className="mb-1 block text-sm font-bold text-[var(--text)]"
        >
          대구분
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
          포트폴리오 대구분 메뉴에서 이 구분으로 보여져요.
        </p>
      </div>

      <div>
        <label
          htmlFor="pf-display-no"
          className="mb-1 block text-sm font-bold text-[var(--text)]"
        >
          표시 번호
        </label>
        <input
          id="pf-display-no"
          value={displayNo}
          onChange={(e) => setDisplayNo(e.target.value)}
          inputMode="numeric"
          placeholder={product ? "" : "비워 두면 대구분 맨 뒤 번호"}
          className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)]"
        />
        <p className="mt-1 text-xs text-[var(--dim)]">
          목록에서 이 번호 위치로 이동하고, 나머지는 한 칸씩 밀려요.
        </p>
      </div>

      <div>
        <label
          htmlFor="pf-labor-cost"
          className="mb-1 block text-sm font-bold text-[var(--text)]"
        >
          공임 비용 (파라과이)
        </label>
        <input
          id="pf-labor-cost"
          inputMode="numeric"
          value={laborCost}
          onChange={(e) => setLaborCost(e.target.value)}
          placeholder="예: 100000"
          className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)]"
        />
        <p className="mt-1 text-xs text-[var(--dim)]">
          상세 화면에 공임 비용으로 표시돼요. 비워 두면 상담 후 안내로
          표시됩니다.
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
