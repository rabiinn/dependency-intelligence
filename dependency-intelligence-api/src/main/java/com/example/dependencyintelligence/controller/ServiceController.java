package com.example.dependencyintelligence.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.dependencyintelligence.dto.ImpactResponse;
import com.example.dependencyintelligence.service.DependencyService;

import jakarta.validation.constraints.Pattern;

@RestController
@RequestMapping("/api/services")
public class ServiceController {

    private final DependencyService dependencyService;
    private static final String ID_PATTERN = "^[A-Za-z][A-Za-z0-9]*$";

    public ServiceController(DependencyService dependencyService) {
        this.dependencyService = dependencyService;
    }

    @GetMapping
    public List<String> getAllServices() {
        return dependencyService.getAllServices();
    }

    @GetMapping("/{id}/impact")
    public ImpactResponse impact(@PathVariable @Pattern(regexp = ID_PATTERN) String id) {

        return dependencyService.getImpact(id);
    }

}
