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

export async function POST(req: Request): Promise<Response> {
  const key = process.env.GOOGLE_API_KEY;
  const { model } = (await req.json().catch(() => ({}))) as { model?: string };
  if (!key || !model) return Response.json({ error: "missing key or model" }, { status: 400 });
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: "Say OK." }] }] }),
    }
  );
  const data = await res.json();
  return Response.json({ status: res.status, data });
}
