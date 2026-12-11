package com.example.dependencyintelligence.service;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import static org.mockito.ArgumentMatchers.anyString;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import org.mockito.junit.jupiter.MockitoExtension;

import com.example.dependencyintelligence.dto.ImpactResponse;
import com.example.dependencyintelligence.dto.PathResponse;
import com.example.dependencyintelligence.error.ServiceNotFoundException;
import com.example.dependencyintelligence.repository.DependencyEdge;
import com.example.dependencyintelligence.repository.DependencyGraphRepository;

@ExtendWith(MockitoExtension.class)
class DependencyServiceTest {

    @Mock
    private DependencyGraphRepository repository;

    @InjectMocks
    private DependencyService service;

    @Test
    void impactOfUnknownServiceThrowsNotFound() {
        when(repository.exists("ghost")).thenReturn(false);

        assertThatThrownBy(() -> service.getImpact("ghost"))
                .isInstanceOf(ServiceNotFoundException.class)
                .hasMessageContaining("ghost");

        verify(repository, never()).findDependents(anyString());
    }

    @Test
    void impactCombinesDependentsAndTeams() {
        when(repository.exists("db")).thenReturn(true);
        when(repository.findDependents("db")).thenReturn(List.of("api", "web"));
        when(repository.findAffectedTeams("db")).thenReturn(List.of("teamCore"));

        ImpactResponse impact = service.getImpact("db");

        assertThat(impact.service()).isEqualTo("db");
        assertThat(impact.affectedServices()).containsExactly("api", "web");
        assertThat(impact.affectedTeams()).containsExactly("teamCore");
    }

    @Test
    void pathToUnknownServiceThrowsNotFound() {
        when(repository.exists("web")).thenReturn(true);
        when(repository.exists("ghost")).thenReturn(false);

        assertThatThrownBy(() -> service.getPath("web", "ghost"))
                .isInstanceOf(ServiceNotFoundException.class);

        verify(repository, never()).findAllDependencyEdges();
    }

    @Test
    void pathIsComputedFromRepositoryEdges() {
        when(repository.exists("web")).thenReturn(true);
        when(repository.exists("db")).thenReturn(true);
        when(repository.findAllDependencyEdges()).thenReturn(List.of(
                new DependencyEdge("web", "api"),
                new DependencyEdge("api", "db")));

        PathResponse response = service.getPath("web", "db");

        assertThat(response.path()).containsExactly("web", "api", "db");
    }
}
