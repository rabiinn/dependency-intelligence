package com.example.dependencyintelligence.repository;

// One direct dependency: "from" depends on "to".
public record DependencyEdge(String from, String to) {}
