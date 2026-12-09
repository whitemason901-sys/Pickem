export type LineType = "spread" | "total" | "player_prop";
export type Side = "home" | "away" | "over" | "under";
export type LineStatus = "open" | "graded" | "void" | "needs_review";
export type Result = "win" | "loss" | "push";

export type GradableLine = { type: LineType; side: Side; number: number };

export type ScoredPick = {
  userId: string;
  isLock: boolean;
  lineStatus: LineStatus;
  result: Result | null;
};

export type Member = { userId: string; name: string };
export type Guess = { userId: string; total: number };
