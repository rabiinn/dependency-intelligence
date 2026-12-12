package com.example.dependencyintelligence.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.dependencyintelligence.dto.GraphResponse;
import com.example.dependencyintelligence.service.DependencyService;

@RestController
@RequestMapping("/api/graph")
public class GraphController {

    private final DependencyService dependencyService;

    public GraphController(DependencyService dependencyService) {
        this.dependencyService = dependencyService;
    }

    @GetMapping
    public GraphResponse graph() {
        return dependencyService.getGraph();
    }
}
