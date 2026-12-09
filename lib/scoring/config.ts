/**
 * All scoring rules live here. Nothing else in the app hardcodes points.
 */
export const SCORING = {
  correct: 1,
  incorrect: 0,
  lockCorrect: 2,
  lockIncorrect: -1,
  push: 0, // also when the push is your lock: no penalty
  void: 0, // voided line, even if it was your lock
} as const;
