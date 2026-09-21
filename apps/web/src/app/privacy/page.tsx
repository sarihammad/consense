import type { Metadata } from "next";
import { BackLink } from "@/components/BackLink";

export const metadata: Metadata = {
  title: "Privacy Policy · Consense",
  description: "What Consense collects, why, and who it's shared with.",
};

const UPDATED = "August 2026";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</h2>
      <div className="mt-2 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <div className="pt-8 pb-16">
      <BackLink href="/" label="Consense" />
      <h1 className="text-2xl font-semibold tracking-tight">Privacy Policy</h1>
      <p className="mt-1 text-xs text-slate-400 dark:text-slate-600">Last updated {UPDATED}</p>
      <p className="mt-4 max-w-prose text-sm leading-relaxed text-slate-600 dark:text-slate-400">
        This describes what Consense (&ldquo;we,&rdquo; &ldquo;us&rdquo;) collects when you use the
        web app or mobile app, why, and who it&apos;s shared with. It&apos;s written to describe
        exactly what the product does: no boilerplate about data we don&apos;t actually collect.
      </p>

      <Section title="What we collect">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong className="text-slate-700 dark:text-slate-300">Account info</strong>: if you sign in, your email
            address, via our authentication provider (Clerk). If you don&apos;t sign in, we assign
            an anonymous session identifier instead; no email or identity is attached to it.
          </li>
          <li>
            <strong className="text-slate-700 dark:text-slate-300">Your questions and the resulting answers</strong>:
            what you ask, which mode and models you used, and the verdict generated, so your
            history and shared links work.
          </li>
          <li>
            <strong className="text-slate-700 dark:text-slate-300">Images you attach to a question</strong> (Pro
            only): stored privately to generate that verdict, then automatically deleted a few
            days later — see &ldquo;How long we keep it&rdquo; below. We don&apos;t build any
            history or gallery of images you&apos;ve uploaded.
          </li>
          <li>
            <strong className="text-slate-700 dark:text-slate-300">Outcome feedback</strong>: if you tell us how a
            decision turned out (&ldquo;worked out / mixed / didn&apos;t&rdquo;), we store that
            against the run. This is optional and only used to improve confidence calibration.
          </li>
          <li>
            <strong className="text-slate-700 dark:text-slate-300">Basic usage events</strong>: things like when a
            session starts, which mode gets used, or whether a verdict was shared. Tied to your
            account or anonymous session id, used only to understand product usage, never sold,
            never shared with advertisers.
          </li>
          <li>
            <strong className="text-slate-700 dark:text-slate-300">Newsletter email</strong>: if you
            subscribe to the weekly decision breakdown, your email address, stored with our email
            provider (Resend) until you unsubscribe.
          </li>
          <li>
            <strong className="text-slate-700 dark:text-slate-300">Subscription status</strong>: which tier
            you&apos;re on and whether it&apos;s active. We do not receive or store your card
            number or payment details; those go directly to Stripe, or to Apple/Google via
            RevenueCat on mobile.
          </li>
        </ul>
      </Section>

      <Section title="Who your data is shared with, and why">
        <p>
          Consense&apos;s entire product is built on sending your question to multiple AI models
          and synthesizing their answers, which necessarily means your question text — and any
          image you attach to it — is sent to whichever providers are on the panel for that
          request:
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>OpenAI, Anthropic, Google, and/or DeepSeek: to generate each model&apos;s answer.</li>
          <li>Clerk: authentication, if you sign in.</li>
          <li>Stripe: payment processing for web subscriptions.</li>
          <li>RevenueCat, Apple, and Google: payment processing for mobile subscriptions.</li>
          <li>Resend: sends our newsletter, if you subscribe.</li>
          <li>Neon: our database host, where the data described above is stored.</li>
          <li>Vercel: hosts the application itself, and stores any images you attach (Vercel Blob).</li>
        </ul>
        <p>
          None of these providers receive more than what they need to do their specific job.
          Model providers see your question text, not your email or account identity. We do not
          sell your data to anyone, and we do not share it with advertisers.
        </p>
      </Section>

      <Section title="Cookies">
        <p>
          We use one strictly-necessary session cookie: either your anonymous session id or
          Clerk&apos;s own sign-in session cookie. There are no third-party advertising or
          tracking cookies.
        </p>
      </Section>

      <Section title="How long we keep it, and deleting your data">
        <p>
          We keep your data for as long as your account is active. Deleting your account (from
          the app, or by contacting us) removes your data from our database. If you never signed
          in, clearing your cookies ends that anonymous session; nothing further to delete, since
          nothing was tied to an identity.
        </p>
        <p className="mt-3">
          Images you attach to a question are the one exception: they&apos;re deleted
          automatically within 2 days regardless of account status, since we don&apos;t use them
          for anything past generating that one verdict.
        </p>
      </Section>

      <Section title="Children">
        <p>Consense isn&apos;t intended for, and shouldn&apos;t be used by, anyone under 13.</p>
      </Section>

      <Section title="Changes to this policy">
        <p>
          If this changes in a way that matters, we&apos;ll update the date at the top of this
          page. Continued use after a change means you accept the update.
        </p>
      </Section>

      <Section title="Contact">
        <p>
          Questions about this policy or your data:{" "}
          <a href="mailto:privacy@consense.pro" className="text-brand-text dark:text-brand-soft hover:underline">
            privacy@consense.pro
          </a>
        </p>
      </Section>
    </div>
  );
}
