# Dependency Intelligence

[English](README.md) · **Deutsch**

**Abhängigkeiten verstehen. Auswirkungen analysieren. Fundierte Entscheidungen treffen.**

Dependency Intelligence ist eine Full-Stack-Webanwendung, die eine Softwarelandschaft mithilfe von RDF als **semantischen Wissensgraphen** abbildet. Sie ermöglicht es, Abhängigkeiten zwischen Services zu untersuchen, potenzielle Systemausfälle zu analysieren und kritische Komponenten über eine interaktive Graph-Oberfläche zu identifizieren.

Das Projekt verbindet moderne Webentwicklung mit semantischer Datenmodellierung, Graph-Datenbanktechnologie und einer automatisierten Deployment-Pipeline.

![Dependency Intelligence – Graph Explorer](docs/Screenshot.png)

## Kernfunktionen

- **Interaktiver Graph Explorer:** Visualisierung von Services und ihren Abhängigkeiten in einem geschichteten Graphen. Einzelne Services können ausgewählt und ihre Beziehungen sowie möglichen Auswirkungen untersucht werden.
- **Impact-Analyse:** Ermittlung aller Services, die von einem Ausfall betroffen wären – einschließlich indirekter Abhängigkeiten – sowie der jeweils verantwortlichen Teams.
- **Kritikalitätsanalyse:** Bewertung von Services anhand der Anzahl ihrer transitiv abhängigen Services, um potenzielle Single Points of Failure zu identifizieren.
- **Pfadermittlung:** Berechnung der kürzesten Abhängigkeitskette zwischen zwei Services mithilfe der Breitensuche (Breadth-First Search).
- **Semantische Datenvalidierung:** Prüfung der RDF-Daten anhand von SHACL-Constraints, um Konsistenz und Datenintegrität sicherzustellen.

## Architektur

Die Anwendung basiert auf einer containerisierten Drei-Schichten-Architektur, die Frontend, Backend und Graph-Datenbank voneinander trennt.

```mermaid
flowchart LR
    browser[Browser] --> nginx["frontend<br/>nginx + React"]
    nginx -- "/api/*" --> api["api<br/>Spring Boot"]
    api -- "SPARQL over HTTP" --> fuseki[("fuseki<br/>Apache Jena Fuseki")]
    ttl["data/*.ttl"] -- "scripts/load-data.sh" --> fuseki
    shapes["data/shapes.ttl"] -- "scripts/validate-data.sh" --> fuseki
```

| Komponente | Aufgabe |
|---|---|
| Frontend | Interaktive Benutzeroberfläche, Graph-Visualisierung und Anbindung an die API |
| Backend | REST-API, Geschäftslogik, SPARQL-Abfragen und Abhängigkeitsanalysen |
| Graph-Datenbank | Speicherung von RDF-Daten, semantischen Beziehungen und Ausführung von Graph-Abfragen |

Das Frontend kommuniziert über eine REST-API mit dem Backend. Für den Zugriff auf die Graph-Datenbank verwendet das Backend Apache Jena und SPARQL.

## Technologie-Stack

| Bereich | Technologien |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Backend | Java 21, Spring Boot, Apache Jena |
| API & Datenzugriff | REST, SPARQL 1.1, RDFConnection |
| Graph-Technologien | RDF, Turtle, RDFS, SHACL, Apache Jena Fuseki |
| Datenbankkonzepte | Semantische Datenmodellierung, Named Graphs, Graph-Traversierung |
| Testing | JUnit 5, Mockito, AssertJ |
| Infrastruktur | Docker, Docker Compose, Nginx |
| CI/CD & Sicherheit | GitHub Actions, Docker Buildx, Trivy, GitHub Container Registry, Dependabot |

## Semantische Datenmodellierung

Ein wesentlicher Bestandteil des Projekts ist die Abbildung von Softwareabhängigkeiten mithilfe eines semantischen Datenmodells.

Anstelle klassischer relationaler Tabellen werden Services, Teams und ihre Beziehungen als RDF-Tripel modelliert.

Beispiel:

```turtle
:orderService  a           :Service ;
               :dependsOn  :paymentService, :postgresDb ;
               :ownedBy    :teamCheckout ;
               :criticality "high" .
```

Dabei kommen folgende Technologien zum Einsatz:

- **RDF:** Beschreibt Services und ihre Beziehungen mithilfe von Subjekt-Prädikat-Objekt-Tripeln.
- **RDFS:** Definiert das Vokabular sowie Klassen und Eigenschaften innerhalb der Domänenontologie.
- **SPARQL 1.1:** Ermöglicht Abfragen auf dem Wissensgraphen, einschließlich transitiver Abhängigkeiten mithilfe von Property Paths.
- **SHACL:** Definiert Validierungsregeln, mit denen die Konformität der Graph-Daten zum vorgesehenen Datenmodell überprüft wird.

Ontologie, Anwendungsdaten und Validierungsregeln werden getrennt voneinander verwaltet. Dadurch kann das Datenmodell unabhängig von den konkreten Anwendungsdaten weiterentwickelt werden.

## Software Engineering & Anforderungen

Bei der Entwicklung wurden sowohl funktionale als auch nicht-funktionale Anforderungen explizit berücksichtigt.

### Funktionale Anforderungen

- Alle registrierten Services abrufen und visualisieren.
- Direkte und indirekte Abhängigkeiten zwischen Services ermitteln.
- Auswirkungen eines Service-Ausfalls analysieren.
- Verantwortliche Teams für betroffene Services identifizieren.
- Services anhand ihrer Auswirkungen auf abhängige Komponenten priorisieren.
- Den kürzesten Abhängigkeitspfad zwischen zwei Services berechnen.
- Semantische Daten vor ihrer Übernahme in das System validieren.

### Nicht-funktionale Anforderungen

- **Sicherheit:** Benutzereingaben validieren und parametrisierte SPARQL-Abfragen verwenden, um Injection-Angriffe zu verhindern.
- **Zuverlässigkeit:** Nicht verfügbare Verbindungen zur Graph-Datenbank angemessen behandeln und geeignete HTTP-Statuscodes zurückgeben.
- **Wartbarkeit:** Frontend, Backend, Datenmodell und Infrastruktur klar voneinander trennen.
- **Betriebsfähigkeit:** Health-, Liveness- und Readiness-Endpunkte bereitstellen.
- **Reproduzierbarkeit:** Die gesamte Anwendung über Docker Compose starten können.
- **Nachvollziehbarkeit:** Veröffentlichte Container-Images mit der zugehörigen Git-Commit-SHA kennzeichnen.


## CI/CD & Deployment-Pipeline

Das Projekt verfügt über eine automatisierte CI/CD-Pipeline auf Basis von GitHub Actions.

```mermaid
flowchart LR
    trigger["Pull Request / Push"] --> tests["Backend Tests"]
    trigger --> validation["RDF / SHACL Validation"]
    tests --> build["Docker Build"]
    validation --> build
    build --> scan["Trivy Security Scan"]
    scan --> publish["Publish to GHCR"]
```

Die Pipeline umfasst folgende Schritte:

1. **Automatisierte Tests:** Kompilierung des Backends und Ausführung der Unit-Tests.
2. **Datenvalidierung:** Start einer temporären Apache-Jena-Fuseki-Instanz, Laden der RDF-Daten und Validierung anhand der definierten SHACL-Constraints.
3. **Containerisierung:** Erstellung der Frontend- und Backend-Docker-Images mithilfe wiederverwendbarer GitHub-Actions-Workflows und Docker Buildx.
4. **Sicherheitsprüfung:** Analyse der Container-Images mit Trivy auf behebbare Sicherheitslücken der Schweregrade CRITICAL und HIGH.
5. **Veröffentlichung der Images:** Bereitstellung der validierten Images in der GitHub Container Registry. Die Veröffentlichung ist auf den `main`-Branch beschränkt.
6. **Abhängigkeitsmanagement:** Dependabot überwacht und aktualisiert Abhängigkeiten von Maven, npm, Docker und GitHub Actions.

Weitere technische Maßnahmen umfassen Multi-Stage-Docker-Builds, die Ausführung der Container ohne Root-Rechte, Docker-Layer-Caching und native ARM-Builds.

## Erste Schritte

### Voraussetzungen

- Docker
- Docker Compose

### Anwendung starten

```bash
git clone https://github.com/rabiinn/dependency-intelligence.git
cd dependency-intelligence

cp .env.example .env
# ADMIN_PASSWORD in .env konfigurieren

docker compose up -d --build

./scripts/load-data.sh
./scripts/validate-data.sh
```

Anschließend ist die Anwendung unter folgender Adresse erreichbar:

**http://localhost:3000**

### Lokale Entwicklung

Zunächst die Graph-Datenbank starten:

```bash
docker compose up -d fuseki
./scripts/load-data.sh
```

Backend starten:

```bash
cd dependency-intelligence-api
./mvnw spring-boot:run
```

Frontend in einem separaten Terminal starten:

```bash
cd frontend
npm install
npm run dev
```

## REST-API

| Methode | Endpunkt | Beschreibung |
|---|---|---|
| GET | `/api/services` | Alle Services abrufen |
| GET | `/api/services/{id}/impact` | Auswirkungen eines Service-Ausfalls analysieren |
| GET | `/api/services/critical` | Services nach ihrem Einfluss auf abhängige Komponenten priorisieren |
| GET | `/api/paths?from={a}&to={b}` | Kürzesten Abhängigkeitspfad ermitteln |
| GET | `/api/graph` | Services und ihre Abhängigkeitsbeziehungen abrufen |
| GET | `/actuator/health` | Zustand der Anwendung überprüfen |

## Technische Architekturentscheidungen

Zu den zentralen Architektur- und Technologieentscheidungen gehören:

- **RDF statt eines klassischen relationalen Datenmodells:** Die Darstellung von Beziehungen als Tripel ermöglicht eine flexible semantische Modellierung und graphbasierte Abfragen.
- **SPARQL für Graph-Abfragen:** Property Paths ermöglichen die Ermittlung direkter und transitiver Abhängigkeiten, ohne den Graphen manuell durchlaufen zu müssen.
- **SHACL zur Sicherstellung der Datenintegrität:** Explizite Validierungsregeln stellen sicher, dass die Graph-Daten dem definierten semantischen Modell entsprechen.
- **Breitensuche zur Pfadermittlung:** Die Berechnung des kürzesten Pfads erfolgt in Java, da SPARQL Property Paths zwar Erreichbarkeit prüfen, aber nicht unmittelbar den kürzesten Pfad zurückliefern.
- **Trennung der Verantwortlichkeiten:** React-Frontend, Spring-Boot-Backend und Fuseki-Graph-Datenbank sind als eigenständige Komponenten strukturiert.
- **Containerisiertes Deployment:** Docker Compose stellt eine reproduzierbare Laufzeitumgebung bereit, während GitHub Actions Tests, Builds und Sicherheitsprüfungen automatisiert.

## Projektstruktur

```text
.
├── data/                          # RDF-Ontologie, Daten und SHACL-Shapes
├── scripts/                       # Skripte zum Laden und Validieren der Daten
├── dependency-intelligence-api/   # Spring-Boot-REST-API
├── frontend/                      # React + TypeScript-Anwendung
├── docker-compose.yml
└── .github/                       # CI/CD-Workflows und Dependabot
```

## Geplante Erweiterungen

- Deployment der Anwendung auf AWS mithilfe von Terraform.
- Erweiterung des Monitorings durch Prometheus und Grafana.
- Generierung von TypeScript-API-Typen auf Basis einer OpenAPI-Spezifikation.

---

**Entwickelt mit React, TypeScript, Java, Spring Boot, RDF und Apache Jena.**
