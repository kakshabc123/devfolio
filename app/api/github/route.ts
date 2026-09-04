import { NextRequest, NextResponse } from 'next/server';
import {
  fetchGithubProfile,
  fetchGithubRepos,
  fetchRepoLanguages,
  fetchReadme,
  fetchPackageFiles,
  toGithubRepo,
  GithubApiError
} from '@/lib/github/client';
import { githubUsernameSchema } from '@/lib/validation/schema';
import type { GithubRepo } from '@/types/resume';

export const runtime = 'nodejs';

// How many of the most-recently-updated repos get the expensive
// deep analysis (languages + README + dependency files). The rest
// are still listed, just without deep tech detection, to keep the
// import fast and stay well within GitHub's unauthenticated rate limit.
const DEEP_ANALYSIS_LIMIT = 30;

export async function POST(req: NextRequest) {
  let body: { username?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = githubUsernameSchema.safeParse(body.username ?? '');
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid username.' }, { status: 400 });
  }
  const username = parsed.data;

  try {
    const [profile, rawRepos] = await Promise.all([fetchGithubProfile(username), fetchGithubRepos(username)]);

    const nonForks = rawRepos.filter((r) => !r.fork && !r.archived);
    const toDeepAnalyze = nonForks.slice(0, DEEP_ANALYSIS_LIMIT);
    const rest = nonForks.slice(DEEP_ANALYSIS_LIMIT);

    const deepRepos: GithubRepo[] = await Promise.all(
      toDeepAnalyze.map(async (raw) => {
        const [languages, readme, packageFiles] = await Promise.all([
          fetchRepoLanguages(raw.full_name),
          fetchReadme(raw.full_name),
          fetchPackageFiles(raw.full_name)
        ]);
        return toGithubRepo(raw, languages, readme, packageFiles);
      })
    );

    const shallowRepos: GithubRepo[] = rest.map((raw) =>
      toGithubRepo(raw, raw.language ? { [raw.language]: 1 } : {}, null, [])
    );

    if (nonForks.length === 0) {
      return NextResponse.json({
        profile,
        repos: [],
        notice: 'This GitHub account has no public, non-fork repositories to analyze yet. You can still add projects manually.'
      });
    }

    return NextResponse.json({ profile, repos: [...deepRepos, ...shallowRepos] });
  } catch (err) {
    if (err instanceof GithubApiError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error('GitHub import failed', err);
    return NextResponse.json({ error: 'Unexpected error while importing from GitHub.' }, { status: 500 });
  }
}
