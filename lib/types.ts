export const RELATIONSHIPS = ["Friend", "Family", "Romantic", "Classmate", "Colleague"] as const;
export type Relationship = (typeof RELATIONSHIPS)[number];
export type MusicMode = "automatic" | "manual";

export type Greeting = {
  slug: string;
  sender: string;
  receiver: string;
  relationship: Relationship;
  message: string;
  template: string;
  musicEnabled: boolean;
  musicMode: MusicMode | null;
  musicTrackId: string | null;
  /** ISO timestamp the greeting unlocks at, or null when it opens right away. */
  unlockAt: string | null;
  views: number;
};

export type GreetingLookup =
  | { status: "ok"; greeting: Greeting }
  | { status: "deleted" }
  | { status: "missing" };
