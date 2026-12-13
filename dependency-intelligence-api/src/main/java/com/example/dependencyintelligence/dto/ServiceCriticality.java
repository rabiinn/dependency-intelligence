package com.example.dependencyintelligence.dto;

public record ServiceCriticality(String service, String team, String criticality, int dependents) {}
