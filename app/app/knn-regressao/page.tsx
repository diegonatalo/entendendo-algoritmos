import { LessonExplanation } from "@/components/lesson-explanation";
import { KnnRegressionPage } from "@/components/lessons/knn-regression-page";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/app/knn-regressao");

export default function Page() {
  return <KnnRegressionPage explanation={<LessonExplanation id="knnRegressionPage" code="knnRegression" />} />;
}
