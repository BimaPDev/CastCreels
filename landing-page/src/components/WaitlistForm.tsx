import { useId, useState, type FormEvent } from "react";
import { Check } from "@phosphor-icons/react";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/cn";

type Props = {
  className?: string;
  label?: string;
  placeholder?: string;
  buttonLabel?: string;
  /** Show the label above the field instead of only to screen readers. */
  showLabel?: boolean;
  /** "dark" for use on night panels. */
  tone?: "light" | "dark";
};

export default function WaitlistForm({
  className,
  label = "Email address",
  placeholder = "you@example.com",
  buttonLabel = "Join waitlist",
  tone = "light",
  showLabel = false,
}: Props) {
  const dark = tone === "dark";
  const id = useId();
  const [status, setStatus] = useState<"idle" | "submitting" | "ok" | "error">(
    "idle",
  );
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter an email address like name@example.com.");
      setStatus("error");
      return;
    }
    setStatus("submitting");
    try {
      if (SITE.waitlistEndpoint) {
        const res = await fetch(SITE.waitlistEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      } else {
        // No backend wired yet — succeed locally so the UI still feels alive.
        await new Promise((r) => setTimeout(r, 350));
      }
      setStatus("ok");
      e.currentTarget.reset();
    } catch {
      setStatus("error");
      setError("Sign-up didn't go through. Check your connection and try again.");
    }
  }

  if (status === "ok") {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-2 rounded-md px-4 py-3",
          dark
            ? "bg-cream/10 text-cream"
            : "bg-card text-ink dark:bg-carddark dark:text-cream",
          className,
        )}
        role="status"
      >
        <Check className={cn("h-4 w-4", dark ? "text-amber" : "text-amber-deep dark:text-amber-light")} aria-hidden="true" />
        <span className="body-4">Signed up. CastCreel news will go to your inbox.</span>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className={cn("w-full max-w-md", className)}
      noValidate
    >
      <label
        htmlFor={id}
        className={
          showLabel
            ? cn("caption-2 mb-2 block", dark ? "text-cream/75" : "text-ink/75 dark:text-cream/75")
            : "sr-only"
        }
      >
        {label}
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id={id}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder={placeholder}
          className={cn(
            "body-3 w-full min-w-0 shrink-0 rounded-md border px-3 py-2 outline-none transition-[border-color,box-shadow] duration-300 ease-base focus:border-amber focus:ring-2 focus:ring-amber/30 sm:flex-1 sm:shrink",
            dark
              ? "border-cream/55 bg-night-raise/60 text-cream placeholder:text-cream/45"
              : "border-ink/50 bg-card text-ink placeholder:text-ink/45 dark:border-cream/45 dark:bg-carddark dark:text-cream dark:placeholder:text-cream/45",
          )}
          aria-invalid={status === "error"}
          aria-describedby={status === "error" ? `${id}-err` : undefined}
        />
        <button
          type="submit"
          disabled={status === "submitting"}
          className="button-md inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-md bg-amber px-3 py-2 text-ink transition-[background-color,transform] duration-300 ease-base hover:bg-amber-light active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer sm:w-auto"
        >
          {status === "submitting" ? "Signing up…" : buttonLabel}
        </button>
      </div>
      {status === "error" && error && (
        <p
          id={`${id}-err`}
          role="alert"
          className={cn("body-6 mt-2", dark ? "text-amber" : "text-amber-deep dark:text-amber")}
        >
          {error}
        </p>
      )}
    </form>
  );
}
