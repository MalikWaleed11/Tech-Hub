/**
 * REAL CLIENT PROJECTS. Leave this list empty until you have one: the site never shows invented work.
 *
 * To add a project:
 *   1. Put screenshots in public/projects/<slug>/ (e.g. home.jpg, 1600px wide).
 *   2. Copy the example below into the list and fill it in, in English and Arabic.
 *   3. Get the client's permission to show their site and name.
 * The project then appears in "Work" above the concepts, and gets its own case-study page at /work/<slug>.
 *
 * Example:
 * {
 *   slug: "olive-tree-cafe",
 *   name: "Olive Tree Café",
 *   url: "https://olivetreecafe.com",
 *   kind: { en: "Restaurant", ar: "مطعم" },
 *   summary: { en: "Menu and table booking for a family café.", ar: "قائمة طعام وحجز طاولات لمقهى عائلي." },
 *   image: "/projects/olive-tree-cafe/home.jpg",
 *   imageAlt: { en: "The Olive Tree Café homepage on a laptop", ar: "الصفحة الرئيسية لمقهى أوليف تري على حاسوب" },
 *   launched: "2027-01",
 *   challenge: { en: "...", ar: "..." },
 *   solution: { en: "...", ar: "..." },
 *   result: { en: "Only facts you can show, e.g. 'Bookings now arrive by email instead of phone calls.'", ar: "..." },
 * },
 */
import type { Localized } from "./pricing";

export interface Project {
  slug: string;
  name: string;
  url?: string;
  kind: Localized;
  summary: Localized;
  image: string;
  imageAlt: Localized;
  launched: string;
  challenge: Localized;
  solution: Localized;
  result: Localized;
}

export const PROJECTS: readonly Project[] = [];
