export const SIGNUP_CREDIT_BONUS = 20;

export const CREDIT_TRANSACTION_TYPES = {
  signupBonus: "signup_bonus",
  planGrant: "plan_grant",
  topUp: "top_up",
  tipSent: "tip_sent",
  tipReceived: "tip_received",
  adminAdjustment: "admin_adjustment",
  avatarGeneration: "avatar_generation",
} as const;

export type CreditTransactionType =
  (typeof CREDIT_TRANSACTION_TYPES)[keyof typeof CREDIT_TRANSACTION_TYPES];
