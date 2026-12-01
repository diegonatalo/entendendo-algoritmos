import { LessonExplanation } from "@/components/lesson-explanation";
import { Dijkstra } from "@/components/lessons/dijkstra";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/app/dijkstra");

export default function Page() {
  return <Dijkstra explanation={<LessonExplanation id="dijkstra" code="dijkstra" />} />;
}
