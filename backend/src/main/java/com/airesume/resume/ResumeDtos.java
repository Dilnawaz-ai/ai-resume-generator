package com.airesume.resume;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;
import java.util.List;

public final class ResumeDtos {

    private ResumeDtos() {
    }

    public record PersonalInfo(
            @NotBlank(message = "Full name is required") String fullName,
            @NotBlank(message = "Email is required") @Email(message = "Valid email is required") String email,
            @NotBlank(message = "Phone number is required") String phone,
            @NotBlank(message = "Location is required") String location
    ) {}

    public record EducationEntry(
            @NotBlank(message = "Institution is required") String institution,
            @NotBlank(message = "Degree is required") String degree,
            @NotBlank(message = "Duration is required") String duration,
            String score
    ) {}

    public record ExperienceEntry(
            String company,
            String role,
            String duration,
            String location,
            List<String> highlights
    ) {}

    public record ProjectEntry(
            String name,
            String techStack,
            String link,
            List<String> highlights
    ) {}

    public record SocialLinks(
            String linkedin,
            String github,
            String portfolio
    ) {}

    public record GenerateResumeRequest(
            @NotNull(message = "Personal details are required") @Valid PersonalInfo personalInfo,
            @NotBlank(message = "Target role is required") String targetRole,
            @NotBlank(message = "Career summary or prompt is required") String careerPrompt,
            @NotEmpty(message = "At least one education entry is required") @Valid List<EducationEntry> education,
            @NotEmpty(message = "At least one skill is required") List<@NotBlank String> skills,
            List<ExperienceEntry> experience,
            List<ProjectEntry> projects,
            List<String> certifications,
            SocialLinks links,
            String template
    ) {}

    public record GeneratedResumeResponse(
            PersonalInfo personalInfo,
            String targetRole,
            String polishedSummary,
            List<EducationEntry> education,
            List<String> skills,
            List<ExperienceEntry> experience,
            List<ProjectEntry> projects,
            List<String> certifications,
            SocialLinks links,
            String template,
            String modelUsed,
            int atsCompletenessScore,
            String markdown,
            Instant generatedAt
    ) {}
}
