package com.example.dependencyintelligence.repository;
import java.net.URI;
import java.util.ArrayList;
import java.util.List;

import org.apache.jena.rdfconnection.RDFConnection;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Repository;

@Repository
public class ServiceRepository {

    private final String queryUrl;

    public ServiceRepository(@Value("${fuseki.query-url}") String queryUrl) {
        this.queryUrl = queryUrl;
    }

    public List<String> findAllServices() {
        String sparql = """
            PREFIX : <https://example.org/deps#>
            SELECT ?service WHERE {
              ?service a :Service .
            }
            """;

        List<String> results = new ArrayList<>();
        try (RDFConnection conn = RDFConnection.queryConnect(queryUrl)) {
            conn.querySelect(sparql, row -> {
                String uri = row.getResource("service").getURI();
                // TODO: turn "https://example.org/deps#frontend" into "frontend"
                String last = URI.create(uri).getFragment();
                results.add(last);
            });
        }
        return results;
    }
}