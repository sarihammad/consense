import type { Appearance } from "@clerk/types";

/**
 * Shared across the ClerkProvider (layout.tsx — covers UserButton's popover)
 * and the dedicated /sign-in, /sign-up pages, so every Clerk-rendered surface
 * matches the rest of the app instead of Clerk's generic default theme.
 * Colors/radii pulled straight from tailwind.config.ts, not eyeballed.
 */
export const clerkAppearance: Appearance = {
  variables: {
    colorPrimary: "#6d5efc",
    colorBackground: "#0f1219",
    colorInputBackground: "#141824",
    colorInputText: "#e7e9ee",
    colorText: "#e7e9ee",
    colorTextSecondary: "#94a3b8",
    colorTextOnPrimaryBackground: "#ffffff",
    colorDanger: "#fca5a5",
    colorNeutral: "#94a3b8",
    borderRadius: "0.75rem",
    fontFamily: "var(--font-sans)",
  },
  elements: {
    rootBox: "w-full",
    card: "w-full bg-ink-soft/90 backdrop-blur-sm border border-ink-line shadow-card rounded-2xl",
    headerTitle: "text-slate-100 font-semibold",
    headerSubtitle: "text-slate-400",
    socialButtonsBlockButton: "border border-ink-line rounded-xl",
    dividerLine: "bg-ink-line",
    dividerText: "text-slate-500",
    formFieldLabel: "text-slate-400",
    formFieldInput:
      "bg-ink-raised/60 border border-ink-line text-slate-100 rounded-xl focus:border-brand/50",
    formButtonPrimary:
      "bg-brand hover:bg-brand-soft transition-colors rounded-xl normal-case font-medium shadow-none",
    footer: "bg-transparent",
    footerActionText: "text-slate-500",
    footerActionLink: "text-brand-soft hover:underline",
    identityPreviewText: "text-slate-300",
    identityPreviewEditButtonIcon: "text-brand-soft",
    formFieldInputShowPasswordButton: "text-slate-500",
    formResendCodeLink: "text-brand-soft",
    otpCodeFieldInput: "bg-ink-raised border border-ink-line text-slate-100 rounded-xl",
    formFieldAction: "text-brand-soft",
    alternativeMethodsBlockButton: "border border-ink-line text-slate-300 rounded-xl",
    badge: "bg-brand/15 text-brand-soft",
  },
};
