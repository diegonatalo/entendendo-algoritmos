import { LessonExplanation } from "@/components/lesson-explanation";
import { GreedyAlgorithm } from "@/components/lessons/greedy-algorithm";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/app/algoritmo-guloso");

export default function Page() {
  return <GreedyAlgorithm explanation={<LessonExplanation id="greedyAlgorithm" code="greedyCoverage" />} />;
}
