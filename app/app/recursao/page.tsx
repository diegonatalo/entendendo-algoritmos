import { LessonExplanation } from "@/components/lesson-explanation";
import { Recursion } from "@/components/lessons/recursion";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/app/recursao");

export default function Page() {
  return <Recursion explanation={<LessonExplanation id="recursion" code="factorial" />} />;
}
