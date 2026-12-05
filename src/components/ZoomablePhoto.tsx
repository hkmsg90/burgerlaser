// 상세 팝업 사진 전용 줌. 사이트 전체 줌은 잠겨 있고,
// 이 사진에서만 핀치·더블탭으로 확대할 수 있다. 위치는 고정.
"use client";

import { useRef, useState } from "react";

export default function ZoomablePhoto({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) {
  const [scale, setScale] = useState(1);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{
    startDist: number;
    startScale: number;
  } | null>(null);
  const lastTap = useRef(0);

  const clampScale = (v: number) => Math.min(4, Math.max(1, v));

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    e.currentTarget.setPointerCapture(e.pointerId);
    const pts = [...pointers.current.values()];
    if (pts.length === 2) {
      const [a, b] = pts as [{ x: number; y: number }, { x: number; y: number }];
      gesture.current = {
        startDist: Math.hypot(a.x - b.x, a.y - b.y),
        startScale: scale,
      };
    } else if (pts.length === 1) {
      gesture.current = { startDist: 0, startScale: scale };
      const now = Date.now();
      if (now - lastTap.current < 300) {
        // 더블탭: 확대 ↔ 원래대로
        if (scale > 1) {
          setScale(1);
        } else {
          setScale(2.5);
        }
        lastTap.current = 0;
      } else {
        lastTap.current = now;
      }
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(e.pointerId) || !gesture.current) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    const g = gesture.current;
    if (pts.length === 2 && g.startDist > 0) {
      const [a, b] = pts as [{ x: number; y: number }, { x: number; y: number }];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      setScale(clampScale((g.startScale * dist) / g.startDist));
    }
  };

  const endPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 0) {
      gesture.current = null;
      if (scale <= 1) setScale(1);
    }
  };

  return (
    <div
      className="touch-none overflow-hidden"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endPointer}
      onPointerCancel={endPointer}
    >
      <img
        src={src}
        alt={alt}
        draggable={false}
        className="aspect-[4/3] w-full object-cover"
        style={{
          transform: `scale(${scale})`,
          transition: pointers.current.size === 0 ? "transform 150ms ease" : "none",
        }}
      />
    </div>
  );
}
