export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Temporary diagnostic route — lists current Gemini models. Removed after use. */
export async function GET(): Promise<Response> {
  const key = process.env.GOOGLE_API_KEY;
  if (!key) return Response.json({ error: "no key" }, { status: 500 });
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`);
  const data = await res.json();
  const models = (data.models ?? [])
    .filter((m: { supportedGenerationMethods?: string[] }) =>
      m.supportedGenerationMethods?.includes("generateContent")
    )
    .map((m: { name: string }) => m.name);
  return Response.json({ models });
}
