import { LessonExplanation } from "@/components/lesson-explanation";
import { BigO } from "@/components/lessons/big-o";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/app/big-o");

export default function Page() {
  return <BigO explanation={<LessonExplanation id="bigO" />} />;
}
