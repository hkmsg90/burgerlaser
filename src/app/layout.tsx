import type { Metadata, Viewport } from "next";
import "./globals.css";

const SITE_TITLE = "햄부기 에어소프트 레이저각인";
const SITE_DESCRIPTION =
  "햄부기 에어소프트 레이저각인 작업 포트폴리오. 마음에 드는 작업을 골라 의뢰문을 복사하고 오픈카카오로 보내 주세요.";

export const metadata: Metadata = {
  title: {
    default: SITE_TITLE,
    template: `%s — ${SITE_TITLE}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_TITLE,
  metadataBase: new URL("https://burgerlaser.com"),
  icons: { icon: "/favicon.svg" },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    siteName: SITE_TITLE,
    locale: "ko_KR",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // 사이트 전체 핀치줌 잠금. 상세 팝업 사진만 자체 줌을 허용한다.
  maximumScale: 1,
  userScalable: false,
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
