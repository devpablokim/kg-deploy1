import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "전생 봉봉 🔮",
  description: "이름을 넣으면 AI가 당신의 전생을 알려드립니다",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
