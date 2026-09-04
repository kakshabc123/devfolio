import { NextRequest, NextResponse } from 'next/server';
import {
  generateSummary,
  generateProjectDescription,
  generateExperienceBullets,
  suggestImprovements,
  OllamaError
} from '@/lib/ollama/client';

export const runtime = 'nodejs';

type AiAction = 'summary' | 'project-description' | 'experience-bullets' | 'suggest-improvements';

interface AiRequestBody {
  action: AiAction;
  payload: unknown;
}

export async function POST(req: NextRequest) {
  let body: AiRequestBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  try {
    switch (body.action) {
      case 'summary': {
        const p = body.payload as { title: string; yearsOfExperience?: string; topSkills: string[]; notableProjects: string[] };
        const result = await generateSummary(p);
        return NextResponse.json({ result });
      }
      case 'project-description': {
        const p = body.payload as { name: string; rawDescription: string; technologies: string[] };
        const result = await generateProjectDescription(p);
        return NextResponse.json({ result });
      }
      case 'experience-bullets': {
        const p = body.payload as { position: string; company: string; rawDescription: string; technologies: string[] };
        const result = await generateExperienceBullets(p);
        return NextResponse.json({ result });
      }
      case 'suggest-improvements': {
        const p = body.payload as { resumeText: string };
        const result = await suggestImprovements(p.resumeText);
        return NextResponse.json({ result });
      }
      default:
        return NextResponse.json({ error: 'Unknown AI action.' }, { status: 400 });
    }
  } catch (err) {
    if (err instanceof OllamaError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    console.error('AI generation failed', err);
    return NextResponse.json({ error: 'Unexpected error generating AI content.' }, { status: 500 });
  }
}
