// 상세 팝업 사진 전용 줌. 사이트 전체 줌은 잠겨 있고,
// 이 사진에서만 지도처럼 특정 부분을 더블탭·핀치로 확대하고
// 손가락을 대고 있는 동안 이동할 수 있다. 손을 떼면 원위치로 돌아간다.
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
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const boxRef = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{
    startDist: number;
    startScale: number;
    startOffset: { x: number; y: number };
    startMid: { x: number; y: number };
  } | null>(null);
  const lastTap = useRef(0);
  const lastY = useRef<number | null>(null);

  const clampScale = (v: number) => Math.min(4, Math.max(1, v));

  // 확대된 사진이 화면 밖으로 날아가지 않게 이동 범위를 제한한다.
  const clampOffset = (x: number, y: number, s: number) => {
    const box = boxRef.current;
    if (!box) return { x, y };
    const maxX = (box.clientWidth * (s - 1)) / 2;
    const maxY = (box.clientHeight * (s - 1)) / 2;
    return {
      x: Math.min(maxX, Math.max(-maxX, x)),
      y: Math.min(maxY, Math.max(-maxY, y)),
    };
  };

  const setOriginAt = (clientX: number, clientY: number) => {
    const box = boxRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    setOrigin({
      x: ((clientX - rect.left) / rect.width) * 100,
      y: ((clientY - rect.top) / rect.height) * 100,
    });
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    e.currentTarget.setPointerCapture(e.pointerId);
    const pts = [...pointers.current.values()];
    if (pts.length === 2) {
      const [a, b] = pts as [{ x: number; y: number }, { x: number; y: number }];
      setOriginAt((a.x + b.x) / 2, (a.y + b.y) / 2);
      gesture.current = {
        startDist: Math.hypot(a.x - b.x, a.y - b.y),
        startScale: scale,
        startOffset: offset,
        startMid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      };
    } else if (pts.length === 1) {
      gesture.current = {
        startDist: 0,
        startScale: scale,
        startOffset: offset,
        startMid: { x: e.clientX, y: e.clientY },
      };
      const now = Date.now();
      if (now - lastTap.current < 300) {
        // 더블탭한 지점을 중심으로 확대한다. 손을 떼면 원위치.
        setOriginAt(e.clientX, e.clientY);
        setScale(2.5);
        setOffset({ x: 0, y: 0 });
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
      const next = clampScale((g.startScale * dist) / g.startDist);
      setScale(next);
      setOffset(
        clampOffset(
          g.startOffset.x + ((a.x + b.x) / 2 - g.startMid.x),
          g.startOffset.y + ((a.y + b.y) / 2 - g.startMid.y),
          next,
        ),
      );
    } else if (pts.length === 1 && scale === 1) {
      // 확대 전에는 사진 위에서 끌어도 팝업이 스크롤되게 한다.
      if (lastY.current != null) {
        let el: HTMLElement | null = boxRef.current?.parentElement ?? null;
        while (el && el.scrollHeight <= el.clientHeight) {
          el = el.parentElement;
        }
        if (el) el.scrollTop -= e.clientY - lastY.current;
      }
      lastY.current = e.clientY;
    } else if (pts.length === 1 && scale > 1) {
      setOffset(
        clampOffset(
          g.startOffset.x + (e.clientX - g.startMid.x),
          g.startOffset.y + (e.clientY - g.startMid.y),
          scale,
        ),
      );
    }
  };

  const endPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size === 0) {
      gesture.current = null;
      lastY.current = null;
      // 손을 떼면 원위치로 돌아간다.
      setScale(1);
      setOffset({ x: 0, y: 0 });
    }
  };

  return (
    <div
      ref={boxRef}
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
          transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
          transformOrigin: `${origin.x}% ${origin.y}%`,
          transition:
            pointers.current.size === 0 ? "transform 200ms ease" : "none",
        }}
      />
    </div>
  );
}
