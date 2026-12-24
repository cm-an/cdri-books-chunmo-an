import type { Metadata } from "next";
import { ComponentGallery } from "./component-gallery";

export const metadata: Metadata = {
  title: "공통 컴포넌트 모음 | CDRI BOOKS",
  robots: { index: false, follow: false },
};

export default function ComponentsPage() {
  return <ComponentGallery />;
}
