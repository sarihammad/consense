import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { SignIn } from "@clerk/nextjs";
import { clerkConfigured } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign in — Consense",
  robots: { index: false },
};

export default function SignInPage() {
  // No ClerkProvider is mounted (see layout.tsx) unless Clerk is configured,
  // and <SignIn/> throws without one — bounce home rather than crash.
  if (!clerkConfigured()) redirect("/");
  return (
    <div className="flex justify-center pt-16">
      <SignIn
        appearance={{
          elements: {
            card: "bg-ink-soft border border-ink-line shadow-card",
            headerTitle: "text-slate-100",
            headerSubtitle: "text-slate-400",
          },
        }}
      />
    </div>
  );
}
