# Dependency Intelligence
[Deutsch](README.de.md) · **English**
**Understand dependencies. Analyse impact. Make informed decisions.**

Dependency Intelligence is a full-stack web application that models a software landscape as a **semantic knowledge graph using RDF**. It enables users to explore service dependencies, analyse potential system failures and identify critical components through an interactive graph interface.

The project combines modern web application development with semantic data modelling, graph database technology and an automated deployment pipeline.

![Dependency Intelligence – Graph Explorer](docs/Screenshot.png)

## Key Features

- **Interactive Graph Explorer:** Visualise services and their dependencies in a layered graph. Select individual services to explore their relationships and potential impact.
- **Impact Analysis:** Identify all services affected by an outage, including indirect dependencies, and determine which teams are responsible.
- **Criticality Analysis:** Rank services by their number of transitive dependents to identify potential single points of failure.
- **Dependency Path Finding:** Calculate the shortest dependency chain between two services using breadth-first search.
- **Semantic Data Validation:** Validate RDF data against SHACL constraints to ensure data consistency and integrity.

## Architecture

The application follows a containerised three-tier architecture, separating the frontend, backend and graph database.

 
```mermaid
flowchart LR
    browser[Browser] --> nginx["frontend<br/>nginx + React"]
    nginx -- "/api/*" --> api["api<br/>Spring Boot"]
    api -- "SPARQL over HTTP" --> fuseki[("fuseki<br/>Apache Jena Fuseki")]
    ttl["data/*.ttl"] -- "scripts/load-data.sh" --> fuseki
    shapes["data/shapes.ttl"] -- "scripts/validate-data.sh" --> fuseki
```

| Component | Responsibility |
|---|---|
| Frontend | Interactive user interface, graph visualisation and API integration |
| Backend | REST API, business logic, SPARQL queries and dependency analysis |
| Graph Database | RDF storage, semantic relationships and graph queries |

The frontend communicates with the backend through a REST API. The backend accesses the graph database using Apache Jena and SPARQL.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Backend | Java 21, Spring Boot, Apache Jena |
| API & Data Access | REST, SPARQL 1.1, RDFConnection |
| Graph Technology | RDF, Turtle, RDFS, SHACL, Apache Jena Fuseki |
| Database Concepts | Semantic data modelling, named graphs, graph traversal |
| Testing | JUnit 5, Mockito, AssertJ |
| Infrastructure | Docker, Docker Compose, Nginx |
| CI/CD & Security | GitHub Actions, Docker Buildx, Trivy, GitHub Container Registry, Dependabot |

## Semantic Data Modelling

A central part of the project is representing software dependencies through a semantic data model.

Instead of using conventional relational tables, the application represents services, teams and their relationships as RDF triples.

Example:

```turtle
:orderService  a           :Service ;
               :dependsOn  :paymentService, :postgresDb ;
               :ownedBy    :teamCheckout ;
               :criticality "high" .
```

The project uses:

- **RDF:** Represents services and their relationships as subject-predicate-object triples.
- **RDFS:** Defines the vocabulary and relationships within the domain ontology.
- **SPARQL 1.1:** Queries the knowledge graph, including transitive dependencies through property paths.
- **SHACL:** Defines validation rules to ensure that graph data conforms to the expected model.

The ontology, application data and validation shapes are maintained separately. This separation allows the data model to evolve independently from the underlying application data.

## Software Engineering & Requirements

The application was designed around explicit functional and non-functional requirements.

### Functional Requirements

- Retrieve and visualise all registered services.
- Identify direct and indirect dependencies between services.
- Analyse the impact of a service outage.
- Identify the teams responsible for affected services.
- Rank services according to their dependency impact.
- Calculate the shortest dependency path between two services.
- Validate semantic data before accepting it into the system.

### Non-functional Requirements

- **Security:** Validate user input and use parameterised SPARQL queries to prevent injection.
- **Reliability:** Handle unavailable graph database connections with appropriate HTTP status codes.
- **Maintainability:** Separate frontend, backend, data model and infrastructure concerns.
- **Operability:** Provide application health, liveness and readiness endpoints.
- **Reproducibility:** Run the complete application through Docker Compose.
- **Traceability:** Tag published container images with their corresponding Git commit SHA.

## CI/CD & Deployment Pipeline

The project includes an automated CI/CD pipeline implemented with GitHub Actions.

```mermaid
flowchart LR
    trigger["Pull Request / Push"] --> tests["Backend Tests"]
    trigger --> validation["RDF / SHACL Validation"]
    tests --> build["Docker Build"]
    validation --> build
    build --> scan["Trivy Security Scan"]
    scan --> publish["Publish to GHCR"]
```

The pipeline consists of the following stages:

1. **Automated Testing:** Compile the backend and execute unit tests.
2. **Data Validation:** Start a temporary Apache Jena Fuseki instance, load the RDF data and validate it against the SHACL constraints.
3. **Containerisation:** Build frontend and backend Docker images using reusable GitHub Actions workflows and Docker Buildx.
4. **Security Scanning:** Scan container images with Trivy and check for fixable CRITICAL and HIGH vulnerabilities.
5. **Image Publishing:** Publish validated images to GitHub Container Registry. Publishing is restricted to the `main` branch.
6. **Dependency Management:** Use Dependabot to monitor and update Maven, npm, Docker and GitHub Actions dependencies.

Additional implementation details include multi-stage Docker builds, non-root container execution, Docker layer caching and native ARM builds.

## Getting Started

### Prerequisites

- Docker
- Docker Compose

### Run the application

```bash
git clone https://github.com/rabiinn/dependency-intelligence.git
cd dependency-intelligence

cp .env.example .env
# Configure ADMIN_PASSWORD in .env

docker compose up -d --build

./scripts/load-data.sh
./scripts/validate-data.sh
```

Open the application at:

**http://localhost:3000**

### Local Development

Start the graph database:

```bash
docker compose up -d fuseki
./scripts/load-data.sh
```

Start the backend:

```bash
cd dependency-intelligence-api
./mvnw spring-boot:run
```

Start the frontend in a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

## REST API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/services` | Retrieve all services |
| GET | `/api/services/{id}/impact` | Analyse the impact of a service outage |
| GET | `/api/services/critical` | Rank services by dependency impact |
| GET | `/api/paths?from={a}&to={b}` | Find the shortest dependency path |
| GET | `/api/graph` | Retrieve services and dependency relationships |
| GET | `/actuator/health` | Check application health |

## Technical Design Decisions

Some of the central architectural and technical decisions include:

- **RDF instead of a conventional relational model:** Representing relationships as triples enables flexible semantic modelling and graph-based queries.
- **SPARQL for graph queries:** Property paths allow direct and transitive dependencies to be queried without manually traversing the graph.
- **SHACL for data integrity:** Explicit validation constraints ensure that graph data conforms to the defined semantic model.
- **Breadth-first search for path finding:** Java handles shortest-path calculation because SPARQL property paths establish reachability but do not return the shortest path itself.
- **Separation of concerns:** The React frontend, Spring Boot backend and Fuseki graph database are independently structured components.
- **Containerised deployment:** Docker Compose provides a reproducible environment, while GitHub Actions automates testing, building and security validation.

## Project Structure

```text
.
├── data/                          # RDF ontology, data and SHACL shapes
├── scripts/                       # Data loading and validation scripts
├── dependency-intelligence-api/   # Spring Boot REST API
├── frontend/                      # React + TypeScript application
├── docker-compose.yml
└── .github/                       # CI/CD workflows and Dependabot
```

## Planned Future Improvements

- Deploy the application to AWS using Terraform.
- Extend monitoring with Prometheus and Grafana.
- Generate TypeScript API types from an OpenAPI specification.

---

**Built with React, TypeScript, Java, Spring Boot, RDF and Apache Jena.**
