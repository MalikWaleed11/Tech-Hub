import "server-only";
import { and, desc, eq, isNotNull } from "drizzle-orm";
import { db } from "./db";
import { reviews } from "./db/schema";

export interface PublicReview {
  body: string;
  displayName: string;
  businessLabel: string | null;
  rating: number;
}

/**
 * Reviews shown on the site: only with the client's permission AND your approval.
 * Read when the page is built or refreshed, never per visitor. Returns [] if the database can't be reached.
 */
export async function getPublicReviews(): Promise<PublicReview[]> {
  if (!process.env.DATABASE_URL) return [];
  try {
    return await db()
      .select({
        body: reviews.body,
        displayName: reviews.displayName,
        businessLabel: reviews.businessLabel,
        rating: reviews.rating,
      })
      .from(reviews)
      .where(and(eq(reviews.permissionToPublish, true), isNotNull(reviews.approvedAt)))
      .orderBy(desc(reviews.approvedAt))
      .limit(6);
  } catch {
    return [];
  }
}
