# AI Resume Generator

**Guided Step-by-Step ATS Resume Builder with Mandatory Validation, Skippable Optional Sections & Pluggable LLM Enhancement**

[![CI](https://github.com/Dilnawaz-ai/ai-resume-generator/actions/workflows/ci.yml/badge.svg)](https://github.com/Dilnawaz-ai/ai-resume-generator/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-4f46e5?style=for-the-badge&logo=github&logoColor=white)](https://dilnawaz-ai.github.io/ai-resume-generator/)

> **Try it Live on GitHub Pages:** [https://dilnawaz-ai.github.io/ai-resume-generator/](https://dilnawaz-ai.github.io/ai-resume-generator/)  
> Walk through each question step-by-step (or click **"Fill Sample Profile"**), skip optional sections if you don't need them, and export an ATS-ready PDF or Markdown resume in seconds.

---

## Architecture & Guided Flow

![AI Resume Generator Architecture](docs/images/architecture.svg)

---

## Step-by-Step Question Flow (Required vs. Skippable)

| Step | Section | Rule | Behavior |
| --- | --- | --- | --- |
| **1** | **Personal Details** | **Mandatory (No Skip)** | Full Name, Email, Phone, and Location must be provided before continuing. |
| **2** | **Target Role & Summary** | **Mandatory (No Skip)** | Target Job Role and career prompt (15+ chars) required for AI/ATS summary polishing. |
| **3** | **Education** | **Mandatory (No Skip)** | At least one degree, institution, and duration required. |
| **4** | **Core Skills** | **Mandatory (No Skip)** | At least one skill required. |
| **5** | **Work Experience** | **Optional (Skip Available)** | Great for freshers — click **"Skip this step"** if no prior work experience. |
| **6** | **Projects** | **Optional (Skip Available)** | Add projects or skip cleanly. |
| **7** | **Certifications** | **Optional (Skip Available)** | Add certificates or skip cleanly. |
| **8** | **Social & Portfolio Links** | **Optional (Skip Available)** | Add LinkedIn / GitHub / Portfolio URLs or skip directly to resume generation. |
| **9** | **Generated ATS Resume** | **Export Ready** | Live ATS completeness score, 3 templates (`Classic ATS`, `Modern Tech`, `Compact`), `.md` download, and print-ready PDF export. |

---

## Screenshots

### Guided Wizard — Mandatory Validation & Optional Skip Controls
![Guided Wizard Optional Step](docs/images/wizard-optional-skip.png)

### Live Generated ATS Resume Preview & Export
![Generated Resume Preview](docs/images/resume-preview.png)

---

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons, Vitest + React Testing Library
- **Backend:** Java 21, Spring Boot 3.4, Bean Validation (`@Valid`), OpenAPI / Swagger UI, JUnit 5 + MockMvc
- **AI / LLM Integration:** Pluggable OpenAI-compatible client (`OPENAI_API_KEY`, `OPENAI_BASE_URL`, `OPENAI_MODEL`) with deterministic ATS summary fallback when no API key is configured
- **CI/CD & Hosting:** GitHub Actions CI + GitHub Pages auto-deploy

---

## Quick Start (Local Development)

### 1. Backend (Java 21 + Maven)
```bash
cd backend
mvn test
mvn spring-boot:run
```
- API Docs (Swagger UI): `http://localhost:8080/swagger-ui.html`
- Endpoint: `POST /api/v1/resume/generate`

*(Optional)* Enable live LLM summary polishing:
```bash
export OPENAI_API_KEY=your_api_key
export OPENAI_MODEL=gpt-4o-mini
```

### 2. Frontend (React + Vite)
```bash
cd frontend
npm install
npm test
npm run dev
```
- Open `http://localhost:5173`
