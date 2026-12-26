# Cloud Veterinary Management System

[![Integration Tests](https://github.com/supermanzana-git/cloud-vet-management-system/actions/workflows/integration.yml/badge.svg?branch=main)](https://github.com/supermanzana-git/cloud-vet-management-system/actions/workflows/integration.yml)
![Architecture](https://img.shields.io/badge/Architecture-Microservices-blue)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![AWS](https://img.shields.io/badge/AWS-EC2-FF9900?logo=amazonwebservices&logoColor=white)

A distributed veterinary management backend built with four microservices,
three database engines, REST APIs, and containerized infrastructure.

Originally developed as a two-person academic project at UTEC and deployed
on AWS EC2 through AWS Academy. The repository was subsequently refactored
to improve deployment reproducibility, configuration security, dependency
management, and automated integration testing.

## Engineering Highlights

- Four independent microservices implemented using Django, NestJS,
  ASP.NET Core, and FastAPI.
- Polyglot persistence using PostgreSQL, MySQL, and MongoDB.
- REST-based service-to-service communication and data aggregation.
- Centralized container orchestration with Docker Compose.
- TLS-encrypted communication between NestJS and MySQL.
- Automated integration testing with GitHub Actions.
- Environment-based credential management and dependency remediation.

## Architecture

The system separates responsibilities across four backend services.
Each persistence-oriented service manages its own database, while the
medical records service aggregates information from the other APIs.

```mermaid
flowchart LR
    Client["API Client"]

    subgraph Services["Application Services"]
        MS1["Patient Management - Django"]
        MS2["Consultations and Treatments - NestJS"]
        MS3["Medical Images - ASP.NET Core"]
        MS4["Medical Records - FastAPI"]
    end

    subgraph Databases["Persistence Layer"]
        PG[("PostgreSQL")]
        MY[("MySQL")]
        MG[("MongoDB / GridFS")]
    end

    Client --> MS1
    Client --> MS2
    Client --> MS3
    Client --> MS4

    MS1 --> PG
    MS2 -->|TLS| MY
    MS3 --> MG

    MS2 -->|Patient validation| MS1

    MS4 -->|Patient data| MS1
    MS4 -->|Clinical data| MS2
    MS4 -->|Image data| MS3
```

### Microservices

| Service | Technology | Database | Responsibility | Local Port |
|---|---|---|---|---:|
| Patient Management | Python, Django REST Framework | PostgreSQL 16 | Owner and pet registration | 8000 |
| Consultations and Treatments | TypeScript, NestJS, TypeORM | MySQL 8.4 | Clinical consultations, treatments, and patient validation | 3000 |
| Medical Images | C#, ASP.NET Core | MongoDB 7, GridFS | Image storage, metadata, and retrieval | 5000 |
| Medical Records | Python, FastAPI | - | Aggregation of distributed clinical information | 8004 |

## Technology Stack

| Category | Technologies |
|---|---|
| Languages | Python, TypeScript, C#, SQL |
| Backend | Django, Django REST Framework, NestJS, ASP.NET Core, FastAPI |
| Databases | PostgreSQL, MySQL, MongoDB |
| Persistence | Django ORM, TypeORM, MongoDB GridFS |
| Infrastructure | Docker, Docker Compose, AWS EC2 |
| Testing | Python unittest, requests |
| Continuous Integration | GitHub Actions |
| Version Control | Git, GitHub |

## Clinical Workflow

The application supports the following cross-service workflow:

1. Register a pet owner.
2. Register a pet associated with that owner.
3. Create a treatment.
4. Register a consultation after validating the pet through the patient service.
5. Upload a medical image associated with the consultation.
6. Retrieve the original image.
7. Aggregate clinical information into a medical record.

The automated integration tests exercise this workflow using actual API
requests and containerized databases, including rejection of consultations
associated with nonexistent patients.

## Getting Started

### Prerequisites

- Git
- Docker Engine or Docker Desktop
- Docker Compose V2

Node.js, Python, and the .NET SDK do not need to be installed locally
to build and run the application containers.

Python is required only to run the integration tests directly from the host.

### 1. Clone the repository

```bash
git clone https://github.com/supermanzana-git/cloud-vet-management-system.git
cd cloud-vet-management-system
```

### 2. Configure environment variables

Create a local environment file using the provided template.

Linux or macOS:

```bash
cp .env.example .env
```

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Replace the placeholder credentials with strong, unique values.

The configuration includes credentials for PostgreSQL, MySQL, MongoDB,
and the Django secret key.

Use URL-safe credentials for the MongoDB connection string.

Never commit the resulting `.env` file.

### 3. Start the application

```bash
docker compose config --quiet
docker compose up -d --build
```

Docker Compose builds the application images, initializes the databases,
configures service networking, and manages startup dependencies.

The `mysql-ca` initialization container distributes the MySQL CA
certificate to the consultation service through a dedicated volume.
It is expected to exit successfully after completing this operation.

### 4. Check container status

```bash
docker compose ps -a
```

The application services can be accessed through their respective local ports.

| Service | URL |
|---|---|
| Patient Management | http://127.0.0.1:8000 |
| Consultations and Treatments | http://127.0.0.1:3000 |
| Medical Images | http://127.0.0.1:5000 |
| Medical Records | http://127.0.0.1:8004 |

### 5. Stop the application

```bash
docker compose down
```

Named database volumes are preserved by default.

Use `docker compose down -v` only when intentionally deleting all
local database volumes and their contents.

## API Reference

The following endpoints are covered by the integration tests.

| Method | Endpoint | Service | Description |
|---|---|---|---|
| GET | `/` | All services | Health or availability check |
| POST | `/api/propietarios/` | MS1 | Register a pet owner |
| POST | `/api/mascotas/` | MS1 | Register a pet |
| POST | `/tratamientos` | MS2 | Create a treatment |
| POST | `/consultas` | MS2 | Register a consultation |
| POST | `/images/upload` | MS3 | Upload a medical image |
| GET | `/images/{id}` | MS3 | Retrieve an image |
| GET | `/historia/{id}` | MS4 | Retrieve an aggregated medical record by consultation ID |

## Automated Testing and Continuous Integration

The GitHub Actions workflow provisions a temporary Docker Compose
environment and executes integration tests against all four microservices.

The pipeline performs the following steps:

1. Checkout the repository.
2. Generate temporary database credentials.
3. Validate the Docker Compose configuration.
4. Build and start the services.
5. Install test dependencies.
6. Execute integration tests.
7. Collect container logs if a failure occurs.
8. Remove the temporary test environment and its volumes.

### Verified Results

The refactored system successfully passed both integration test cases
in GitHub Actions on December 26, 2026.

| Integration Test | Result |
|---|---|
| Service health checks across all four APIs | Passed |
| Complete clinical workflow | Passed |
| Total | 2/2 passed |

The clinical workflow test also verifies:

- Cross-service entity relationships.
- Patient validation before consultation creation.
- Byte-level integrity of uploaded and retrieved images.
- Aggregation of owner, patient, consultation, and image data.
- Rejection of consultations referencing nonexistent patients.

These tests verify the covered workflows; they do not represent exhaustive
test coverage of the application.

### Run Tests Locally

Start the Docker Compose environment before running the tests.

**Linux or macOS:**

```bash
python3 -m venv .venv
.venv/bin/python -m pip install requests==2.32.5
.venv/bin/python -m unittest discover -s tests -v
```

**Windows PowerShell:**

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install requests==2.32.5
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
```

The integration tests create synthetic records in the running databases.
Use a dedicated test environment.

## Security and Dependency Management

The December 2026 refactoring introduced several improvements:

- Removal of hardcoded credentials and historical infrastructure
  addresses from the current application configuration.
- Exclusion of environment files and generated build artifacts from
  version control.
- Environment-variable validation in the NestJS service.
- Temporary credentials for automated integration tests.
- TLS encryption and CA certificate validation for MySQL connections.
- Compatible dependency updates without forcing major framework upgrades.
- Local API port bindings restricted to the loopback interface.

### Dependency Audit

An npm dependency audit was performed on the NestJS microservice
before and after compatible dependency updates.

| Metric | Before | After |
|---|---:|---:|
| Total reported vulnerabilities | 40 | 28 |
| Production dependency vulnerabilities | 24 | 16 |
| Critical production vulnerabilities | 3 | 0 |
| High-severity production vulnerabilities | 14 | 7 |

The reported number of production dependency vulnerabilities
was reduced by approximately **33.3%**.

Audit command:

```bash
cd microservicio2
npm audit --omit=dev
```

These numbers represent an audit snapshot from December 26, 2026.
They are specific to the NestJS dependency tree and may change as new
vulnerabilities are disclosed.

Remaining vulnerabilities require further dependency upgrades and
compatibility testing.

## Cloud Deployment

The original academic implementation was deployed using AWS EC2
through the AWS Academy environment.

The current repository focuses on reproducible deployment through
Docker Compose and verification through GitHub-hosted CI runners.

The historical AWS environment is no longer maintained as an active
deployment for this portfolio project.

## Project Structure

```text
cloud-vet-management-system/
|-- .github/
|   `-- workflows/
|       `-- integration.yml
|-- microservicio1/
|   |-- app/
|   |-- Dockerfile
|   `-- requirements.txt
|-- microservicio2/
|   |-- src/
|   |-- Dockerfile
|   |-- package.json
|   `-- package-lock.json
|-- microservicio3/
|   |-- Controllers/
|   |-- Models/
|   |-- Services/
|   `-- Dockerfile
|-- microservicio4/
|   |-- app/
|   |-- Dockerfile
|   `-- requirements.txt
|-- tests/
|   `-- test_integration.py
|-- .env.example
|-- .gitignore
|-- docker-compose.yml
`-- README.md
```

## Limitations

This project is an academic software engineering and cloud computing
prototype, not a production-ready veterinary platform.

Further work would be required for production deployment, including:

- Comprehensive authentication and authorization.
- Remediation of remaining dependency vulnerabilities.
- Migration of legacy frameworks and runtimes to supported versions.
- Production-grade web servers and database schema migrations.
- Managed secrets, production TLS certificates, and hostname verification.
- Centralized logging, monitoring, backup, and recovery mechanisms.
- Broader unit, integration, load, and security testing.

Previously committed credentials must be considered exposed and rotated
or revoked if they are still active. Removing them from the current
configuration does not remove historical Git revisions.

## Project Background and Contributions

Originally developed as a collaborative two-person academic project
at the University of Engineering and Technology (UTEC).

My contributions included:

- Development and integration across the four microservices.
- Implementation of REST API functionality and inter-service communication.
- Containerization and cloud deployment.
- Refactoring of deployment and environment configuration.
- Dependency remediation and TLS configuration.
- Automated integration testing and continuous integration.

The original academic collaboration is preserved in the
[original project repository](https://github.com/Ivan-Alonso-Rodriguez/Proyecto-Cloud).

## Author

**Marco Apolinario**

Computer Science student at UTEC, interested in backend development,
distributed systems, software engineering, and cloud computing.

- [GitHub](https://github.com/supermanzana-git)
- [LinkedIn](https://www.linkedin.com/in/marco-esau-zinedine-apolinario-lainez/)