import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  FileText,
  Lock,
  Plus,
  Printer,
  RotateCcw,
  SkipForward,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ResumePreview } from './components/ResumePreview';
import { generateResume } from './services/resumeApi';
import {
  EducationEntry,
  ExperienceEntry,
  GeneratedResumeResult,
  PersonalInfo,
  ProjectEntry,
  ResumeTemplate,
  SocialLinks,
} from './types/resume';

interface StepDef {
  id: string;
  title: string;
  prompt: string;
  required: boolean;
}

const STEPS: StepDef[] = [
  {
    id: 'personal',
    title: 'Personal Details',
    prompt: 'Let us start with your contact information so recruiters can reach you.',
    required: true,
  },
  {
    id: 'role',
    title: 'Target Role & Summary',
    prompt: 'Which role are you applying for, and what should AI highlight in your summary?',
    required: true,
  },
  {
    id: 'education',
    title: 'Education',
    prompt: 'Add your academic degree, university or college, and graduation timeline.',
    required: true,
  },
  {
    id: 'skills',
    title: 'Core Skills',
    prompt: 'List the programming languages, frameworks, and tools you want on your resume.',
    required: true,
  },
  {
    id: 'experience',
    title: 'Work Experience',
    prompt: 'Add internships or work experience. If you are a fresher, you can skip this step.',
    required: false,
  },
  {
    id: 'projects',
    title: 'Projects',
    prompt: 'Add notable software or engineering projects. Skip if you prefer not to include any.',
    required: false,
  },
  {
    id: 'certifications',
    title: 'Certifications',
    prompt: 'Add relevant certifications or courses, or skip this step.',
    required: false,
  },
  {
    id: 'links',
    title: 'Social & Portfolio Links',
    prompt: 'Add your LinkedIn, GitHub, or portfolio URL, or skip to generate your resume.',
    required: false,
  },
  {
    id: 'preview',
    title: 'Generated ATS Resume',
    prompt: 'Review, switch templates, download Markdown, or print directly to PDF.',
    required: false,
  },
];

const EMPTY_PERSONAL: PersonalInfo = { fullName: '', email: '', phone: '', location: '' };
const EMPTY_EDU: EducationEntry = { institution: '', degree: '', duration: '', score: '' };
const EMPTY_EXP: ExperienceEntry = { company: '', role: '', duration: '', location: '', highlights: [''] };
const EMPTY_PROJ: ProjectEntry = { name: '', techStack: '', link: '', highlights: [''] };
const EMPTY_LINKS: SocialLinks = { linkedin: '', github: '', portfolio: '' };

export function App() {
  const [stepIndex, setStepIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  const [personalInfo, setPersonalInfo] = useState<PersonalInfo>(EMPTY_PERSONAL);
  const [targetRole, setTargetRole] = useState('');
  const [careerPrompt, setCareerPrompt] = useState('');
  const [education, setEducation] = useState<EducationEntry[]>([{ ...EMPTY_EDU }]);
  const [skillsInput, setSkillsInput] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [experience, setExperience] = useState<ExperienceEntry[]>([{ ...EMPTY_EXP }]);
  const [projects, setProjects] = useState<ProjectEntry[]>([{ ...EMPTY_PROJ }]);
  const [certInput, setCertInput] = useState('');
  const [certifications, setCertifications] = useState<string[]>([]);
  const [links, setLinks] = useState<SocialLinks>(EMPTY_LINKS);
  const [template, setTemplate] = useState<ResumeTemplate>('classic-ats');
  const [skippedSteps, setSkippedSteps] = useState<Record<string, boolean>>({});
  const [result, setResult] = useState<GeneratedResumeResult | null>(null);

  const currentStep = STEPS[stepIndex];

  const validateCurrentStep = (): string | null => {
    if (currentStep.id === 'personal') {
      if (!personalInfo.fullName.trim()) return 'Full name is required to build a resume.';
      if (!personalInfo.email.trim() || !personalInfo.email.includes('@'))
        return 'Please enter a valid email address.';
      if (!personalInfo.phone.trim()) return 'Phone number is required.';
      if (!personalInfo.location.trim()) return 'City / Location is required.';
    }
    if (currentStep.id === 'role') {
      if (!targetRole.trim()) return 'Target job role is required.';
      if (careerPrompt.trim().length < 15)
        return 'Please write at least a short career note (15+ characters) for the AI summary.';
    }
    if (currentStep.id === 'education') {
      const valid = education.some(
        (e) => e.institution.trim() && e.degree.trim() && e.duration.trim()
      );
      if (!valid) return 'At least one complete education entry (institution, degree, duration) is required.';
    }
    if (currentStep.id === 'skills') {
      if (skills.length === 0) return 'Please add at least one skill before continuing.';
    }
    return null;
  };

  const runGeneration = async (
    overrideSkipped: Record<string, boolean> = skippedSteps,
    nextTemplate: ResumeTemplate = template
  ) => {
    setGenerating(true);
    try {
      const payload = {
        personalInfo,
        targetRole,
        careerPrompt,
        education: education.filter((e) => e.institution.trim() && e.degree.trim()),
        skills,
        experience: overrideSkipped.experience
          ? []
          : experience.filter((e) => e.company.trim() && e.role.trim()),
        projects: overrideSkipped.projects
          ? []
          : projects.filter((p) => p.name.trim()),
        certifications: overrideSkipped.certifications ? [] : certifications,
        links: overrideSkipped.links ? { ...EMPTY_LINKS } : links,
        template: nextTemplate,
      };
      const generated = await generateResume(payload);
      setResult(generated);
      setStepIndex(STEPS.length - 1);
    } finally {
      setGenerating(false);
    }
  };

  const handleNext = async () => {
    const err = validateCurrentStep();
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    const updatedSkipped = { ...skippedSteps, [currentStep.id]: false };
    setSkippedSteps(updatedSkipped);

    if (stepIndex === STEPS.length - 2) {
      await runGeneration(updatedSkipped, template);
    } else {
      setStepIndex((i) => Math.min(STEPS.length - 1, i + 1));
    }
  };

  const handleSkip = async () => {
    if (currentStep.required) return;
    setError(null);
    const updatedSkipped = { ...skippedSteps, [currentStep.id]: true };
    setSkippedSteps(updatedSkipped);

    if (stepIndex === STEPS.length - 2) {
      await runGeneration(updatedSkipped, template);
    } else {
      setStepIndex((i) => Math.min(STEPS.length - 1, i + 1));
    }
  };

  const addSkillFromInput = () => {
    const parts = skillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    setSkills((prev) => Array.from(new Set([...prev, ...parts])));
    setSkillsInput('');
    setError(null);
  };

  const addCertification = () => {
    const val = certInput.trim();
    if (!val) return;
    setCertifications((prev) => [...prev, val]);
    setCertInput('');
  };

  const fillSampleProfile = () => {
    setPersonalInfo({
      fullName: 'Md Dilnawaz Zaman',
      email: 'mddilnawazzaman@gmail.com',
      phone: '+91-7322911193',
      location: 'Remote, India',
    });
    setTargetRole('Backend & AI Systems Engineer');
    setCareerPrompt(
      'Software engineer experienced in Java, Spring Boot, Python FastAPI, REST APIs, automated testing, and AI agent evaluation workflows.'
    );
    setEducation([
      {
        institution: 'Galgotias University',
        degree: 'B.Tech Computer Science and Engineering',
        duration: '2019 – 2023',
        score: 'CGPA: 8.5',
      },
    ]);
    setSkills(['Python', 'Java', 'Spring Boot', 'FastAPI', 'React', 'TypeScript', 'PostgreSQL', 'Docker']);
    setExperience([
      {
        company: 'Outlier AI',
        role: 'Benchmark Task Author & Auditor (Freelance)',
        duration: '2026 – Present',
        location: 'Remote',
        highlights: [
          'Authored and audited long-horizon AI agent evaluation tasks with containerized environments and automated scorers.',
          'Prevented answer leakage and calibrated weighted evaluation rubrics across coding projects.',
        ],
      },
    ]);
    setProjects([
      {
        name: 'OpsPilot AI',
        techStack: 'Java 21, Spring Boot, FastAPI, React, Kafka',
        link: 'https://github.com/Dilnawaz-ai/opspilot-ai',
        highlights: [
          'Built an incident detection and AI root cause analysis platform with idempotent Kafka telemetry ingestion.',
        ],
      },
    ]);
    setCertifications([
      'Google Data Analytics Professional Certificate',
      'Microsoft Azure AI Fundamentals (AI-900)',
    ]);
    setLinks({
      linkedin: 'linkedin.com/in/mddilnawazzaman',
      github: 'github.com/Dilnawaz-ai',
      portfolio: 'dilnawaz-ai.github.io/opspilot-ai',
    });
    setSkippedSteps({});
    setError(null);
  };

  const resetAll = () => {
    setPersonalInfo(EMPTY_PERSONAL);
    setTargetRole('');
    setCareerPrompt('');
    setEducation([{ ...EMPTY_EDU }]);
    setSkills([]);
    setSkillsInput('');
    setExperience([{ ...EMPTY_EXP }]);
    setProjects([{ ...EMPTY_PROJ }]);
    setCertifications([]);
    setLinks(EMPTY_LINKS);
    setSkippedSteps({});
    setResult(null);
    setError(null);
    setStepIndex(0);
  };

  const handleDownloadMarkdown = () => {
    if (!result) return;
    const blob = new Blob([result.markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${result.personalInfo.fullName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-resume.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleTemplateSwitch = async (next: ResumeTemplate) => {
    setTemplate(next);
    if (result) {
      await runGeneration(skippedSteps, next);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="no-print border-b border-slate-800 bg-slate-900/80 px-6 py-4 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600/20 text-indigo-400">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-white">AI Resume Generator</h1>
              <p className="text-xs text-slate-400">
                Step-by-step guided builder · Mandatory checks &amp; skippable optional sections
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fillSampleProfile}
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3 py-1.5 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Fill Sample Profile
            </button>
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-8 lg:grid-cols-12">
        {/* Stepper Sidebar */}
        <aside className="no-print lg:col-span-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
              <span>
                Step {stepIndex + 1} of {STEPS.length}
              </span>
              <span>{Math.round(((stepIndex + 1) / STEPS.length) * 100)}%</span>
            </div>
            <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-indigo-500 transition-all"
                style={{ width: `${((stepIndex + 1) / STEPS.length) * 100}%` }}
              />
            </div>

            <div className="space-y-1.5">
              {STEPS.map((st, idx) => {
                const isActive = idx === stepIndex;
                const isDone = idx < stepIndex && !skippedSteps[st.id];
                const isSkipped = Boolean(skippedSteps[st.id]);
                const canJump = idx < stepIndex || (result !== null && idx < STEPS.length);
                return (
                  <button
                    key={st.id}
                    type="button"
                    disabled={!canJump}
                    onClick={() => {
                      if (canJump) {
                        setError(null);
                        setStepIndex(idx);
                      }
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition ${
                      isActive
                        ? 'border border-indigo-500/40 bg-indigo-600/20 text-white'
                        : canJump
                        ? 'text-slate-300 hover:bg-slate-800/70'
                        : 'cursor-not-allowed text-slate-500'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {isDone ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <span className="flex h-4 w-4 items-center justify-center rounded-full border border-slate-600 text-[10px]">
                          {idx + 1}
                        </span>
                      )}
                      <span className="font-medium">{st.title}</span>
                    </div>
                    {idx < STEPS.length - 1 && (
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          st.required
                            ? 'bg-rose-500/15 text-rose-300'
                            : isSkipped
                            ? 'bg-slate-700 text-slate-300'
                            : 'bg-sky-500/15 text-sky-300'
                        }`}
                      >
                        {st.required ? 'Required' : isSkipped ? 'Skipped' : 'Optional'}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Active Step Content */}
        <section className="lg:col-span-8">
          {currentStep.id !== 'preview' ? (
            <div className="no-print rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-xl">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-white">{currentStep.title}</h2>
                    {currentStep.required ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/40 bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-200">
                        <Lock className="h-3 w-3" />
                        Mandatory
                      </span>
                    ) : (
                      <span className="rounded-full border border-sky-500/40 bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-sky-200">
                        Optional — Skippable
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{currentStep.prompt}</p>
                </div>
              </div>

              {error && (
                <div className="mb-4 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
                  {error}
                </div>
              )}

              {/* Step 1: Personal Details */}
              {currentStep.id === 'personal' && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-300">
                      Full Name *
                    </label>
                    <input
                      aria-label="Full Name"
                      value={personalInfo.fullName}
                      onChange={(e) => setPersonalInfo({ ...personalInfo, fullName: e.target.value })}
                      placeholder="e.g. Md Dilnawaz Zaman"
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-300">
                      Email Address *
                    </label>
                    <input
                      aria-label="Email Address"
                      type="email"
                      value={personalInfo.email}
                      onChange={(e) => setPersonalInfo({ ...personalInfo, email: e.target.value })}
                      placeholder="you@example.com"
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-300">
                      Phone Number *
                    </label>
                    <input
                      aria-label="Phone Number"
                      value={personalInfo.phone}
                      onChange={(e) => setPersonalInfo({ ...personalInfo, phone: e.target.value })}
                      placeholder="+91-9876543210"
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-300">
                      City / Location *
                    </label>
                    <input
                      aria-label="City / Location"
                      value={personalInfo.location}
                      onChange={(e) => setPersonalInfo({ ...personalInfo, location: e.target.value })}
                      placeholder="Bengaluru, India"
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Step 2: Target Role & Career Prompt */}
              {currentStep.id === 'role' && (
                <div className="space-y-4">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-300">
                      Target Job Role *
                    </label>
                    <input
                      aria-label="Target Job Role"
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                      placeholder="e.g. Backend Software Engineer"
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-300">
                      Career Summary / AI Prompt *
                    </label>
                    <textarea
                      aria-label="Career Summary"
                      rows={4}
                      value={careerPrompt}
                      onChange={(e) => setCareerPrompt(e.target.value)}
                      placeholder="Describe your background, key strengths, or career goals in plain words — AI will polish it for ATS."
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm text-white focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Step 3: Education */}
              {currentStep.id === 'education' && (
                <div className="space-y-4">
                  {education.map((ed, idx) => (
                    <div key={idx} className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-semibold text-indigo-300">Education #{idx + 1}</span>
                        {education.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setEducation(education.filter((_, i) => i !== idx))}
                            className="text-xs text-rose-400 hover:text-rose-300"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <input
                          aria-label={`Institution ${idx + 1}`}
                          placeholder="University / College *"
                          value={ed.institution}
                          onChange={(e) => {
                            const copy = [...education];
                            copy[idx] = { ...ed, institution: e.target.value };
                            setEducation(copy);
                          }}
                          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                        />
                        <input
                          aria-label={`Degree ${idx + 1}`}
                          placeholder="Degree (e.g. B.Tech CSE) *"
                          value={ed.degree}
                          onChange={(e) => {
                            const copy = [...education];
                            copy[idx] = { ...ed, degree: e.target.value };
                            setEducation(copy);
                          }}
                          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                        />
                        <input
                          aria-label={`Duration ${idx + 1}`}
                          placeholder="Years (e.g. 2019 – 2023) *"
                          value={ed.duration}
                          onChange={(e) => {
                            const copy = [...education];
                            copy[idx] = { ...ed, duration: e.target.value };
                            setEducation(copy);
                          }}
                          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                        />
                        <input
                          aria-label={`Score ${idx + 1}`}
                          placeholder="CGPA / Percentage (optional)"
                          value={ed.score}
                          onChange={(e) => {
                            const copy = [...education];
                            copy[idx] = { ...ed, score: e.target.value };
                            setEducation(copy);
                          }}
                          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                        />
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => setEducation([...education, { ...EMPTY_EDU }])}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-400 hover:text-indigo-300"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Another Degree
                  </button>
                </div>
              )}

              {/* Step 4: Skills */}
              {currentStep.id === 'skills' && (
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <input
                      aria-label="Add Skills"
                      value={skillsInput}
                      onChange={(e) => setSkillsInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addSkillFromInput();
                        }
                      }}
                      placeholder="Type skills separated by commas (e.g. Java, Python, Spring Boot)"
                      className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={addSkillFromInput}
                      className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                    >
                      Add
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {skills.map((s) => (
                      <span
                        key={s}
                        className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/40 bg-indigo-500/15 px-3 py-1 text-xs font-medium text-indigo-200"
                      >
                        {s}
                        <button
                          type="button"
                          aria-label={`Remove ${s}`}
                          onClick={() => setSkills(skills.filter((item) => item !== s))}
                          className="text-indigo-300 hover:text-white"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                    {skills.length === 0 && (
                      <p className="text-xs text-slate-500">No skills added yet. Add at least one skill.</p>
                    )}
                  </div>
                </div>
              )}

              {/* Step 5: Optional Experience */}
              {currentStep.id === 'experience' && (
                <div className="space-y-4">
                  {experience.map((exp, idx) => (
                    <div key={idx} className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-sky-300">Experience #{idx + 1}</span>
                        {experience.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setExperience(experience.filter((_, i) => i !== idx))}
                            className="text-xs text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <input
                          placeholder="Company / Organization"
                          value={exp.company}
                          onChange={(e) => {
                            const copy = [...experience];
                            copy[idx] = { ...exp, company: e.target.value };
                            setExperience(copy);
                          }}
                          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                        />
                        <input
                          placeholder="Job Role / Title"
                          value={exp.role}
                          onChange={(e) => {
                            const copy = [...experience];
                            copy[idx] = { ...exp, role: e.target.value };
                            setExperience(copy);
                          }}
                          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                        />
                        <input
                          placeholder="Duration (e.g. Jan 2025 – Present)"
                          value={exp.duration}
                          onChange={(e) => {
                            const copy = [...experience];
                            copy[idx] = { ...exp, duration: e.target.value };
                            setExperience(copy);
                          }}
                          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                        />
                        <input
                          placeholder="Location (e.g. Remote)"
                          value={exp.location}
                          onChange={(e) => {
                            const copy = [...experience];
                            copy[idx] = { ...exp, location: e.target.value };
                            setExperience(copy);
                          }}
                          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                        />
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Key impact bullet points (one per line)"
                        value={exp.highlights.join('\n')}
                        onChange={(e) => {
                          const copy = [...experience];
                          copy[idx] = { ...exp, highlights: e.target.value.split('\n') };
                          setExperience(copy);
                        }}
                        className="w-full rounded-lg border border-slate-700 bg-slate-900 p-2.5 text-sm text-white"
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => setExperience([...experience, { ...EMPTY_EXP }])}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-400"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Another Role
                  </button>
                </div>
              )}

              {/* Step 6: Optional Projects */}
              {currentStep.id === 'projects' && (
                <div className="space-y-4">
                  {projects.map((proj, idx) => (
                    <div key={idx} className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <input
                          placeholder="Project Name"
                          value={proj.name}
                          onChange={(e) => {
                            const copy = [...projects];
                            copy[idx] = { ...proj, name: e.target.value };
                            setProjects(copy);
                          }}
                          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                        />
                        <input
                          placeholder="Tech Stack (e.g. Spring Boot, React)"
                          value={proj.techStack}
                          onChange={(e) => {
                            const copy = [...projects];
                            copy[idx] = { ...proj, techStack: e.target.value };
                            setProjects(copy);
                          }}
                          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                        />
                        <input
                          placeholder="Repo / Live Link (optional)"
                          value={proj.link}
                          onChange={(e) => {
                            const copy = [...projects];
                            copy[idx] = { ...proj, link: e.target.value };
                            setProjects(copy);
                          }}
                          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                        />
                      </div>
                      <textarea
                        rows={2}
                        placeholder="What did you build & achieve? (one bullet per line)"
                        value={proj.highlights.join('\n')}
                        onChange={(e) => {
                          const copy = [...projects];
                          copy[idx] = { ...proj, highlights: e.target.value.split('\n') };
                          setProjects(copy);
                        }}
                        className="w-full rounded-lg border border-slate-700 bg-slate-900 p-2.5 text-sm text-white"
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => setProjects([...projects, { ...EMPTY_PROJ }])}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-400"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Another Project
                  </button>
                </div>
              )}

              {/* Step 7: Optional Certifications */}
              {currentStep.id === 'certifications' && (
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <input
                      value={certInput}
                      onChange={(e) => setCertInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addCertification();
                        }
                      }}
                      placeholder="e.g. Microsoft Azure AI Fundamentals (AI-900)"
                      className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                    />
                    <button
                      type="button"
                      onClick={addCertification}
                      className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
                    >
                      Add
                    </button>
                  </div>
                  <ul className="space-y-2">
                    {certifications.map((c, idx) => (
                      <li
                        key={idx}
                        className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200"
                      >
                        <span>{c}</span>
                        <button
                          type="button"
                          onClick={() => setCertifications(certifications.filter((_, i) => i !== idx))}
                          className="text-rose-400"
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Step 8: Optional Links */}
              {currentStep.id === 'links' && (
                <div className="space-y-4">
                  <input
                    placeholder="LinkedIn URL (e.g. linkedin.com/in/yourname)"
                    value={links.linkedin}
                    onChange={(e) => setLinks({ ...links, linkedin: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                  <input
                    placeholder="GitHub URL (e.g. github.com/yourname)"
                    value={links.github}
                    onChange={(e) => setLinks({ ...links, github: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                  <input
                    placeholder="Portfolio / Website URL"
                    value={links.portfolio}
                    onChange={(e) => setLinks({ ...links, portfolio: e.target.value })}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                  />
                </div>
              )}

              {/* Step Navigation Footer */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
                <button
                  type="button"
                  disabled={stepIndex === 0}
                  onClick={() => {
                    setError(null);
                    setStepIndex((i) => Math.max(0, i - 1));
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-40"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>

                <div className="flex items-center gap-2.5">
                  {!currentStep.required && (
                    <button
                      type="button"
                      onClick={() => void handleSkip()}
                      disabled={generating}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-600 bg-slate-800/80 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                    >
                      <SkipForward className="h-3.5 w-3.5" />
                      Skip this step
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => void handleNext()}
                    disabled={generating}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                  >
                    {generating
                      ? 'Generating...'
                      : stepIndex === STEPS.length - 2
                      ? 'Generate Resume'
                      : 'Save & Continue'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                    ATS Completeness: {result?.atsCompletenessScore ?? 0}%
                  </span>
                  <select
                    aria-label="Resume Template"
                    value={template}
                    onChange={(e) => void handleTemplateSwitch(e.target.value as ResumeTemplate)}
                    className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
                  >
                    <option value="classic-ats">Classic ATS</option>
                    <option value="modern-tech">Modern Tech</option>
                    <option value="compact">Compact</option>
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStepIndex(0)}
                    className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
                  >
                    Edit Details
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadMarkdown}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3 py-1.5 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download .md
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print / Save PDF
                  </button>
                </div>
              </div>

              {result && <ResumePreview resume={result} />}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
