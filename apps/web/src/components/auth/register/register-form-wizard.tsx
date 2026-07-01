"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Check, Link2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GlowCard } from "@/components/glow-card";
import { PasswordStrength } from "@/components/auth/register/password-strength";
import {
  getPasswordChecks,
  isPasswordValid,
} from "@kawaii/core/auth/password-strength";
import {
  registerHandleHint,
  registerSuccessMessage,
} from "@kawaii/core/marketing/register-copy";
import { registerTermsConsentError } from "@kawaii/core/marketing/legal";
import { RegisterTermsConsent } from "@/components/auth/register/register-terms-consent";
import {
  getHandleValidationError,
  getProfilePath,
  normalizeHandle,
} from "@kawaii/core/user/handle";
import { isValidEmailFormat, normalizeEmail } from "@kawaii/core/user/email";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/toast";

type AvailabilityStatus = "idle" | "checking" | "available" | "unavailable" | "invalid";

export function RegisterFormWizard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");
  const [age, setAge] = useState("");
  const [handleStatus, setHandleStatus] = useState<AvailabilityStatus>("idle");
  const [handleMessage, setHandleMessage] = useState<string | null>(null);
  const [emailStatus, setEmailStatus] = useState<AvailabilityStatus>("idle");
  const [emailMessage, setEmailMessage] = useState<string | null>(null);
  const [profileHost, setProfileHost] = useState("kawaiicandy.ai");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [agreedToLegal, setAgreedToLegal] = useState(false);

  const passwordChecks = getPasswordChecks(password);
  const progress = step === 1 ? 50 : 100;
  const normalizedHandle = normalizeHandle(handle);
  const normalizedEmail = normalizeEmail(email);

  useEffect(() => {
    setProfileHost(window.location.host);
  }, []);

  useEffect(() => {
    if (!normalizedEmail) {
      setEmailStatus("idle");
      setEmailMessage(null);
      return;
    }
    if (!isValidEmailFormat(normalizedEmail)) {
      setEmailStatus("invalid");
      setEmailMessage("Enter a valid email address");
      return;
    }

    setEmailStatus("checking");
    setEmailMessage(null);

    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/register/check-email?email=${encodeURIComponent(normalizedEmail)}`
        );
        const data = (await res.json()) as { available?: boolean; error?: string | null };
        if (!res.ok) {
          setEmailStatus("invalid");
          setEmailMessage(data.error ?? "Could not verify email availability");
          return;
        }
        if (data.available) {
          setEmailStatus("available");
          setEmailMessage("Email is available");
        } else {
          setEmailStatus("unavailable");
          setEmailMessage(data.error ?? "This email is already registered");
        }
      } catch {
        setEmailStatus("invalid");
        setEmailMessage("Could not verify email availability");
      }
    }, 400);

    return () => window.clearTimeout(timer);
  }, [normalizedEmail]);

  useEffect(() => {
    if (!normalizedHandle) {
      setHandleStatus("idle");
      setHandleMessage(null);
      return;
    }

    const validationError = getHandleValidationError(normalizedHandle);
    if (validationError) {
      setHandleStatus("invalid");
      setHandleMessage(validationError);
      return;
    }

    setHandleStatus("checking");
    setHandleMessage(null);

    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/register/check-handle?handle=${encodeURIComponent(normalizedHandle)}`
        );
        const data = (await res.json()) as { available?: boolean; error?: string | null };
        if (!res.ok) {
          setHandleStatus("invalid");
          setHandleMessage(data.error ?? "Could not verify handle availability");
          return;
        }
        if (data.available) {
          setHandleStatus("available");
          setHandleMessage("This handle is available");
        } else {
          setHandleStatus("unavailable");
          setHandleMessage(data.error ?? "This handle is already taken");
        }
      } catch {
        setHandleStatus("invalid");
        setHandleMessage("Could not verify handle availability");
      }
    }, 400);

    return () => window.clearTimeout(timer);
  }, [normalizedHandle]);

  async function handleContinue() {
    setError(null);
    if (!isValidEmailFormat(normalizedEmail)) {
      setError("Enter a valid email address");
      return;
    }
    if (emailStatus === "checking") {
      setError("Still checking email availability");
      return;
    }
    if (emailStatus !== "available") {
      setError(emailMessage ?? "This email is already registered");
      return;
    }
    if (!isPasswordValid(password)) {
      setError("Password must be at least 8 characters with a letter and a number");
      return;
    }
    setStep(2);
  }

  function validateStepTwo(): string | null {
    const handleError = getHandleValidationError(normalizedHandle);
    if (handleError) return handleError;
    if (handleStatus === "checking") return "Still checking handle availability";
    if (handleStatus !== "available") return handleMessage ?? "Choose an available handle";

    const ageValue = Number(age);
    if (!Number.isInteger(ageValue)) return "Enter your age";
    if (ageValue < 1) return "Enter a valid age";
    if (ageValue > 120) return "Enter a valid age";
    if (!agreedToLegal) return registerTermsConsentError;

    return null;
  }

  async function handleRegister() {
    setError(null);

    const stepTwoError = validateStepTwo();
    if (stepTwoError) {
      setError(stepTwoError);
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: normalizedEmail,
          password,
          name: name.trim() || undefined,
          handle: normalizedHandle,
          age: Number(age),
          acceptedTerms: true,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(
          typeof data === "object" && data && "error" in data && typeof data.error === "string"
            ? data.error
            : "Registration failed"
        );
        return;
      }

      const signInResult = await signIn("credentials", {
        email: normalizedEmail,
        password,
        redirect: false,
      });

      if (signInResult?.error) {
        router.push("/login?registered=1");
        return;
      }

      setSuccess(true);
      toast.success(registerSuccessMessage);
      await new Promise((resolve) => setTimeout(resolve, 800));
      router.push("/discover");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;

    if (step === 1) {
      await handleContinue();
      return;
    }

    await handleRegister();
  }

  if (success) {
    return (
      <GlowCard className="w-full max-w-lg p-8 ring-1 ring-violet-500/20">
        <div className="flex flex-col items-center py-8 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-500/20 text-green-400">
            <Check className="h-7 w-7" aria-hidden />
          </div>
          <p className="text-lg font-semibold">{registerSuccessMessage}</p>
          <p className="mt-2 text-sm text-muted-foreground">Taking you to discover...</p>
        </div>
      </GlowCard>
    );
  }

  return (
    <GlowCard className="w-full max-w-lg p-8 ring-1 ring-violet-500/20">
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
          <span>Step {step} of 2</span>
          <span>{step === 1 ? "Account" : "Profile"}</span>
        </div>
        <div
          className="h-1.5 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="mb-6 text-center">
        <h2 className="text-2xl font-bold tracking-tight">
          {step === 1 ? "Create your account" : "Set up your profile"}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {step === 1
            ? "Start free — no credit card required."
            : "Pick your @handle and confirm your age to finish signing up."}
        </p>
      </div>

      <form onSubmit={handleFormSubmit} className="space-y-4">
        {step === 1 ? (
          <>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
              {emailMessage ? (
                <p
                  className={cn(
                    "text-xs",
                    emailStatus === "available" && "text-green-400",
                    (emailStatus === "invalid" || emailStatus === "unavailable") && "text-red-400",
                    emailStatus === "checking" && "text-muted-foreground"
                  )}
                >
                  {emailMessage}
                </p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
              />
              <PasswordStrength password={password} />
              <ul className="space-y-1 text-xs text-muted-foreground">
                <li className={cn("flex items-center gap-2", passwordChecks.minLength && "text-green-400")}>
                  <Check className="h-3 w-3" aria-hidden />
                  8+ characters
                </li>
                <li className={cn("flex items-center gap-2", passwordChecks.hasLetter && "text-green-400")}>
                  <Check className="h-3 w-3" aria-hidden />
                  Contains a letter
                </li>
                <li className={cn("flex items-center gap-2", passwordChecks.hasNumber && "text-green-400")}>
                  <Check className="h-3 w-3" aria-hidden />
                  Contains a number
                </li>
              </ul>
            </div>
            {error && (
              <p className="text-sm text-red-400" role="alert">
                {error}
              </p>
            )}
            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white hover:from-violet-500 hover:to-fuchsia-500"
            >
              Continue
            </Button>
          </>
        ) : (
          <>
            <div className="space-y-2">
              <Label htmlFor="name">Display name</Label>
              <Input
                id="name"
                name="name"
                placeholder="How should characters know you?"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="handle">@handle</Label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  @
                </span>
                <Input
                  id="handle"
                  name="handle"
                  placeholder="mooncraft"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value.replace(/^@+/, ""))}
                  className="pl-8"
                  required
                  autoComplete="username"
                  spellCheck={false}
                />
              </div>
              <p className="text-xs text-muted-foreground">{registerHandleHint}</p>
              {normalizedHandle ? (
                <div className="flex items-start gap-2 rounded-lg border border-border/50 bg-muted/30 px-3 py-2 text-xs">
                  <Link2 className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" aria-hidden />
                  <div>
                    <p className="font-mono text-foreground">
                      {profileHost}
                      {getProfilePath(normalizedHandle)}
                    </p>
                    {handleMessage ? (
                      <p
                        className={cn(
                          "mt-1",
                          handleStatus === "available" && "text-green-400",
                          (handleStatus === "invalid" || handleStatus === "unavailable") && "text-red-400",
                          handleStatus === "checking" && "text-muted-foreground"
                        )}
                      >
                        {handleMessage}
                      </p>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="age">Age</Label>
              <Input
                id="age"
                name="age"
                type="number"
                inputMode="numeric"
                min={1}
                max={120}
                placeholder="25"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                required
                autoComplete="off"
              />
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-border/50 bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
              <Lock className="h-4 w-4 shrink-0 text-violet-400" aria-hidden />
              Free forever on the starter plan. No credit card.
            </div>

            <RegisterTermsConsent checked={agreedToLegal} onCheckedChange={setAgreedToLegal} />

            {error && (
              <p className="text-sm text-red-400" role="alert">
                {error}
              </p>
            )}

            <div className="flex gap-3">
              <Button type="button" variant="outline" className="flex-1" onClick={() => setStep(1)} disabled={loading}>
                Back
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white hover:from-violet-500 hover:to-fuchsia-500"
                disabled={loading || !agreedToLegal}
              >
                {loading ? "Setting up your world..." : "Create My Account"}
              </Button>
            </div>
          </>
        )}
      </form>
    </GlowCard>
  );
}
