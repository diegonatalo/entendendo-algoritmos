import { LessonExplanation } from "@/components/lesson-explanation";
import { BreadthFirstSearch } from "@/components/lessons/breadth-first-search";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/app/busca-em-largura");

export default function Page() {
  return <BreadthFirstSearch explanation={<LessonExplanation id="breadthFirstSearch" code="breadthFirstSearch" />} />;
}
