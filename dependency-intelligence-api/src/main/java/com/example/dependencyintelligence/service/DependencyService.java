package com.example.dependencyintelligence.service;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Deque;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.stereotype.Service;

import com.example.dependencyintelligence.dto.GraphResponse;
import com.example.dependencyintelligence.dto.ImpactResponse;
import com.example.dependencyintelligence.dto.PathResponse;
import com.example.dependencyintelligence.dto.ServiceCriticality;
import com.example.dependencyintelligence.error.ServiceNotFoundException;
import com.example.dependencyintelligence.repository.DependencyEdge;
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

    public GraphResponse getGraph() {
        return new GraphResponse(
                dependencyGraphRepository.findAllNodes(),
                dependencyGraphRepository.findAllDependencyEdges());
    }

    public ImpactResponse getImpact(String serviceId) {

        requireExists(serviceId);
        List<String> affectedTeams = dependencyGraphRepository.findAffectedTeams(serviceId);
        List<String> affectedServices = dependencyGraphRepository.findDependents(serviceId);

        return new ImpactResponse(serviceId, affectedServices, affectedTeams);
    }

    public PathResponse getPath(String from, String to) {
        requireExists(from);
        requireExists(to);
        Map<String, List<String>> graph
                = buildAdjacencyList(dependencyGraphRepository.findAllDependencyEdges());
        return new PathResponse(from, to, shortestPath(graph, from, to));
    }

    public List<ServiceCriticality> getServicesByCriticality() {
        return dependencyGraphRepository.findServicesByDependentCount();
    }

    private void requireExists(String serviceId) {
        if (!dependencyGraphRepository.exists(serviceId)) {
            throw new ServiceNotFoundException(serviceId);
        }
    }

    // Turns a list of edges into "service -> services it directly depends on".
    private static Map<String, List<String>> buildAdjacencyList(List<DependencyEdge> edges) {
        Map<String, List<String>> graph = new HashMap<>();
        for (DependencyEdge edge : edges) {
            graph.computeIfAbsent(edge.from(), key -> new ArrayList<>()).add(edge.to());
        }
        return graph;
    }

    static List<String> shortestPath(Map<String, List<String>> graph, String from, String to) {
        Deque<String> queue = new ArrayDeque<>();
        Set<String> visited = new HashSet<>();
        Map<String, String> parent = new HashMap<>();

        queue.add(from);
        visited.add(from);

        while (!queue.isEmpty()) {
            String current = queue.poll();
            if (current.equals(to)) {
                return reconstructPath(parent, to);
            }
            for (String neighbor : graph.getOrDefault(current, List.of())) {
                if (visited.add(neighbor)) {
                    parent.put(neighbor, current);
                    queue.add(neighbor);
                }
            }
        }
        return List.of();
    }

    // Follows the parent links back from the target, then reverses the result.
    private static List<String> reconstructPath(Map<String, String> parent, String to) {
        List<String> path = new ArrayList<>();
        for (String node = to; node != null; node = parent.get(node)) {
            path.add(node);
        }
        Collections.reverse(path);
        return path;
    }

}
