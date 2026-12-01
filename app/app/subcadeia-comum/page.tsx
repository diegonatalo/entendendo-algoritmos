import { LessonExplanation } from "@/components/lesson-explanation";
import { CommonSubstring } from "@/components/lessons/common-substring";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/app/subcadeia-comum");

export default function Page() {
  return <CommonSubstring explanation={<LessonExplanation id="commonSubstring" code="substring" />} />;
}
