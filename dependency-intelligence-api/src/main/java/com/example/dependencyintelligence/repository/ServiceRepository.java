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
    private static final String NS = "https://example.org/deps#";

    public ServiceRepository(@Value("${fuseki.query-url}") String queryUrl) {
        this.queryUrl = queryUrl;
    }

    public List<String> findAllServices() {
        String sparql = """
                        PREFIX : <%s>
            SELECT ?service WHERE {
              ?service a :Service .
            } ORDER BY ?service
                        """.formatted(NS);

        List<String> results = new ArrayList<>();
        try (RDFConnection conn = RDFConnection.queryConnect(queryUrl)) {
            conn.querySelect(sparql, row -> {
                String uri = row.getResource("service").getURI();
                String serviceId = URI.create(uri).getFragment();
                results.add(serviceId);
            });
        }
        return results;
    }
}
