import { LessonExplanation } from "@/components/lesson-explanation";
import { SpamFilter } from "@/components/lessons/spam-filter";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/app/filtro-spam");

export default function Page() {
  return <SpamFilter explanation={<LessonExplanation id="spamFilter" code="naiveBayes" />} />;
}
