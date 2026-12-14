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

import com.example.dependencyintelligence.dto.GraphNode;
import com.example.dependencyintelligence.dto.ServiceCriticality;

@Repository
public class DependencyGraphRepository {

    private final String queryUrl;
    private static final String NS = "https://example.org/deps#";
    private static final String PREFIX = "PREFIX : <" + NS + ">\n";

    public DependencyGraphRepository(@Value("${fuseki.query-url}") String queryUrl) {
        this.queryUrl = queryUrl;
    }

    public void ping() {
        try (RDFConnection conn = RDFConnection.queryConnect(queryUrl)) {
            conn.queryAsk("ASK {}");
        }
    }

    public List<String> findAllServices() {
        Query query = QueryFactory.create(PREFIX + """
                SELECT ?service WHERE {
                  ?service a :Service .
                } ORDER BY ?service
                """);
        return selectIds(query, "service");
    }

    // All services with their owning team and criticality.
    public List<GraphNode> findAllNodes() {
        Query query = QueryFactory.create(PREFIX + """
            SELECT ?service ?team ?criticality WHERE {
              ?service a        :Service ;
                       :ownedBy ?team .
              OPTIONAL { ?service :criticality ?criticality . }
            } ORDER BY ?service
            """);
        List<GraphNode> nodes = new ArrayList<>();
        try (RDFConnection conn = RDFConnection.queryConnect(queryUrl)) {
            conn.querySelect(query, row -> nodes.add(new GraphNode(
                    localId(row.getResource("service").getURI()),
                    localId(row.getResource("team").getURI()),
                    row.contains("criticality") ? row.getLiteral("criticality").getString() : null)));
        }
        return nodes;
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
            conn.querySelect(query, row -> ids.add(localId(row.getResource(variable).getURI()))
            );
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

    // "https://example.org/deps#frontend" -> "frontend"
    private static String localId(String uri) {
        return URI.create(uri).getFragment();
    }

    // All direct dependency edges in the graph.
    public List<DependencyEdge> findAllDependencyEdges() {
        Query query = QueryFactory.create(PREFIX + """
            SELECT ?from ?to WHERE {
              ?from :dependsOn ?to .
            } ORDER BY ?from ?to
            """);
        List<DependencyEdge> edges = new ArrayList<>();
        try (RDFConnection conn = RDFConnection.queryConnect(queryUrl)) {
            conn.querySelect(query, row -> edges.add(new DependencyEdge(
                    localId(row.getResource("from").getURI()),
                    localId(row.getResource("to").getURI()))));
        }
        return edges;
    }

    public List<ServiceCriticality> findServicesByDependentCount() {
        Query query = QueryFactory.create(PREFIX + """
            SELECT ?service ?team ?criticality (COUNT(DISTINCT ?dependent) AS ?dependents)
            WHERE {
              ?service a        :Service ;
                       :ownedBy ?team .
              OPTIONAL { ?service :criticality ?criticality . }
              OPTIONAL { ?dependent :dependsOn+ ?service . }
            }
            GROUP BY ?service ?team ?criticality
            ORDER BY DESC(?dependents) ?service
            """);
        List<ServiceCriticality> results = new ArrayList<>();
        try (RDFConnection conn = RDFConnection.queryConnect(queryUrl)) {
            conn.querySelect(query, row -> results.add(new ServiceCriticality(
                    localId(row.getResource("service").getURI()),
                    localId(row.getResource("team").getURI()),
                    row.contains("criticality") ? row.getLiteral("criticality").getString() : null,
                    row.getLiteral("dependents").getInt())));
        }
        return results;
    }

}
