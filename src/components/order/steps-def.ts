/** Order flow steps. No React here, so server code can import it too. */
export const STEPS = ["website", "extras", "details", "review"] as const;
export type Step = (typeof STEPS)[number] | "sent";

export function isStep(v: string): v is Step {
  return (STEPS as readonly string[]).includes(v) || v === "sent";
}
