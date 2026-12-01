import { LessonExplanation } from "@/components/lesson-explanation";
import { ArraysLists } from "@/components/lessons/arrays-lists";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/app/arrays-listas");

export default function Page() {
  return <ArraysLists explanation={<LessonExplanation id="arraysLists" code="arraysLists" />} />;
}
