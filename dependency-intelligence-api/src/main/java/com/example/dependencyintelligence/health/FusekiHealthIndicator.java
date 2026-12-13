package com.example.dependencyintelligence.health;

import org.springframework.boot.health.contributor.Health;
import org.springframework.boot.health.contributor.HealthIndicator;
import org.springframework.stereotype.Component;

import com.example.dependencyintelligence.repository.DependencyGraphRepository;

@Component("fuseki")
public class FusekiHealthIndicator implements HealthIndicator {

    private final DependencyGraphRepository repository;

    public FusekiHealthIndicator(DependencyGraphRepository repository) {
        this.repository = repository;
    }

    @Override
    public Health health() {
        try {
            repository.ping();
            return Health.up().build();
        } catch (Exception e) {
            return Health.down().withDetail("reason", "Graph database not reachable").build();
        }
    }
}
