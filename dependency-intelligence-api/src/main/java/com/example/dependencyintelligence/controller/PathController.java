package com.example.dependencyintelligence.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.dependencyintelligence.dto.PathResponse;
import com.example.dependencyintelligence.service.DependencyService;

import jakarta.validation.constraints.Pattern;

@RestController
@RequestMapping("/api/paths")
public class PathController {

    private final DependencyService dependencyService;

    public PathController(DependencyService dependencyService) {
        this.dependencyService = dependencyService;
    }

    @GetMapping
    public PathResponse path(
            @RequestParam @Pattern(regexp = ApiPatterns.SERVICE_ID) String from,
            @RequestParam @Pattern(regexp = ApiPatterns.SERVICE_ID) String to) {
        return dependencyService.getPath(from, to);
    }

}
