// 가로 슬라이더 행. 마우스로 끌어서 옆으로 넘길 수 있다.
// - 터치 기기는 기본 스크롤 그대로 쓴다 (pointerType이 mouse일 때만 드래그 처리).
// - 끌고 난 뒤의 클릭은 버튼 선택으로 이어지지 않게 막는다.
"use client";

import { useRef, type ReactNode } from "react";

export default function DragScrollRow({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    startX: number;
    startScroll: number;
    moved: boolean;
  } | null>(null);

  return (
    <div
      ref={ref}
      className="mx-auto flex max-w-3xl cursor-grab flex-nowrap items-center gap-1 overflow-x-auto px-3 py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden active:cursor-grabbing"
      onPointerDown={(e) => {
        if (e.pointerType !== "mouse" || !ref.current) return;
        drag.current = {
          startX: e.clientX,
          startScroll: ref.current.scrollLeft,
          moved: false,
        };
      }}
      onPointerMove={(e) => {
        if (!drag.current || !ref.current) return;
        const dx = e.clientX - drag.current.startX;
        if (Math.abs(dx) > 4) drag.current.moved = true;
        if (drag.current.moved) {
          ref.current.scrollLeft = drag.current.startScroll - dx;
        }
      }}
      onPointerUp={() => {
        // moved 플래그는 뒤이어 오는 click에서 읽고 지운다.
        if (!drag.current?.moved) drag.current = null;
      }}
      onPointerLeave={() => {
        if (!drag.current?.moved) drag.current = null;
      }}
      onClickCapture={(e) => {
        if (drag.current?.moved) {
          e.preventDefault();
          e.stopPropagation();
          drag.current = null;
        }
      }}
      onDragStart={(e) => e.preventDefault()}
    >
      {children}
    </div>
  );
}
