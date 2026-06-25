export const ADMIN_SUBSCRIPTION_PREFIX = "admin:";
export const DEFAULT_ADMIN_MEMBERSHIP_DAYS = 30;

export function adminStripeSubscriptionId(userId: string) {
  return `${ADMIN_SUBSCRIPTION_PREFIX}${userId}`;
}

export function isAdminManagedSubscription(stripeSubscriptionId: string) {
  return stripeSubscriptionId.startsWith(ADMIN_SUBSCRIPTION_PREFIX);
}
