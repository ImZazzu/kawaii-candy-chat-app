import { getStripe } from "./stripe";
import * as repo from "./repository";

export async function getOrCreateStripeCustomer(userId: string): Promise<string> {
  const user = await repo.getUserWithBilling(userId);
  const stripe = getStripe();

  if (user.stripeCustomerId) {
    await stripe.customers.update(user.stripeCustomerId, {
      email: user.email,
      name: user.name ?? undefined,
    });
    return user.stripeCustomerId;
  }

  const customer = await stripe.customers.create({
    email: user.email,
    name: user.name ?? undefined,
    metadata: { userId },
  });

  await repo.setStripeCustomerId(userId, customer.id);
  return customer.id;
}
