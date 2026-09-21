import { redirect } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { SignIn } from "@clerk/nextjs";
import { Wordmark } from "@/components/Wordmark";
import { clerkConfigured } from "@/lib/auth";
import { clerkAppearance } from "@/lib/clerkAppearance";

export const metadata: Metadata = {
  title: "Sign in · Consense",
  robots: { index: false },
};

export default function SignInPage() {
  // No ClerkProvider is mounted (see layout.tsx) unless Clerk is configured,
  // and <SignIn/> throws without one — bounce home rather than crash.
  if (!clerkConfigured()) redirect("/");
  return (
    <div className="flex flex-col items-center pb-16 pt-[8vh]">
      <Link href="/" className="mb-8">
        <Wordmark size={24} className="text-[15px] font-semibold tracking-tight text-slate-800 dark:text-slate-200" />
      </Link>
      <div className="w-full max-w-[400px]">
        <SignIn appearance={clerkAppearance} />
      </div>
    </div>
  );
}
