// Client for a local Ollama instance. Ollama is the default (and only)
// AI provider — no OpenAI API key is required or supported.
//
// Architecture rule: Ollama is used exclusively to turn ALREADY-VERIFIED
// structured data (from lib/github/analyze.ts or user-entered fields)
// into professional resume prose. It is never asked to invent
// technologies, companies, titles, metrics, or dates — every prompt
// below explicitly instructs the model to use only the supplied facts.

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'qwen2.5:7b';

export class OllamaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OllamaError';
  }
}

const GUARDRAIL = `You are a resume writing assistant. Rewrite ONLY the information given to you into
clear, professional, ATS-friendly resume language. Rules you must always follow:
- Never invent technologies, companies, job titles, metrics, dates, achievements, or responsibilities.
- Never add a fact that was not present in the input.
- If the input is sparse, produce a shorter but still accurate result rather than padding with invented details.
- Use strong action verbs and concise phrasing.
- Return plain text only, no markdown, no explanations, no preamble.`;

async function callOllama(prompt: string, system: string = GUARDRAIL): Promise<string> {
  let res: Response;
  try {
    res = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        system,
        prompt,
        stream: false,
        options: { temperature: 0.4 }
      })
    });
  } catch {
    throw new OllamaError(
      `Could not reach Ollama at ${OLLAMA_BASE_URL}. Make sure Ollama is installed and running (\`ollama serve\`) and that the model "${OLLAMA_MODEL}" is pulled (\`ollama pull ${OLLAMA_MODEL}\`).`
    );
  }
  if (!res.ok) {
    throw new OllamaError(`Ollama returned an error (${res.status}). Is the model "${OLLAMA_MODEL}" pulled?`);
  }
  const data = await res.json();
  return (data.response || '').trim();
}

export async function generateSummary(input: {
  title: string;
  yearsOfExperience?: string;
  topSkills: string[];
  notableProjects: string[];
}): Promise<string> {
  const prompt = `Write a 2-3 sentence professional resume summary using ONLY these facts:
Title: ${input.title || 'Software Developer'}
${input.yearsOfExperience ? `Experience: ${input.yearsOfExperience}` : ''}
Top skills (use a relevant subset, do not add others): ${input.topSkills.join(', ')}
Notable projects (reference only if it reads naturally): ${input.notableProjects.join(', ')}`;
  return callOllama(prompt);
}

export async function generateProjectDescription(input: {
  name: string;
  rawDescription: string;
  technologies: string[];
}): Promise<string> {
  const prompt = `Rewrite this project description for a resume, in 1-2 sentences. Use ONLY the facts given —
do not add technologies or capabilities not listed.
Project name: ${input.name}
Original description: ${input.rawDescription || '(none provided)'}
Technologies actually used: ${input.technologies.join(', ')}`;
  return callOllama(prompt);
}

export async function generateExperienceBullets(input: {
  position: string;
  company: string;
  rawDescription: string;
  technologies: string[];
}): Promise<string[]> {
  const prompt = `Turn this into 2-4 resume bullet points, each starting with a strong action verb.
Use ONLY facts explicitly given below — never invent metrics, outcomes, or responsibilities.
Position: ${input.position}
Company: ${input.company}
Notes provided by the user: ${input.rawDescription || '(none provided)'}
Technologies used: ${input.technologies.join(', ')}
Return each bullet on its own line, with no numbering or bullet characters.`;
  const text = await callOllama(prompt);
  return text
    .split('\n')
    .map((l) => l.replace(/^[-*•\d.]+\s*/, '').trim())
    .filter(Boolean);
}

export async function suggestImprovements(resumeText: string): Promise<string[]> {
  const prompt = `Here is a plain-text dump of a resume's content. Suggest up to 5 concrete, specific
wording improvements (not new facts) as short bullet lines. Do not suggest adding information
that isn't implied by the text.

RESUME TEXT:
${resumeText.slice(0, 6000)}`;
  const text = await callOllama(prompt);
  return text
    .split('\n')
    .map((l) => l.replace(/^[-*•\d.]+\s*/, '').trim())
    .filter(Boolean)
    .slice(0, 5);
}
