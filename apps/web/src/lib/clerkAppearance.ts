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
    colorBackground: "#ffffff",
    colorInputBackground: "#f2f1f9",
    colorInputText: "#14141f",
    colorText: "#14141f",
    colorTextSecondary: "#6b6b7c",
    colorTextOnPrimaryBackground: "#ffffff",
    colorDanger: "#e0405f",
    colorNeutral: "#6b6b7c",
    borderRadius: "0.75rem",
    fontFamily: "var(--font-sans)",
  },
  elements: {
    rootBox: "w-full",
    card: "w-full bg-ink-soft/90 backdrop-blur-sm border border-ink-line shadow-card rounded-2xl",
    headerTitle: "text-slate-900 font-semibold",
    headerSubtitle: "text-slate-600",
    socialButtonsBlockButton: "border border-ink-line rounded-xl",
    dividerLine: "bg-ink-line",
    dividerText: "text-slate-500",
    formFieldLabel: "text-slate-600",
    formFieldInput:
      "bg-ink-raised/60 border border-ink-line text-slate-900 rounded-xl focus:border-brand/50",
    formButtonPrimary:
      "bg-brand hover:bg-brand-deep transition-colors rounded-xl normal-case font-medium shadow-none",
    footer: "bg-transparent",
    footerActionText: "text-slate-500",
    footerActionLink: "text-brand-text hover:underline",
    identityPreviewText: "text-slate-700",
    identityPreviewEditButtonIcon: "text-brand-text",
    formFieldInputShowPasswordButton: "text-slate-500",
    formResendCodeLink: "text-brand-text",
    otpCodeFieldInput: "bg-ink-raised border border-ink-line text-slate-900 rounded-xl",
    formFieldAction: "text-brand-text",
    alternativeMethodsBlockButton: "border border-ink-line text-slate-700 rounded-xl",
    badge: "bg-brand/15 text-brand-text",
  },
};
