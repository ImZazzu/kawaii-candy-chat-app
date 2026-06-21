import { redirect } from "next/navigation";

interface BillingRedirectPageProps {
  searchParams: Promise<{ success?: string; canceled?: string }>;
}

export default async function BillingRedirectPage({ searchParams }: BillingRedirectPageProps) {
  const params = await searchParams;
  const query = new URLSearchParams();
  if (params.success) query.set("success", params.success);
  if (params.canceled) query.set("canceled", params.canceled);
  const suffix = query.toString() ? `?${query.toString()}` : "";
  redirect(`/settings/billing${suffix}`);
}
