import { collectStatus } from "@/lib/status";

/**
 * Health and eval data for every deployed project, in one cached response.
 *
 * Cached for five minutes and refreshed in the background, so the Render
 * free tier's ~50 second cold start lands on this route at most once per
 * window and never on a visitor's page load.
 */
export const dynamic = "force-static";
export const revalidate = 300;
export const maxDuration = 30;

export async function GET() {
  return Response.json(await collectStatus());
}
