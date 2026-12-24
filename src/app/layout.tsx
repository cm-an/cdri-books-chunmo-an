import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Providers } from "@/app/providers";
import { notoSansKR } from "@/fonts";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "CDRI BOOKS",
  description: "책을 검색하고 관심 있는 책을 모아보세요.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" className={notoSansKR.variable}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
