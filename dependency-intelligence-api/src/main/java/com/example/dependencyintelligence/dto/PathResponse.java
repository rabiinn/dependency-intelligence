package com.example.dependencyintelligence.dto;

import java.util.List;

public record PathResponse(String from, String to, List<String> path) {}
