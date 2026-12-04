package com.example.dependencyintelligence.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.dependencyintelligence.service.DependencyService;

@RestController
@RequestMapping("/api/services")
public class ServiceController {

    private final DependencyService dependencyService;

    public ServiceController(DependencyService dependencyService) {
        this.dependencyService = dependencyService;
    }

    @GetMapping()
    public List<String> getAllServices() {
        return dependencyService.getAllServices();
    }

}
