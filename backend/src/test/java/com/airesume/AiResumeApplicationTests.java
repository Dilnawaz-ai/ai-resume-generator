package com.airesume;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class AiResumeApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void generatesResumeWhenOptionalSectionsSkipped() throws Exception {
        Map<String, Object> payload = Map.of(
                "personalInfo", Map.of(
                        "fullName", "Ananya Verma",
                        "email", "ananya@example.com",
                        "phone", "+91-9876543210",
                        "location", "Bengaluru, India"
                ),
                "targetRole", "Backend Software Engineer",
                "careerPrompt", "Built REST APIs with Java Spring Boot and PostgreSQL.",
                "education", List.of(Map.of(
                        "institution", "NIT Trichy",
                        "degree", "B.Tech Computer Science",
                        "duration", "2020 - 2024",
                        "score", "8.7 CGPA"
                )),
                "skills", List.of("Java", "Spring Boot", "PostgreSQL", "Docker")
        );

        mockMvc.perform(post("/api/v1/resume/generate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.personalInfo.fullName").value("Ananya Verma"))
                .andExpect(jsonPath("$.atsCompletenessScore").value(60))
                .andExpect(jsonPath("$.experience").isEmpty())
                .andExpect(jsonPath("$.markdown").isNotEmpty());
    }

    @Test
    void rejectsMissingMandatoryFields() throws Exception {
        Map<String, Object> invalid = Map.of(
                "personalInfo", Map.of(
                        "fullName", "",
                        "email", "invalid-email",
                        "phone", "",
                        "location", ""
                ),
                "targetRole", "",
                "careerPrompt", "",
                "education", List.of(),
                "skills", List.of()
        );

        mockMvc.perform(post("/api/v1/resume/generate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalid)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("VALIDATION_FAILED"));
    }

    @Test
    void healthEndpointUp() throws Exception {
        mockMvc.perform(get("/api/v1/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));
    }
}
