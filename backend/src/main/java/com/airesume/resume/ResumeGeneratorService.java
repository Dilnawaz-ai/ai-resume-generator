package com.airesume.resume;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Collections;
import java.util.List;

@Service
public class ResumeGeneratorService {

    private final LlmResumeEnhancer enhancer;

    public ResumeGeneratorService(LlmResumeEnhancer enhancer) {
        this.enhancer = enhancer;
    }

    public ResumeDtos.GeneratedResumeResponse generate(ResumeDtos.GenerateResumeRequest req) {
        LlmResumeEnhancer.EnhancementResult enhanced = enhancer.enhanceSummary(req);

        List<String> cleanSkills = req.skills().stream()
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .distinct()
                .toList();

        List<ResumeDtos.ExperienceEntry> experience = req.experience() != null
                ? req.experience().stream()
                .filter(e -> notBlank(e.company()) && notBlank(e.role()))
                .toList()
                : Collections.emptyList();

        List<ResumeDtos.ProjectEntry> projects = req.projects() != null
                ? req.projects().stream()
                .filter(p -> notBlank(p.name()))
                .toList()
                : Collections.emptyList();

        List<String> certifications = req.certifications() != null
                ? req.certifications().stream()
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList()
                : Collections.emptyList();

        ResumeDtos.SocialLinks links = req.links() != null
                ? req.links()
                : new ResumeDtos.SocialLinks("", "", "");

        String template = notBlank(req.template()) ? req.template().trim().toLowerCase() : "classic-ats";

        int score = 60; // Mandatory baseline (personal, target role/summary, education, skills)
        if (!experience.isEmpty()) score += 15;
        if (!projects.isEmpty()) score += 10;
        if (!certifications.isEmpty()) score += 8;
        if (notBlank(links.linkedin()) || notBlank(links.github()) || notBlank(links.portfolio())) score += 7;
        score = Math.min(100, score);

        String markdown = buildMarkdown(req, enhanced.polishedSummary(), cleanSkills, experience, projects, certifications, links);

        return new ResumeDtos.GeneratedResumeResponse(
                req.personalInfo(),
                req.targetRole().trim(),
                enhanced.polishedSummary(),
                req.education(),
                cleanSkills,
                experience,
                projects,
                certifications,
                links,
                template,
                enhanced.modelUsed(),
                score,
                markdown,
                Instant.now()
        );
    }

    private String buildMarkdown(
            ResumeDtos.GenerateResumeRequest req,
            String summary,
            List<String> skills,
            List<ResumeDtos.ExperienceEntry> experience,
            List<ResumeDtos.ProjectEntry> projects,
            List<String> certifications,
            ResumeDtos.SocialLinks links) {
        StringBuilder sb = new StringBuilder();
        ResumeDtos.PersonalInfo p = req.personalInfo();
        sb.append("# ").append(p.fullName().trim()).append('\n');
        sb.append("**").append(req.targetRole().trim()).append("**\n\n");
        sb.append(p.email().trim()).append(" | ").append(p.phone().trim()).append(" | ").append(p.location().trim());
        if (notBlank(links.linkedin())) sb.append(" | LinkedIn: ").append(links.linkedin().trim());
        if (notBlank(links.github())) sb.append(" | GitHub: ").append(links.github().trim());
        if (notBlank(links.portfolio())) sb.append(" | Portfolio: ").append(links.portfolio().trim());
        sb.append("\n\n## Professional Summary\n").append(summary).append("\n\n");

        sb.append("## Core Skills\n").append(String.join(" · ", skills)).append("\n\n");

        sb.append("## Education\n");
        for (ResumeDtos.EducationEntry ed : req.education()) {
            sb.append("- **").append(ed.degree()).append("** — ").append(ed.institution())
                    .append(" (").append(ed.duration()).append(")");
            if (notBlank(ed.score())) sb.append(" · ").append(ed.score());
            sb.append('\n');
        }

        if (!experience.isEmpty()) {
            sb.append("\n## Experience\n");
            for (ResumeDtos.ExperienceEntry exp : experience) {
                sb.append("### ").append(exp.role()).append(" — ").append(exp.company());
                if (notBlank(exp.duration())) sb.append(" (").append(exp.duration()).append(")");
                sb.append('\n');
                if (exp.highlights() != null) {
                    exp.highlights().stream().filter(this::notBlank)
                            .forEach(h -> sb.append("- ").append(h.trim()).append('\n'));
                }
            }
        }

        if (!projects.isEmpty()) {
            sb.append("\n## Projects\n");
            for (ResumeDtos.ProjectEntry proj : projects) {
                sb.append("### ").append(proj.name());
                if (notBlank(proj.techStack())) sb.append(" | ").append(proj.techStack());
                sb.append('\n');
                if (proj.highlights() != null) {
                    proj.highlights().stream().filter(this::notBlank)
                            .forEach(h -> sb.append("- ").append(h.trim()).append('\n'));
                }
            }
        }

        if (!certifications.isEmpty()) {
            sb.append("\n## Certifications\n");
            certifications.forEach(c -> sb.append("- ").append(c).append('\n'));
        }

        return sb.toString();
    }

    private boolean notBlank(String value) {
        return value != null && !value.trim().isEmpty();
    }
}
