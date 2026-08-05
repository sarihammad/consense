import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { SignUp } from "@clerk/nextjs";
import { clerkConfigured } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign up — Consense",
  robots: { index: false },
};

export default function SignUpPage() {
  if (!clerkConfigured()) redirect("/");
  return (
    <div className="flex justify-center pt-16">
      <SignUp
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
