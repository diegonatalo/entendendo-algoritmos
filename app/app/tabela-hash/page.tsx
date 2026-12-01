import { LessonExplanation } from "@/components/lesson-explanation";
import { HashTablePage } from "@/components/lessons/hash-table-page";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/app/tabela-hash");

export default function Page() {
  return <HashTablePage explanation={<LessonExplanation id="hashTable" code="hashTable" />} />;
}
