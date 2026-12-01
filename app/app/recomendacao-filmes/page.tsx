import { LessonExplanation } from "@/components/lesson-explanation";
import { MovieRecommendation } from "@/components/lessons/movie-recommendation";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("/app/recomendacao-filmes");

export default function Page() {
  return <MovieRecommendation explanation={<LessonExplanation id="movieRecommendation" code="recommendation" />} />;
}
