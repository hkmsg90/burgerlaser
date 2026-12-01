import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "각인 포트폴리오",
  description:
    "레이저 각인 작업 포트폴리오 확인용 페이지. 마음에 드는 작업을 골라 의뢰 요청문을 복사해 카카오톡으로 보내 주세요.",
  metadataBase: new URL("https://burgerlaser.com"),
  icons: { icon: "/favicon.svg" },
  openGraph: {
    title: "각인 포트폴리오",
    description:
      "레이저 각인 작업 포트폴리오. 의뢰 요청문을 복사해 카카오톡으로 보내 주세요.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
