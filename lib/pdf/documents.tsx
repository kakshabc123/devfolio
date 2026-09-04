// Server-side PDF document definitions built with @react-pdf/renderer.
// These render real, selectable text (not a screenshot) and are kept
// deliberately close in structure to the on-screen preview templates
// in components/templates/, but use @react-pdf/renderer primitives
// since it has its own layout engine (not react-dom).

import React from 'react';
import { Document, Page, Text, View, Link, StyleSheet, Font } from '@react-pdf/renderer';
import type { Resume } from '@/types/resume';

function pageSizeFor(size: Resume['settings']['pageSize']) {
  return size === 'Letter' ? 'LETTER' : 'A4';
}

function visibleSkills(resume: Resume) {
  return resume.skills
    .map((c) => ({ ...c, skills: c.skills.filter((s) => !s.hidden) }))
    .filter((c) => c.skills.length > 0);
}

function visibleProjects(resume: Resume) {
  return resume.projects.filter((p) => p.selected && !p.hidden);
}

function visibleExperience(resume: Resume) {
  return resume.experience.filter((e) => !e.hidden);
}

function visibleEducation(resume: Resume) {
  return resume.education.filter((e) => !e.hidden);
}

function visibleCertifications(resume: Resume) {
  return resume.certifications.filter((c) => !c.hidden);
}

function dateRange(start: string, end: string, current: boolean) {
  if (!start && !end) return '';
  return `${start} — ${current ? 'Present' : end || 'Present'}`;
}

// ---------------- Classic (single column, ATS-first) ----------------

const classicStyles = StyleSheet.create({
  page: { padding: 40, fontSize: 10, fontFamily: 'Helvetica', color: '#111111' },
  name: { fontSize: 20, fontFamily: 'Helvetica-Bold', marginBottom: 2 },
  title: { fontSize: 12, color: '#333333', marginBottom: 6 },
  contactRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12, fontSize: 9, color: '#333333' },
  sectionHeading: {
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    textTransform: 'uppercase',
    borderBottom: '1px solid #999999',
    paddingBottom: 2,
    marginTop: 12,
    marginBottom: 6,
    letterSpacing: 1
  },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 1 },
  itemTitle: { fontFamily: 'Helvetica-Bold', fontSize: 10.5 },
  itemSubtitle: { fontSize: 9.5, color: '#333333', marginBottom: 2 },
  itemMeta: { fontSize: 9, color: '#555555' },
  bullet: { flexDirection: 'row', marginBottom: 2 },
  bulletDot: { width: 10 },
  bulletText: { flex: 1, fontSize: 9.5, lineHeight: 1.35 },
  techLine: { fontSize: 9, color: '#444444', marginTop: 2 },
  skillCategory: { fontSize: 9.5, marginBottom: 3 },
  skillCategoryName: { fontFamily: 'Helvetica-Bold' }
});

function ClassicDocument({ resume }: { resume: Resume }) {
  const { personal } = resume;
  const contact = [personal.email, personal.phone, personal.location, personal.githubUrl, personal.linkedinUrl, personal.portfolioUrl].filter(
    Boolean
  );

  return (
    <Document title={`${personal.name || 'Resume'} - Resume`}>
      <Page size={pageSizeFor(resume.settings.pageSize)} style={classicStyles.page} wrap>
        <Text style={classicStyles.name}>{personal.name || 'Your Name'}</Text>
        {personal.title ? <Text style={classicStyles.title}>{personal.title}</Text> : null}
        <View style={classicStyles.contactRow}>
          {contact.map((c, i) => (
            <Text key={i}>{c}{i < contact.length - 1 ? '  •  ' : ''}</Text>
          ))}
        </View>

        {resume.summary ? (
          <View>
            <Text style={classicStyles.sectionHeading}>Summary</Text>
            <Text style={classicStyles.bulletText}>{resume.summary}</Text>
          </View>
        ) : null}

        {visibleSkills(resume).length > 0 ? (
          <View>
            <Text style={classicStyles.sectionHeading}>Technical Skills</Text>
            {visibleSkills(resume).map((cat) => (
              <Text key={cat.id} style={classicStyles.skillCategory}>
                <Text style={classicStyles.skillCategoryName}>{cat.name}: </Text>
                {cat.skills.map((s) => s.name).join(', ')}
              </Text>
            ))}
          </View>
        ) : null}

        {visibleExperience(resume).length > 0 ? (
          <View>
            <Text style={classicStyles.sectionHeading}>Experience</Text>
            {visibleExperience(resume).map((e) => (
              <View key={e.id} style={{ marginBottom: 8 }} wrap={false}>
                <View style={classicStyles.itemHeader}>
                  <Text style={classicStyles.itemTitle}>{e.position}{e.company ? ` — ${e.company}` : ''}</Text>
                  <Text style={classicStyles.itemMeta}>{dateRange(e.startDate, e.endDate, e.current)}</Text>
                </View>
                {e.location ? <Text style={classicStyles.itemSubtitle}>{e.location}</Text> : null}
                {e.description ? <Text style={classicStyles.bulletText}>{e.description}</Text> : null}
                {e.achievements.map((a, i) => (
                  <View style={classicStyles.bullet} key={i}>
                    <Text style={classicStyles.bulletDot}>•</Text>
                    <Text style={classicStyles.bulletText}>{a}</Text>
                  </View>
                ))}
                {e.technologies.length > 0 ? <Text style={classicStyles.techLine}>Technologies: {e.technologies.join(', ')}</Text> : null}
              </View>
            ))}
          </View>
        ) : null}

        {visibleProjects(resume).length > 0 ? (
          <View>
            <Text style={classicStyles.sectionHeading}>Projects</Text>
            {visibleProjects(resume).map((p) => (
              <View key={p.id} style={{ marginBottom: 8 }} wrap={false}>
                <View style={classicStyles.itemHeader}>
                  <Text style={classicStyles.itemTitle}>{p.name}</Text>
                  {p.githubUrl ? (
                    <Link src={p.githubUrl} style={{ fontSize: 9, color: '#2563eb' }}>
                      {p.githubUrl.replace(/^https?:\/\//, '')}
                    </Link>
                  ) : null}
                </View>
                {p.description ? <Text style={classicStyles.bulletText}>{p.description}</Text> : null}
                {p.highlights.map((h, i) => (
                  <View style={classicStyles.bullet} key={i}>
                    <Text style={classicStyles.bulletDot}>•</Text>
                    <Text style={classicStyles.bulletText}>{h}</Text>
                  </View>
                ))}
                {p.technologies.length > 0 ? <Text style={classicStyles.techLine}>Technologies: {p.technologies.join(', ')}</Text> : null}
              </View>
            ))}
          </View>
        ) : null}

        {visibleEducation(resume).length > 0 ? (
          <View>
            <Text style={classicStyles.sectionHeading}>Education</Text>
            {visibleEducation(resume).map((ed) => (
              <View key={ed.id} style={{ marginBottom: 6 }} wrap={false}>
                <View style={classicStyles.itemHeader}>
                  <Text style={classicStyles.itemTitle}>
                    {ed.degree}
                    {ed.field ? `, ${ed.field}` : ''}
                  </Text>
                  <Text style={classicStyles.itemMeta}>{dateRange(ed.startDate, ed.endDate, false)}</Text>
                </View>
                <Text style={classicStyles.itemSubtitle}>
                  {ed.institution}
                  {ed.gpa ? ` • GPA: ${ed.gpa}` : ''}
                </Text>
                {ed.coursework.length > 0 ? <Text style={classicStyles.techLine}>Coursework: {ed.coursework.join(', ')}</Text> : null}
              </View>
            ))}
          </View>
        ) : null}

        {visibleCertifications(resume).length > 0 ? (
          <View>
            <Text style={classicStyles.sectionHeading}>Certifications</Text>
            {visibleCertifications(resume).map((c) => (
              <Text key={c.id} style={classicStyles.bulletText}>
                {c.name}
                {c.issuer ? ` — ${c.issuer}` : ''}
                {c.date ? ` (${c.date})` : ''}
              </Text>
            ))}
          </View>
        ) : null}

        {resume.achievements.length > 0 ? (
          <View>
            <Text style={classicStyles.sectionHeading}>Achievements</Text>
            {resume.achievements.map((a, i) => (
              <View style={classicStyles.bullet} key={i}>
                <Text style={classicStyles.bulletDot}>•</Text>
                <Text style={classicStyles.bulletText}>{a}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </Page>
    </Document>
  );
}

// ---------------- Modern (developer-oriented, accent color) ----------------

function ModernDocument({ resume }: { resume: Resume }) {
  const accent = resume.settings.accentColor || '#2563eb';
  const styles = StyleSheet.create({
    page: { padding: 36, fontSize: 10, fontFamily: 'Helvetica', color: '#111111' },
    header: { borderLeft: `4px solid ${accent}`, paddingLeft: 12, marginBottom: 14 },
    name: { fontSize: 22, fontFamily: 'Helvetica-Bold' },
    title: { fontSize: 12, color: accent, marginTop: 2, fontFamily: 'Helvetica-Bold' },
    contactRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6, fontSize: 9, color: '#444444' },
    sectionHeading: {
      fontSize: 11,
      fontFamily: 'Helvetica-Bold',
      color: accent,
      marginTop: 14,
      marginBottom: 6,
      textTransform: 'uppercase',
      letterSpacing: 1
    },
    itemHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 1 },
    itemTitle: { fontFamily: 'Helvetica-Bold', fontSize: 10.5 },
    itemSubtitle: { fontSize: 9.5, color: '#333333', marginBottom: 2 },
    itemMeta: { fontSize: 9, color: '#666666' },
    bullet: { flexDirection: 'row', marginBottom: 2 },
    bulletDot: { width: 10, color: accent },
    bulletText: { flex: 1, fontSize: 9.5, lineHeight: 1.35 },
    techPill: { fontSize: 8.5, color: accent, marginTop: 3 },
    skillCategory: { fontSize: 9.5, marginBottom: 3 },
    skillCategoryName: { fontFamily: 'Helvetica-Bold' }
  });

  const { personal } = resume;
  const contact = [personal.email, personal.phone, personal.location, personal.githubUrl, personal.linkedinUrl, personal.portfolioUrl].filter(
    Boolean
  );

  return (
    <Document title={`${personal.name || 'Resume'} - Resume`}>
      <Page size={pageSizeFor(resume.settings.pageSize)} style={styles.page} wrap>
        <View style={styles.header}>
          <Text style={styles.name}>{personal.name || 'Your Name'}</Text>
          {personal.title ? <Text style={styles.title}>{personal.title}</Text> : null}
          <View style={styles.contactRow}>
            {contact.map((c, i) => (
              <Text key={i}>{c}{i < contact.length - 1 ? '   ·   ' : ''}</Text>
            ))}
          </View>
        </View>

        {resume.summary ? (
          <View>
            <Text style={styles.sectionHeading}>Summary</Text>
            <Text style={styles.bulletText}>{resume.summary}</Text>
          </View>
        ) : null}

        {visibleSkills(resume).length > 0 ? (
          <View>
            <Text style={styles.sectionHeading}>Technical Skills</Text>
            {visibleSkills(resume).map((cat) => (
              <Text key={cat.id} style={styles.skillCategory}>
                <Text style={styles.skillCategoryName}>{cat.name}: </Text>
                {cat.skills.map((s) => s.name).join(', ')}
              </Text>
            ))}
          </View>
        ) : null}

        {visibleProjects(resume).length > 0 ? (
          <View>
            <Text style={styles.sectionHeading}>Projects</Text>
            {visibleProjects(resume).map((p) => (
              <View key={p.id} style={{ marginBottom: 8 }} wrap={false}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemTitle}>{p.name}</Text>
                  {p.githubUrl ? (
                    <Link src={p.githubUrl} style={{ fontSize: 9, color: accent }}>
                      {p.githubUrl.replace(/^https?:\/\//, '')}
                    </Link>
                  ) : null}
                </View>
                {p.description ? <Text style={styles.bulletText}>{p.description}</Text> : null}
                {p.highlights.map((h, i) => (
                  <View style={styles.bullet} key={i}>
                    <Text style={styles.bulletDot}>▸</Text>
                    <Text style={styles.bulletText}>{h}</Text>
                  </View>
                ))}
                {p.technologies.length > 0 ? <Text style={styles.techPill}>{p.technologies.join('  ·  ')}</Text> : null}
              </View>
            ))}
          </View>
        ) : null}

        {visibleExperience(resume).length > 0 ? (
          <View>
            <Text style={styles.sectionHeading}>Experience</Text>
            {visibleExperience(resume).map((e) => (
              <View key={e.id} style={{ marginBottom: 8 }} wrap={false}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemTitle}>{e.position}{e.company ? ` — ${e.company}` : ''}</Text>
                  <Text style={styles.itemMeta}>{dateRange(e.startDate, e.endDate, e.current)}</Text>
                </View>
                {e.location ? <Text style={styles.itemSubtitle}>{e.location}</Text> : null}
                {e.description ? <Text style={styles.bulletText}>{e.description}</Text> : null}
                {e.achievements.map((a, i) => (
                  <View style={styles.bullet} key={i}>
                    <Text style={styles.bulletDot}>▸</Text>
                    <Text style={styles.bulletText}>{a}</Text>
                  </View>
                ))}
                {e.technologies.length > 0 ? <Text style={styles.techPill}>{e.technologies.join('  ·  ')}</Text> : null}
              </View>
            ))}
          </View>
        ) : null}

        {visibleEducation(resume).length > 0 ? (
          <View>
            <Text style={styles.sectionHeading}>Education</Text>
            {visibleEducation(resume).map((ed) => (
              <View key={ed.id} style={{ marginBottom: 6 }} wrap={false}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemTitle}>
                    {ed.degree}
                    {ed.field ? `, ${ed.field}` : ''}
                  </Text>
                  <Text style={styles.itemMeta}>{dateRange(ed.startDate, ed.endDate, false)}</Text>
                </View>
                <Text style={styles.itemSubtitle}>
                  {ed.institution}
                  {ed.gpa ? ` • GPA: ${ed.gpa}` : ''}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        {visibleCertifications(resume).length > 0 ? (
          <View>
            <Text style={styles.sectionHeading}>Certifications</Text>
            {visibleCertifications(resume).map((c) => (
              <Text key={c.id} style={styles.bulletText}>
                {c.name}
                {c.issuer ? ` — ${c.issuer}` : ''}
                {c.date ? ` (${c.date})` : ''}
              </Text>
            ))}
          </View>
        ) : null}

        {resume.achievements.length > 0 ? (
          <View>
            <Text style={styles.sectionHeading}>Achievements</Text>
            {resume.achievements.map((a, i) => (
              <View style={styles.bullet} key={i}>
                <Text style={styles.bulletDot}>▸</Text>
                <Text style={styles.bulletText}>{a}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </Page>
    </Document>
  );
}

// ---------------- Minimal (typography-forward) ----------------

function MinimalDocument({ resume }: { resume: Resume }) {
  const styles = StyleSheet.create({
    page: { padding: 48, fontSize: 10, fontFamily: 'Helvetica', color: '#1a1a1a' },
    name: { fontSize: 18, fontFamily: 'Helvetica-Bold', letterSpacing: 0.5 },
    title: { fontSize: 10.5, color: '#555555', marginTop: 3 },
    contactRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8, fontSize: 8.5, color: '#666666' },
    divider: { borderBottom: '0.5px solid #dddddd', marginVertical: 10 },
    sectionHeading: { fontSize: 9.5, fontFamily: 'Helvetica-Bold', letterSpacing: 1.5, textTransform: 'uppercase', color: '#888888', marginBottom: 8 },
    itemHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 },
    itemTitle: { fontFamily: 'Helvetica-Bold', fontSize: 10 },
    itemMeta: { fontSize: 8.5, color: '#888888' },
    bulletText: { fontSize: 9.5, lineHeight: 1.5, marginBottom: 3 },
    techLine: { fontSize: 8.5, color: '#888888', marginTop: 2 },
    section: { marginBottom: 14 }
  });

  const { personal } = resume;
  const contact = [personal.email, personal.phone, personal.location, personal.githubUrl, personal.linkedinUrl, personal.portfolioUrl].filter(
    Boolean
  );

  return (
    <Document title={`${personal.name || 'Resume'} - Resume`}>
      <Page size={pageSizeFor(resume.settings.pageSize)} style={styles.page} wrap>
        <Text style={styles.name}>{(personal.name || 'Your Name').toUpperCase()}</Text>
        {personal.title ? <Text style={styles.title}>{personal.title}</Text> : null}
        <View style={styles.contactRow}>
          {contact.map((c, i) => (
            <Text key={i}>{c}</Text>
          ))}
        </View>
        <View style={styles.divider} />

        {resume.summary ? (
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>Summary</Text>
            <Text style={styles.bulletText}>{resume.summary}</Text>
          </View>
        ) : null}

        {visibleSkills(resume).length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>Skills</Text>
            {visibleSkills(resume).map((cat) => (
              <Text key={cat.id} style={styles.bulletText}>
                {cat.name}: {cat.skills.map((s) => s.name).join(', ')}
              </Text>
            ))}
          </View>
        ) : null}

        {visibleExperience(resume).length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>Experience</Text>
            {visibleExperience(resume).map((e) => (
              <View key={e.id} style={{ marginBottom: 8 }} wrap={false}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemTitle}>{e.position}{e.company ? `, ${e.company}` : ''}</Text>
                  <Text style={styles.itemMeta}>{dateRange(e.startDate, e.endDate, e.current)}</Text>
                </View>
                {e.description ? <Text style={styles.bulletText}>{e.description}</Text> : null}
                {e.achievements.map((a, i) => (
                  <Text key={i} style={styles.bulletText}>— {a}</Text>
                ))}
                {e.technologies.length > 0 ? <Text style={styles.techLine}>{e.technologies.join(', ')}</Text> : null}
              </View>
            ))}
          </View>
        ) : null}

        {visibleProjects(resume).length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>Projects</Text>
            {visibleProjects(resume).map((p) => (
              <View key={p.id} style={{ marginBottom: 8 }} wrap={false}>
                <Text style={styles.itemTitle}>{p.name}</Text>
                {p.description ? <Text style={styles.bulletText}>{p.description}</Text> : null}
                {p.technologies.length > 0 ? <Text style={styles.techLine}>{p.technologies.join(', ')}</Text> : null}
              </View>
            ))}
          </View>
        ) : null}

        {visibleEducation(resume).length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>Education</Text>
            {visibleEducation(resume).map((ed) => (
              <View key={ed.id} style={{ marginBottom: 6 }} wrap={false}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemTitle}>{ed.degree}{ed.field ? `, ${ed.field}` : ''}</Text>
                  <Text style={styles.itemMeta}>{dateRange(ed.startDate, ed.endDate, false)}</Text>
                </View>
                <Text style={styles.techLine}>{ed.institution}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {visibleCertifications(resume).length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionHeading}>Certifications</Text>
            {visibleCertifications(resume).map((c) => (
              <Text key={c.id} style={styles.bulletText}>{c.name} — {c.issuer} {c.date ? `(${c.date})` : ''}</Text>
            ))}
          </View>
        ) : null}
      </Page>
    </Document>
  );
}

export function documentForTemplate(resume: Resume) {
  switch (resume.settings.template) {
    case 'classic':
      return <ClassicDocument resume={resume} />;
    case 'minimal':
      return <MinimalDocument resume={resume} />;
    case 'modern':
    default:
      return <ModernDocument resume={resume} />;
  }
}
