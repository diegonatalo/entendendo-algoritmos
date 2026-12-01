import { LessonExplanation } from "@/components/lesson-explanation";
import { DivideAndConquer } from "@/components/lessons/divide-and-conquer";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/app/dividir-conquistar");

export default function Page() {
  return <DivideAndConquer explanation={<LessonExplanation id="divideAndConquer" code="divideAndConquer" />} />;
}
