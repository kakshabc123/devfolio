import type { Resume } from '@/types/resume';
import { visibleSkillCategories, visibleProjects, visibleExperience, visibleEducation, visibleCertifications, formatDateRange } from './shared';

export function MinimalTemplate({ resume }: { resume: Resume }) {
  const { personal } = resume;
  const contact = [personal.email, personal.phone, personal.location, personal.githubUrl, personal.linkedinUrl, personal.portfolioUrl].filter(Boolean);

  return (
    <div className="mx-auto max-w-[720px] bg-white p-12 font-sans text-[12.5px] leading-relaxed text-neutral-900">
      <h1 className="text-xl font-bold tracking-wide">{(personal.name || 'Your Name').toUpperCase()}</h1>
      {personal.title ? <p className="mt-1 text-sm text-neutral-600">{personal.title}</p> : null}
      <p className="mt-2 flex flex-wrap gap-x-3 text-[11px] text-neutral-500">
        {contact.map((c, i) => (
          <span key={i}>{c}</span>
        ))}
      </p>
      <hr className="my-4 border-neutral-200" />

      {resume.summary ? (
        <section className="mb-5">
          <h2 className="mb-2 text-[10px] font-bold uppercase tracking-[0.15em] text-neutral-400">Summary</h2>
          <p>{resume.summary}</p>
        </section>
      ) : null}

      {visibleSkillCategories(resume).length > 0 ? (
        <section className="mb-5">
          <h2 className="mb-2 text-[10px] font-bold uppercase tracking-[0.15em] text-neutral-400">Skills</h2>
          {visibleSkillCategories(resume).map((cat) => (
            <p key={cat.id} className="mb-0.5">
              {cat.name}: {cat.skills.map((s) => s.name).join(', ')}
            </p>
          ))}
        </section>
      ) : null}

      {visibleExperience(resume).length > 0 ? (
        <section className="mb-5">
          <h2 className="mb-2 text-[10px] font-bold uppercase tracking-[0.15em] text-neutral-400">Experience</h2>
          <div className="space-y-3">
            {visibleExperience(resume).map((e) => (
              <div key={e.id}>
                <div className="flex justify-between">
                  <p className="font-semibold">
                    {e.position}
                    {e.company ? `, ${e.company}` : ''}
                  </p>
                  <p className="text-[11px] text-neutral-400">{formatDateRange(e.startDate, e.endDate, e.current)}</p>
                </div>
                {e.description ? <p>{e.description}</p> : null}
                {e.achievements.filter(Boolean).map((a, i) => (
                  <p key={i}>— {a}</p>
                ))}
                {e.technologies.length > 0 ? <p className="text-[11px] text-neutral-400">{e.technologies.join(', ')}</p> : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {visibleProjects(resume).length > 0 ? (
        <section className="mb-5">
          <h2 className="mb-2 text-[10px] font-bold uppercase tracking-[0.15em] text-neutral-400">Projects</h2>
          <div className="space-y-3">
            {visibleProjects(resume).map((p) => (
              <div key={p.id}>
                <p className="font-semibold">{p.name}</p>
                {p.description ? <p>{p.description}</p> : null}
                {p.technologies.length > 0 ? <p className="text-[11px] text-neutral-400">{p.technologies.join(', ')}</p> : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {visibleEducation(resume).length > 0 ? (
        <section className="mb-5">
          <h2 className="mb-2 text-[10px] font-bold uppercase tracking-[0.15em] text-neutral-400">Education</h2>
          <div className="space-y-2">
            {visibleEducation(resume).map((ed) => (
              <div key={ed.id}>
                <div className="flex justify-between">
                  <p className="font-semibold">
                    {ed.degree}
                    {ed.field ? `, ${ed.field}` : ''}
                  </p>
                  <p className="text-[11px] text-neutral-400">{formatDateRange(ed.startDate, ed.endDate, false)}</p>
                </div>
                <p className="text-[11px] text-neutral-400">{ed.institution}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {visibleCertifications(resume).length > 0 ? (
        <section>
          <h2 className="mb-2 text-[10px] font-bold uppercase tracking-[0.15em] text-neutral-400">Certifications</h2>
          {visibleCertifications(resume).map((c) => (
            <p key={c.id}>
              {c.name} — {c.issuer} {c.date ? `(${c.date})` : ''}
            </p>
          ))}
        </section>
      ) : null}
    </div>
  );
}
