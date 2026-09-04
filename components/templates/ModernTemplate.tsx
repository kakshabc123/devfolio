import type { Resume } from '@/types/resume';
import { visibleSkillCategories, visibleProjects, visibleExperience, visibleEducation, visibleCertifications, formatDateRange } from './shared';

export function ModernTemplate({ resume }: { resume: Resume }) {
  const { personal } = resume;
  const accent = resume.settings.accentColor || '#2563eb';
  const contact = [personal.email, personal.phone, personal.location, personal.githubUrl, personal.linkedinUrl, personal.portfolioUrl].filter(Boolean);

  return (
    <div className="mx-auto max-w-[720px] bg-white p-9 font-sans text-[13px] leading-snug text-neutral-900">
      <div style={{ borderLeft: `4px solid ${accent}` }} className="pl-4">
        <h1 className="text-3xl font-bold tracking-tight">{personal.name || 'Your Name'}</h1>
        {personal.title ? (
          <p className="mt-1 text-sm font-semibold" style={{ color: accent }}>
            {personal.title}
          </p>
        ) : null}
        <p className="mt-1.5 flex flex-wrap gap-x-3 text-xs text-neutral-600">
          {contact.map((c, i) => (
            <span key={i}>{c}</span>
          ))}
        </p>
      </div>

      {resume.summary ? (
        <section className="mt-5">
          <h2 className="text-xs font-bold uppercase tracking-wider" style={{ color: accent }}>
            Summary
          </h2>
          <p className="mt-1.5">{resume.summary}</p>
        </section>
      ) : null}

      {visibleSkillCategories(resume).length > 0 ? (
        <section className="mt-5">
          <h2 className="text-xs font-bold uppercase tracking-wider" style={{ color: accent }}>
            Technical Skills
          </h2>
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

      {visibleProjects(resume).length > 0 ? (
        <section className="mt-5">
          <h2 className="text-xs font-bold uppercase tracking-wider" style={{ color: accent }}>
            Projects
          </h2>
          <div className="mt-1.5 space-y-3">
            {visibleProjects(resume).map((p) => (
              <div key={p.id}>
                <div className="flex justify-between">
                  <p className="font-semibold">{p.name}</p>
                  {p.githubUrl ? (
                    <p className="text-xs" style={{ color: accent }}>
                      {p.githubUrl.replace(/^https?:\/\//, '')}
                    </p>
                  ) : null}
                </div>
                {p.description ? <p className="mt-0.5">{p.description}</p> : null}
                {p.highlights.filter(Boolean).map((h, i) => (
                  <p key={i} className="ml-3 before:mr-1.5 before:content-['▸']">
                    {h}
                  </p>
                ))}
                {p.technologies.length > 0 ? (
                  <p className="mt-1 text-xs font-medium" style={{ color: accent }}>
                    {p.technologies.join('  ·  ')}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {visibleExperience(resume).length > 0 ? (
        <section className="mt-5">
          <h2 className="text-xs font-bold uppercase tracking-wider" style={{ color: accent }}>
            Experience
          </h2>
          <div className="mt-1.5 space-y-3">
            {visibleExperience(resume).map((e) => (
              <div key={e.id}>
                <div className="flex justify-between">
                  <p className="font-semibold">
                    {e.position}
                    {e.company ? ` — ${e.company}` : ''}
                  </p>
                  <p className="text-xs text-neutral-500">{formatDateRange(e.startDate, e.endDate, e.current)}</p>
                </div>
                {e.location ? <p className="text-xs text-neutral-500">{e.location}</p> : null}
                {e.description ? <p className="mt-0.5">{e.description}</p> : null}
                {e.achievements.filter(Boolean).map((a, i) => (
                  <p key={i} className="ml-3 before:mr-1.5 before:content-['▸']">
                    {a}
                  </p>
                ))}
                {e.technologies.length > 0 ? (
                  <p className="mt-1 text-xs font-medium" style={{ color: accent }}>
                    {e.technologies.join('  ·  ')}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {visibleEducation(resume).length > 0 ? (
        <section className="mt-5">
          <h2 className="text-xs font-bold uppercase tracking-wider" style={{ color: accent }}>
            Education
          </h2>
          <div className="mt-1.5 space-y-2">
            {visibleEducation(resume).map((ed) => (
              <div key={ed.id}>
                <div className="flex justify-between">
                  <p className="font-semibold">
                    {ed.degree}
                    {ed.field ? `, ${ed.field}` : ''}
                  </p>
                  <p className="text-xs text-neutral-500">{formatDateRange(ed.startDate, ed.endDate, false)}</p>
                </div>
                <p className="text-xs text-neutral-500">{ed.institution}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {visibleCertifications(resume).length > 0 ? (
        <section className="mt-5">
          <h2 className="text-xs font-bold uppercase tracking-wider" style={{ color: accent }}>
            Certifications
          </h2>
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
    </div>
  );
}
