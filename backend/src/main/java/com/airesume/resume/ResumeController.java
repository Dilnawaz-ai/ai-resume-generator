package com.airesume.resume;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class ResumeController {

    private final ResumeGeneratorService generatorService;

    public ResumeController(ResumeGeneratorService generatorService) {
        this.generatorService = generatorService;
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "UP", "service", "ai-resume-generator");
    }

    @PostMapping("/resume/generate")
    public ResumeDtos.GeneratedResumeResponse generate(@Valid @RequestBody ResumeDtos.GenerateResumeRequest request) {
        return generatorService.generate(request);
    }
}
