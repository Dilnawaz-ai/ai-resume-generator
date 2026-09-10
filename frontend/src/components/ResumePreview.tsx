import React from 'react';
import { GeneratedResumeResult } from '../types/resume';

interface ResumePreviewProps {
  resume: GeneratedResumeResult;
}

export const ResumePreview: React.FC<ResumePreviewProps> = ({ resume }) => {
  const isModern = resume.template === 'modern-tech';
  const isCompact = resume.template === 'compact';

  const contactItems = [
    resume.personalInfo.email,
    resume.personalInfo.phone,
    resume.personalInfo.location,
    resume.links.linkedin,
    resume.links.github,
    resume.links.portfolio,
  ].filter((item) => item && item.trim().length > 0);

  return (
    <article
      className={`print-sheet mx-auto max-w-[820px] rounded-xl border border-slate-200 bg-white text-slate-900 shadow-2xl ${
        isCompact ? 'p-6 text-[12.5px] leading-snug' : 'p-8 text-[13.5px] leading-relaxed'
      } ${isModern ? 'font-sans' : 'font-serif'}`}
    >
      <header
        className={`pb-4 ${
          isModern
            ? 'border-b-2 border-indigo-600'
            : 'border-b-2 border-slate-900 text-center'
        }`}
      >
        <h1 className="text-2xl font-bold tracking-tight text-slate-950">
          {resume.personalInfo.fullName}
        </h1>
        <p
          className={`mt-0.5 text-sm font-semibold ${
            isModern ? 'text-indigo-700' : 'text-slate-700'
          }`}
        >
          {resume.targetRole}
        </p>
        <div
          className={`mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-600 ${
            isModern ? '' : 'justify-center'
          }`}
        >
          {contactItems.map((item, idx) => (
            <span key={idx}>
              {idx > 0 ? '• ' : ''}
              {item}
            </span>
          ))}
        </div>
      </header>

      <section className="mt-4">
        <h2
          className={`border-b pb-1 text-xs font-bold uppercase tracking-wider ${
            isModern ? 'border-indigo-200 text-indigo-800' : 'border-slate-300 text-slate-900'
          }`}
        >
          Professional Summary
        </h2>
        <p className="mt-2 text-slate-800">{resume.polishedSummary}</p>
      </section>

      <section className="mt-4">
        <h2
          className={`border-b pb-1 text-xs font-bold uppercase tracking-wider ${
            isModern ? 'border-indigo-200 text-indigo-800' : 'border-slate-300 text-slate-900'
          }`}
        >
          Core Skills
        </h2>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {resume.skills.map((skill, idx) => (
            <span
              key={idx}
              className={
                isModern
                  ? 'rounded bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-900'
                  : 'text-slate-800'
              }
            >
              {isModern ? skill : `${idx > 0 ? '· ' : ''}${skill}`}
            </span>
          ))}
        </div>
      </section>

      <section className="mt-4">
        <h2
          className={`border-b pb-1 text-xs font-bold uppercase tracking-wider ${
            isModern ? 'border-indigo-200 text-indigo-800' : 'border-slate-300 text-slate-900'
          }`}
        >
          Education
        </h2>
        <div className="mt-2 space-y-2">
          {resume.education.map((ed, idx) => (
            <div key={idx} className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <span className="font-bold text-slate-900">{ed.institution}</span>
                <span className="text-slate-700"> — {ed.degree}</span>
              </div>
              <div className="text-xs text-slate-600">
                {ed.duration}
                {ed.score ? ` · ${ed.score}` : ''}
              </div>
            </div>
          ))}
        </div>
      </section>

      {resume.experience.length > 0 && (
        <section className="mt-4">
          <h2
            className={`border-b pb-1 text-xs font-bold uppercase tracking-wider ${
              isModern ? 'border-indigo-200 text-indigo-800' : 'border-slate-300 text-slate-900'
            }`}
          >
            Experience
          </h2>
          <div className="mt-2 space-y-3">
            {resume.experience.map((exp, idx) => (
              <div key={idx}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="font-bold text-slate-900">
                    {exp.role} <span className="font-normal text-slate-700">| {exp.company}</span>
                  </div>
                  <div className="text-xs text-slate-600">
                    {[exp.location, exp.duration].filter(Boolean).join(' · ')}
                  </div>
                </div>
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-slate-800">
                  {exp.highlights.filter((h) => h.trim()).map((h, hIdx) => (
                    <li key={hIdx}>{h}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {resume.projects.length > 0 && (
        <section className="mt-4">
          <h2
            className={`border-b pb-1 text-xs font-bold uppercase tracking-wider ${
              isModern ? 'border-indigo-200 text-indigo-800' : 'border-slate-300 text-slate-900'
            }`}
          >
            Projects
          </h2>
          <div className="mt-2 space-y-3">
            {resume.projects.map((proj, idx) => (
              <div key={idx}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="font-bold text-slate-900">
                    {proj.name}
                    {proj.techStack ? (
                      <span className="font-normal text-slate-600"> — {proj.techStack}</span>
                    ) : null}
                  </div>
                  {proj.link && <span className="text-xs text-indigo-700">{proj.link}</span>}
                </div>
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-slate-800">
                  {proj.highlights.filter((h) => h.trim()).map((h, hIdx) => (
                    <li key={hIdx}>{h}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {resume.certifications.length > 0 && (
        <section className="mt-4">
          <h2
            className={`border-b pb-1 text-xs font-bold uppercase tracking-wider ${
              isModern ? 'border-indigo-200 text-indigo-800' : 'border-slate-300 text-slate-900'
            }`}
          >
            Certifications
          </h2>
          <ul className="mt-2 list-disc space-y-0.5 pl-5 text-slate-800">
            {resume.certifications.map((cert, idx) => (
              <li key={idx}>{cert}</li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
};
