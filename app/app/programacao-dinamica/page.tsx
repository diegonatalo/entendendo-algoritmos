import { LessonExplanation } from "@/components/lesson-explanation";
import { DynamicProgramming } from "@/components/lessons/dynamic-programming";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/app/programacao-dinamica");

export default function Page() {
  return <DynamicProgramming explanation={<LessonExplanation id="dynamicProgramming" code="knapsack" />} />;
}
