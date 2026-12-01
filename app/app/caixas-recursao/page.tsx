import { LessonExplanation } from "@/components/lesson-explanation";
import { RecursionBoxes } from "@/components/lessons/recursion-boxes";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/app/caixas-recursao");

export default function Page() {
  return <RecursionBoxes explanation={<LessonExplanation id="recursionBoxes" code="boxes" />} />;
}
