// 의뢰 요청문(카카오톡 복사문) + 딥링크 — 지금 앱과 같은 형식.
// 손님이 버튼을 누르면 요청문이 복사되고 오픈카카오가 열리며,
// 입력창에 붙여넣어 보내면 어떤 작업을 원하는지 그대로 전달된다.
// 딥링크는 지금 페이지 주소 + #item-<id> 해시라서,
// burgerlaser.com에서 열면 공개 딥링크가 된다.
import { formatAddress, type Customer, type Product } from "./types";

export const KAKAO_OPEN_CHAT_URL = "https://open.kakao.com/o/sZd3AqXc";

/** 항목 딥링크: 이 페이지가 열려 있는 주소 + #item-<id> 해시. */
export function itemDeepLink(productId: number): string {
  const fragment = `#item-${productId}`;
  try {
    const { origin, pathname } = window.location;
    if (origin && origin !== "null") {
      return `${origin}${pathname}${fragment}`;
    }
  } catch {
    // 주소를 읽을 수 없는 환경이면 해시만으로 표기한다.
  }
  return fragment;
}

export function parseItemHash(): number | null {
  try {
    const match = /^#item-(\d+)$/.exec(window.location.hash);
    if (!match) return null;
    const id = Number(match[1]);
    return Number.isSafeInteger(id) && id > 0 ? id : null;
  } catch {
    return null;
  }
}

/** 포트폴리오 항목 하나에 대한 의뢰 요청문.
 * serialRequest: 손님이 원하는 총번. 비어 있지 않으면
 * "총번요청 : <총번>" 줄이 요청문에 들어간다. */
export function buildInquiryText(
  product: Product,
  customer: Customer | null,
  serialRequest?: string,
): string {
  const lines = [
    "[각인 의뢰 요청]",
    "포트폴리오에서 이 작업을 보고 연락드려요.",
    `작업: ${product.name}${product.category ? ` (${product.category})` : ""}`,
    `항목 번호: #${product.id}`,
    `링크: ${itemDeepLink(product.id)}`,
  ];
  if (product.markings.length > 0) {
    lines.push("각인 문구:");
    for (const m of product.markings) {
      const extras = [
        m.font,
        m.sizeMm != null ? `${m.sizeMm}mm` : "",
        m.direction,
      ]
        .filter(Boolean)
        .join(" / ");
      lines.push(`- ${m.position}: ${m.text}${extras ? ` (${extras})` : ""}`);
    }
  }
  const serial = (serialRequest ?? "").trim();
  if (serial) {
    lines.push(`총번요청 : ${serial}`);
  }
  lines.push("이 작업과 같은 각인을 의뢰하고 싶어요. 상담 부탁드려요.");
  if (customer) {
    lines.push("");
    lines.push(`이름: ${customer.name}`);
    lines.push(`연락처: ${customer.contact}`);
    lines.push(`받을 주소: ${formatAddress(customer)}`);
  }
  return lines.join("\n");
}

// 클립보드 복사: navigator.clipboard가 막힌 환경에서는
// 임시 textarea + execCommand로 폴백한다.
export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
}

// 카카오톡 오픈채팅 링크에는 메시지를 미리 입력하는 공식 파라미터가 없다.
// 그래서 버튼 한 번으로 요청문을 복사한 뒤 오픈카카오까지 열어 주고,
// 마지막 붙여넣기와 전송만 손님이 직접 하게 한다.
export async function copyInquiryAndOpenKakao(text: string): Promise<boolean> {
  const copied = await copyTextToClipboard(text);
  if (copied) {
    window.location.assign(KAKAO_OPEN_CHAT_URL);
  }
  return copied;
}
