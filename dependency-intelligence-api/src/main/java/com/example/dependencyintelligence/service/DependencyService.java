package com.example.dependencyintelligence.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.dependencyintelligence.dto.ImpactResponse;
import com.example.dependencyintelligence.error.ServiceNotFoundException;
import com.example.dependencyintelligence.repository.DependencyGraphRepository;

@Service
public class DependencyService {

    private final DependencyGraphRepository dependencyGraphRepository;

    public DependencyService(DependencyGraphRepository dependencyGraphRepository) {
        this.dependencyGraphRepository = dependencyGraphRepository;
    }

    public List<String> getAllServices() {
        return dependencyGraphRepository.findAllServices();
    }

    public ImpactResponse getImpact(String serviceId) {

        if (!dependencyGraphRepository.exists(serviceId)) {
            throw new ServiceNotFoundException(serviceId);
        }
        List<String> affectedTeams = dependencyGraphRepository.findAffectedTeams(serviceId);
        List<String> affectedServices = dependencyGraphRepository.findDependents(serviceId);

        return new ImpactResponse(serviceId, affectedServices, affectedTeams);
    }
}
