package com.example.dependencyintelligence.dto;

import java.util.List;

import com.example.dependencyintelligence.repository.DependencyEdge;

public record GraphResponse(List<GraphNode> nodes, List<DependencyEdge> edges) {}
