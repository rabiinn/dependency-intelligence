package com.example.dependencyintelligence.service;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import org.junit.jupiter.api.Test;

class ShortestPathTest {

    @Test
    void findsPathAlongDependencyArrows() {
        Map<String, List<String>> graph = Map.of(
                "a", List.of("b"),
                "b", List.of("c"));

        List<String> path = DependencyService.shortestPath(graph, "a", "c");

        assertThat(path).containsExactly("a", "b", "c");
    }

    @Test
    void picksShortestRouteWhenSeveralExist() {
        // a -> b -> c -> d   (3 hops)
        // a -> d             (1 hop)
        Map<String, List<String>> graph = Map.of(
                "a", List.of("b", "d"),
                "b", List.of("c"),
                "c", List.of("d"));

        List<String> path = DependencyService.shortestPath(graph, "a", "d");

        assertThat(path).containsExactly("a", "d");
    }

    @Test
    void returnsEmptyPathWhenNotConnected() {
        Map<String, List<String>> graph = Map.of(
                "a", List.of("b"),
                "x", List.of("y"));

        List<String> path = DependencyService.shortestPath(graph, "a", "y");

        assertThat(path).isEmpty();
    }

    @Test
    void doesNotWalkArrowsBackwards() {
        Map<String, List<String>> graph = Map.of("a", List.of("b"));

        List<String> path = DependencyService.shortestPath(graph, "b", "a");

        assertThat(path).isEmpty();
    }

    @Test
    void pathFromServiceToItselfContainsOnlyThatService() {
        Map<String, List<String>> graph = Map.of("a", List.of("b"));

        List<String> path = DependencyService.shortestPath(graph, "a", "a");

        assertThat(path).containsExactly("a");
    }

    @Test
    void terminatesOnCycles() {
        // a -> b -> a (cycle), target z is unreachable
        Map<String, List<String>> graph = Map.of(
                "a", List.of("b"),
                "b", List.of("a"));

        List<String> path = DependencyService.shortestPath(graph, "a", "z");

        assertThat(path).isEmpty();
    }
}
