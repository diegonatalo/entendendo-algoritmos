import { LessonExplanation } from "@/components/lesson-explanation";
import { BigOConstants } from "@/components/lessons/big-o-constants";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/app/constantes-big-o");

export default function Page() {
  return <BigOConstants explanation={<LessonExplanation id="bigOConstants" />} />;
}
