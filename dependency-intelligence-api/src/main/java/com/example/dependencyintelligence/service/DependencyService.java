package com.example.dependencyintelligence.service;

import org.springframework.stereotype.Service;
import com.example.dependencyintelligence.repository.ServiceRepository;
import java.util.List;

@Service 
public class DependencyService {
    private final ServiceRepository serviceRepository;

    public DependencyService(ServiceRepository serviceRepository){
        this.serviceRepository = serviceRepository;
    }

    public List<String> getAllServices(){
        return serviceRepository.findAllServices();
    }
}
