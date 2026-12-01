import { LessonExplanation } from "@/components/lesson-explanation";
import { Knn } from "@/components/lessons/knn";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/app/knn");

export default function Page() {
  return <Knn explanation={<LessonExplanation id="knnClassification" code="knn" />} />;
}
