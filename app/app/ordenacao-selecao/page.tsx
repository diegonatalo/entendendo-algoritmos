import { LessonExplanation } from "@/components/lesson-explanation";
import { SelectionSort } from "@/components/lessons/selection-sort";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/app/ordenacao-selecao");

export default function Page() {
  return <SelectionSort explanation={<LessonExplanation id="selectionSort" code="selectionSort" />} />;
}
