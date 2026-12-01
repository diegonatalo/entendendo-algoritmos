import { LessonExplanation } from "@/components/lesson-explanation";
import { HashTableUses } from "@/components/lessons/hash-table-uses";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/app/usos-tabela-hash");

export default function Page() {
  return <HashTableUses explanation={<LessonExplanation id="hashTableUses" code="hashUses" />} />;
}
