package com.example.dependencyintelligence.dto;

import java.util.List;

public record ImpactResponse(
        String service,
        List<String> affectedServices,
        List<String> affectedTeams
        ) {}
