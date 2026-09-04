import type { Resume } from '@/types/resume';
import { visibleSkillCategories, visibleProjects, visibleExperience, visibleEducation, visibleCertifications, formatDateRange } from './shared';

export function ClassicTemplate({ resume }: { resume: Resume }) {
  const { personal } = resume;
  const contact = [personal.email, personal.phone, personal.location, personal.githubUrl, personal.linkedinUrl, personal.portfolioUrl].filter(Boolean);

  return (
    <div className="mx-auto max-w-[720px] bg-white p-10 font-serif text-[13px] leading-snug text-neutral-900">
      <h1 className="text-2xl font-bold">{personal.name || 'Your Name'}</h1>
      {personal.title ? <p className="text-sm text-neutral-700">{personal.title}</p> : null}
      <p className="mt-1 flex flex-wrap gap-x-2 text-xs text-neutral-600">
        {contact.map((c, i) => (
          <span key={i}>
            {c}
            {i < contact.length - 1 ? ' •' : ''}
          </span>
        ))}
      </p>

      {resume.summary ? (
        <section className="mt-4">
          <h2 className="border-b border-neutral-400 pb-0.5 text-xs font-bold uppercase tracking-wide">Summary</h2>
          <p className="mt-1.5">{resume.summary}</p>
        </section>
      ) : null}

      {visibleSkillCategories(resume).length > 0 ? (
        <section className="mt-4">
          <h2 className="border-b border-neutral-400 pb-0.5 text-xs font-bold uppercase tracking-wide">Technical Skills</h2>
          <div className="mt-1.5 space-y-0.5">
            {visibleSkillCategories(resume).map((cat) => (
              <p key={cat.id}>
                <span className="font-semibold">{cat.name}: </span>
                {cat.skills.map((s) => s.name).join(', ')}
              </p>
            ))}
          </div>
        </section>
      ) : null}

      {visibleExperience(resume).length > 0 ? (
        <section className="mt-4">
          <h2 className="border-b border-neutral-400 pb-0.5 text-xs font-bold uppercase tracking-wide">Experience</h2>
          <div className="mt-1.5 space-y-3">
            {visibleExperience(resume).map((e) => (
              <div key={e.id}>
                <div className="flex justify-between">
                  <p className="font-semibold">
                    {e.position}
                    {e.company ? ` — ${e.company}` : ''}
                  </p>
                  <p className="text-xs text-neutral-600">{formatDateRange(e.startDate, e.endDate, e.current)}</p>
                </div>
                {e.location ? <p className="text-xs text-neutral-600">{e.location}</p> : null}
                {e.description ? <p className="mt-0.5">{e.description}</p> : null}
                {e.achievements.filter(Boolean).length > 0 ? (
                  <ul className="ml-4 list-disc">
                    {e.achievements.filter(Boolean).map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                ) : null}
                {e.technologies.length > 0 ? <p className="mt-0.5 text-xs text-neutral-600">Technologies: {e.technologies.join(', ')}</p> : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {visibleProjects(resume).length > 0 ? (
        <section className="mt-4">
          <h2 className="border-b border-neutral-400 pb-0.5 text-xs font-bold uppercase tracking-wide">Projects</h2>
          <div className="mt-1.5 space-y-3">
            {visibleProjects(resume).map((p) => (
              <div key={p.id}>
                <div className="flex justify-between">
                  <p className="font-semibold">{p.name}</p>
                  {p.githubUrl ? <p className="text-xs text-blue-700">{p.githubUrl.replace(/^https?:\/\//, '')}</p> : null}
                </div>
                {p.description ? <p className="mt-0.5">{p.description}</p> : null}
                {p.highlights.filter(Boolean).length > 0 ? (
                  <ul className="ml-4 list-disc">
                    {p.highlights.filter(Boolean).map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                ) : null}
                {p.technologies.length > 0 ? <p className="mt-0.5 text-xs text-neutral-600">Technologies: {p.technologies.join(', ')}</p> : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {visibleEducation(resume).length > 0 ? (
        <section className="mt-4">
          <h2 className="border-b border-neutral-400 pb-0.5 text-xs font-bold uppercase tracking-wide">Education</h2>
          <div className="mt-1.5 space-y-2">
            {visibleEducation(resume).map((ed) => (
              <div key={ed.id}>
                <div className="flex justify-between">
                  <p className="font-semibold">
                    {ed.degree}
                    {ed.field ? `, ${ed.field}` : ''}
                  </p>
                  <p className="text-xs text-neutral-600">{formatDateRange(ed.startDate, ed.endDate, false)}</p>
                </div>
                <p className="text-xs text-neutral-600">
                  {ed.institution}
                  {ed.gpa ? ` • GPA: ${ed.gpa}` : ''}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {visibleCertifications(resume).length > 0 ? (
        <section className="mt-4">
          <h2 className="border-b border-neutral-400 pb-0.5 text-xs font-bold uppercase tracking-wide">Certifications</h2>
          <div className="mt-1.5 space-y-0.5">
            {visibleCertifications(resume).map((c) => (
              <p key={c.id}>
                {c.name}
                {c.issuer ? ` — ${c.issuer}` : ''}
                {c.date ? ` (${c.date})` : ''}
              </p>
            ))}
          </div>
        </section>
      ) : null}

      {resume.achievements.filter(Boolean).length > 0 ? (
        <section className="mt-4">
          <h2 className="border-b border-neutral-400 pb-0.5 text-xs font-bold uppercase tracking-wide">Achievements</h2>
          <ul className="ml-4 mt-1.5 list-disc">
            {resume.achievements.filter(Boolean).map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
