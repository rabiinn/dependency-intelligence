package com.example.dependencyintelligence.repository;

import java.net.URI;
import java.util.ArrayList;
import java.util.List;

import org.apache.jena.query.ParameterizedSparqlString;
import org.apache.jena.query.Query;
import org.apache.jena.query.QueryFactory;
import org.apache.jena.rdfconnection.RDFConnection;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Repository;

@Repository
public class DependencyGraphRepository {

    private final String queryUrl;
    private static final String NS = "https://example.org/deps#";
    private static final String PREFIX = "PREFIX : <" + NS + ">\n";

    public DependencyGraphRepository(@Value("${fuseki.query-url}") String queryUrl) {
        this.queryUrl = queryUrl;
    }

    public List<String> findAllServices() {
        Query query = QueryFactory.create(PREFIX + """
                SELECT ?service WHERE {
                  ?service a :Service .
                } ORDER BY ?service
                """);
        return selectIds(query, "service");
    }

    // All services that depend on the given service, directly or indirectly.
    public List<String> findDependents(String serviceId) {
        ParameterizedSparqlString pss = new ParameterizedSparqlString(PREFIX + """
                SELECT DISTINCT ?service WHERE {
                  ?target  a           :Service .
                  ?service :dependsOn+ ?target .
                } ORDER BY ?service
                """);
        pss.setIri("target", NS + serviceId);
        return selectIds(pss.asQuery(), "service");
    }

    // All teams that own a service affected by an outage of the given service.
    public List<String> findAffectedTeams(String serviceId) {
        ParameterizedSparqlString pss = new ParameterizedSparqlString(PREFIX + """
                SELECT DISTINCT ?team WHERE {
                  ?target  a           :Service .
                  ?service :dependsOn+ ?target .
                  ?service :ownedBy    ?team .
                } ORDER BY ?team
                """);
        pss.setIri("target", NS + serviceId);
        return selectIds(pss.asQuery(), "team");
    }

    // Runs a SELECT query and returns the local IDs bound to one variable.
    private List<String> selectIds(Query query, String variable) {
        List<String> ids = new ArrayList<>();
        try (RDFConnection conn = RDFConnection.queryConnect(queryUrl)) {
            conn.querySelect(query, row -> {
                String uri = row.getResource(variable).getURI();
                ids.add(URI.create(uri).getFragment());
            });
        }
        return ids;
    }

    public boolean exists(String serviceId) {
        ParameterizedSparqlString pss = new ParameterizedSparqlString(PREFIX + """
                ASK {
                  ?target a :Service .
                }
                """);
        pss.setIri("target", NS + serviceId);
        try (RDFConnection conn = RDFConnection.queryConnect(queryUrl)) {
            return conn.queryAsk(pss.asQuery());
        }
    }

}
