import type { Metadata } from "next";
import { ChaptersScreen } from "@/components/chapters-screen";
import { chaptersMetadata } from "@/lib/metadata";

export const metadata: Metadata = chaptersMetadata();

export default function Page() {
  return <ChaptersScreen />;
}
