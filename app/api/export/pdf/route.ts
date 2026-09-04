import { NextRequest, NextResponse } from 'next/server';
import { renderToBuffer } from '@react-pdf/renderer';
import { resumeSchema } from '@/lib/validation/schema';
import { documentForTemplate } from '@/lib/pdf/documents';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = resumeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Resume data failed validation.', details: parsed.error.issues }, { status: 400 });
  }

  try {
    const buffer = await renderToBuffer(documentForTemplate(parsed.data));
    const filename = `${(parsed.data.personal.name || 'resume').replace(/\s+/g, '_').toLowerCase()}_resume.pdf`;
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`
      }
    });
  } catch (err) {
    console.error('PDF generation failed', err);
    return NextResponse.json({ error: 'Failed to generate PDF.' }, { status: 500 });
  }
}
