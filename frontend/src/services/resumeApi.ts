import { GenerateResumePayload, GeneratedResumeResult } from '../types/resume';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

function polishLocally(payload: GenerateResumePayload): GeneratedResumeResult {
  const cleanSkills = Array.from(
    new Set(payload.skills.map((s) => s.trim()).filter(Boolean))
  );
  const experience = payload.experience.filter((e) => e.company.trim() && e.role.trim());
  const projects = payload.projects.filter((p) => p.name.trim());
  const certifications = payload.certifications.map((c) => c.trim()).filter(Boolean);

  const rawPrompt = payload.careerPrompt.trim();
  const base = rawPrompt.endsWith('.') ? rawPrompt : `${rawPrompt}.`;
  const topSkills = cleanSkills.slice(0, 5).join(', ');
  const polishedSummary =
    rawPrompt.length >= 110
      ? `${base} Core strengths include ${topSkills}.`
      : `${payload.targetRole.trim()} specializing in ${topSkills}. ${base} Focused on delivering clean, tested, and reliable software.`;

  let score = 60;
  if (experience.length > 0) score += 15;
  if (projects.length > 0) score += 10;
  if (certifications.length > 0) score += 8;
  if (payload.links.linkedin.trim() || payload.links.github.trim() || payload.links.portfolio.trim()) {
    score += 7;
  }

  const lines: string[] = [
    `# ${payload.personalInfo.fullName.trim()}`,
    `**${payload.targetRole.trim()}**`,
    '',
    [
      payload.personalInfo.email.trim(),
      payload.personalInfo.phone.trim(),
      payload.personalInfo.location.trim(),
      payload.links.linkedin.trim() && `LinkedIn: ${payload.links.linkedin.trim()}`,
      payload.links.github.trim() && `GitHub: ${payload.links.github.trim()}`,
      payload.links.portfolio.trim() && `Portfolio: ${payload.links.portfolio.trim()}`,
    ]
      .filter(Boolean)
      .join(' | '),
    '',
    '## Professional Summary',
    polishedSummary,
    '',
    '## Core Skills',
    cleanSkills.join(' · '),
    '',
    '## Education',
    ...payload.education.map(
      (ed) =>
        `- **${ed.degree}** — ${ed.institution} (${ed.duration})${ed.score ? ` · ${ed.score}` : ''}`
    ),
  ];

  if (experience.length > 0) {
    lines.push('', '## Experience');
    for (const exp of experience) {
      lines.push(`### ${exp.role} — ${exp.company}${exp.duration ? ` (${exp.duration})` : ''}`);
      exp.highlights
        .map((h) => h.trim())
        .filter(Boolean)
        .forEach((h) => lines.push(`- ${h}`));
    }
  }

  if (projects.length > 0) {
    lines.push('', '## Projects');
    for (const proj of projects) {
      lines.push(`### ${proj.name}${proj.techStack ? ` | ${proj.techStack}` : ''}`);
      proj.highlights
        .map((h) => h.trim())
        .filter(Boolean)
        .forEach((h) => lines.push(`- ${h}`));
    }
  }

  if (certifications.length > 0) {
    lines.push('', '## Certifications');
    certifications.forEach((c) => lines.push(`- ${c}`));
  }

  return {
    ...payload,
    skills: cleanSkills,
    experience,
    projects,
    certifications,
    polishedSummary,
    modelUsed: 'deterministic-ats-enhancer-v1',
    atsCompletenessScore: Math.min(100, score),
    markdown: lines.join('\n'),
    generatedAt: new Date().toISOString(),
  };
}

export async function generateResume(payload: GenerateResumePayload): Promise<GeneratedResumeResult> {
  const isStaticPages =
    typeof window !== 'undefined' && window.location.hostname.endsWith('github.io');
  if (isStaticPages && !API_BASE) {
    return polishLocally(payload);
  }
  try {
    const res = await fetch(`${API_BASE}/api/v1/resume/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      return (await res.json()) as GeneratedResumeResult;
    }
  } catch {
    // Static demo fallback when Spring Boot backend is not running (e.g. GitHub Pages)
  }
  return polishLocally(payload);
}
