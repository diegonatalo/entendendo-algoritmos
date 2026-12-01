import { LessonExplanation } from "@/components/lesson-explanation";
import { BinarySearch } from "@/components/lessons/binary-search";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/app/busca-binaria");

export default function Page() {
  return <BinarySearch explanation={<LessonExplanation id="binarySearch" code="binarySearch" />} />;
}
