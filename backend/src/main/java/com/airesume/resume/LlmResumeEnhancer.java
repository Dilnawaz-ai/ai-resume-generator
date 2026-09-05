package com.airesume.resume;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Component
public class LlmResumeEnhancer {

    private static final Logger log = LoggerFactory.getLogger(LlmResumeEnhancer.class);

    private final String apiKey;
    private final String model;
    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    public LlmResumeEnhancer(
            @Value("${airesume.llm.api-key:}") String apiKey,
            @Value("${airesume.llm.base-url:https://api.openai.com/v1}") String baseUrl,
            @Value("${airesume.llm.model:gpt-4o-mini}") String model,
            @Value("${airesume.llm.timeout-ms:8000}") int timeoutMs,
            ObjectMapper objectMapper) {
        this.apiKey = apiKey != null ? apiKey.trim() : "";
        this.model = model;
        this.objectMapper = objectMapper;
        SimpleClientHttpRequestFactory rf = new SimpleClientHttpRequestFactory();
        rf.setConnectTimeout(timeoutMs);
        rf.setReadTimeout(timeoutMs);
        this.restClient = RestClient.builder()
                .baseUrl(baseUrl.endsWith("/") ? baseUrl.substring(0, baseUrl.length() - 1) : baseUrl)
                .requestFactory(rf)
                .build();
    }

    public record EnhancementResult(String polishedSummary, String modelUsed) {}

    public EnhancementResult enhanceSummary(ResumeDtos.GenerateResumeRequest request) {
        if (apiKey.isBlank()) {
            return new EnhancementResult(buildDeterministicSummary(request), "deterministic-ats-enhancer-v1");
        }

        try {
            String userPrompt = "Rewrite this candidate's career summary into 2-3 crisp, ATS-optimized sentences "
                    + "for the target role '" + request.targetRole() + "'. Skills: "
                    + String.join(", ", request.skills())
                    + ". Candidate notes: " + request.careerPrompt();

            Map<String, Object> body = Map.of(
                    "model", model,
                    "temperature", 0.3,
                    "messages", List.of(
                            Map.of("role", "system", "content",
                                    "You are an expert technical resume writer. Return only the polished 2-3 sentence summary without headings or bullet points."),
                            Map.of("role", "user", "content", userPrompt)
                    )
            );

            String raw = restClient.post()
                    .uri("/chat/completions")
                    .header("Authorization", "Bearer " + apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(String.class);

            JsonNode root = objectMapper.readTree(raw);
            String text = root.path("choices").get(0).path("message").path("content").asText("").trim();
            if (!text.isBlank()) {
                return new EnhancementResult(text, model);
            }
        } catch (Exception ex) {
            log.warn("LLM summary enhancement unavailable ({}); using deterministic ATS fallback", ex.getMessage());
        }
        return new EnhancementResult(buildDeterministicSummary(request), "deterministic-ats-enhancer-v1");
    }

    private String buildDeterministicSummary(ResumeDtos.GenerateResumeRequest req) {
        String raw = req.careerPrompt().trim();
        List<String> topSkills = req.skills().stream().limit(5).toList();
        String skillLine = String.join(", ", topSkills);

        String baseSentence = raw.endsWith(".") ? raw : raw + ".";
        if (raw.length() >= 110) {
            return baseSentence + " Core competencies include " + skillLine + ".";
        }
        return req.targetRole().trim() + " candidate specializing in " + skillLine + ". "
                + baseSentence + " Focused on writing clean, testable code and delivering reliable software.";
    }
}
