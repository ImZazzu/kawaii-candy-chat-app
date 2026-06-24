"use client";

import { useState } from "react";
import { GlowCard } from "@/components/glow-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { BillingAddress } from "@/lib/billing/service";

interface BillingAddressFormProps {
  initialAddress: BillingAddress | null;
  onSaved: (message: string) => void;
}

const emptyAddress: BillingAddress = {
  line1: "",
  line2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "US",
};

export function BillingAddressForm({ initialAddress, onSaved }: BillingAddressFormProps) {
  const [address, setAddress] = useState<BillingAddress>(initialAddress ?? emptyAddress);
  const [savedAddress, setSavedAddress] = useState<BillingAddress | null>(initialAddress);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dirty = JSON.stringify(address) !== JSON.stringify(savedAddress ?? emptyAddress);

  function updateField<K extends keyof BillingAddress>(key: K, value: BillingAddress[K]) {
    setAddress((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/billing/address", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(address),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save billing address");
      setSavedAddress(data.address);
      setAddress(data.address);
      onSaved("Billing address updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save billing address");
    } finally {
      setLoading(false);
    }
  }

  return (
    <GlowCard className="p-6">
      <h2 className="mb-1 text-lg font-semibold">Billing address</h2>
      <p className="mb-4 text-sm text-muted-foreground">Used for invoices and tax purposes.</p>
      <form onSubmit={handleSubmit} className="max-w-md space-y-4">
        <div>
          <Label htmlFor="billing-line1">Address line 1</Label>
          <Input
            id="billing-line1"
            value={address.line1}
            onChange={(e) => updateField("line1", e.target.value)}
            required
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="billing-line2">Address line 2</Label>
          <Input
            id="billing-line2"
            value={address.line2 ?? ""}
            onChange={(e) => updateField("line2", e.target.value)}
            className="mt-1"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="billing-city">City</Label>
            <Input
              id="billing-city"
              value={address.city}
              onChange={(e) => updateField("city", e.target.value)}
              required
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="billing-state">State / region</Label>
            <Input
              id="billing-state"
              value={address.state ?? ""}
              onChange={(e) => updateField("state", e.target.value)}
              className="mt-1"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="billing-postal">Postal code</Label>
            <Input
              id="billing-postal"
              value={address.postalCode}
              onChange={(e) => updateField("postalCode", e.target.value)}
              required
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="billing-country">Country</Label>
            <Input
              id="billing-country"
              value={address.country}
              onChange={(e) => updateField("country", e.target.value.toUpperCase())}
              required
              maxLength={2}
              placeholder="US"
              className="mt-1 font-mono uppercase"
            />
          </div>
        </div>
        <Button type="submit" disabled={loading || !dirty}>
          {loading ? "Saving..." : "Save address"}
        </Button>
        {error && <p className="text-sm text-red-400">{error}</p>}
      </form>
    </GlowCard>
  );
}
