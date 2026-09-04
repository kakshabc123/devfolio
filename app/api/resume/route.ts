import { NextRequest, NextResponse } from 'next/server';
import { resumeSchema } from '@/lib/validation/schema';

export const runtime = 'nodejs';

// Validates an imported resume JSON file server-side before the client
// loads it into the store. Pure validation endpoint — no persistence
// happens on the server; DevFolio's data lives in the browser.
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'That file is not valid JSON.' }, { status: 400 });
  }

  const parsed = resumeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'That JSON does not match the DevFolio resume schema.', details: parsed.error.issues.slice(0, 5) },
      { status: 400 }
    );
  }

  return NextResponse.json({ resume: parsed.data });
}
