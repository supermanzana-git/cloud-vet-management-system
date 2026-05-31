# Cloud Computing Veterinary Management System

## Project Overview

This is a **microservices-based cloud computing project** designed to build a comprehensive veterinary management system. The platform integrates multiple specialized services to handle patient management, consultations, treatments, medical imaging, and medical records in a scalable and distributed architecture.

## Project Description

The Veterinary Management System is an enterprise-grade application built on cloud-native principles using Docker containerization and microservices architecture. This system enables veterinary clinics and animal health centers to efficiently manage:

- **Patient Information**: Complete patient profiles and medical histories
- **Consultation Management**: Scheduling and tracking of medical consultations
- **Treatment Records**: Documentation and management of treatments and procedures
- **Medical Imaging**: Upload, storage, and retrieval of diagnostic images
- **Medical Records**: Comprehensive medical history tracking and reporting

## Architecture

This project implements a **microservices architecture** with four independent services that communicate with each other:

### Microservices

1. **Microservicio 1 - Patient Management Service** (Django, Python)
   - REST API for patient data management
   - Patient registration and profile management
   - Technology: Django, Python

2. **Microservicio 2 - Consultation & Treatment Service** (NestJS, TypeScript)
   - Management of medical consultations
   - Treatment planning and tracking
   - Service-to-service communication with other microservices
   - Technology: NestJS, TypeScript

3. **Microservicio 3 - Image Storage Service** (.NET, C#)
   - Medical image upload and storage
   - Image metadata management
   - Secure image retrieval and processing
   - Technology: .NET Core, C#

4. **Microservicio 4 - Medical Records Service** (Python, FastAPI)
   - Patient medical history management
   - Integration with other microservices for data aggregation
   - Records generation and reporting
   - Technology: Python, FastAPI

## Technologies Stack

- **Backend Services**: Python (Django, FastAPI), NestJS (TypeScript), .NET Core (C#)
- **Containerization**: Docker, Docker Compose
- **Architecture Pattern**: Microservices
- **Communication**: REST APIs

## Prerequisites

Before running the project, ensure you have installed:

- Docker (v20.0 or higher)
- Docker Compose (v1.29 or higher)
- Git

## Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Ivan-Alonso-Rodriguez/Proyecto-Cloud.git
cd Proyecto-Cloud
```

### 2. Environment Configuration

Each microservice may require specific environment variables. Check the `.env` files or configuration files in each microservice directory.

### 3. Start All Services

To start all microservices using Docker Compose:

```bash
docker-compose up --build
```

This command will:
- Build all Docker images for each microservice
- Create and start all containers
- Set up networking between services
- Initialize databases if configured

### 4. Verify Services Status

Once all services are running, verify their health:

```bash
docker-compose ps
```

## Project Structure

```
Proyecto-Cloud/
├── microservicio1/          # Patient Management (Django)
│   ├── app/
│   ├── Dockerfile
│   └── requirements.txt
├── microservicio2/          # Consultation & Treatment (NestJS)
│   ├── src/
│   ├── Dockerfile
│   └── package.json
├── microservicio3/          # Image Storage (.NET)
│   ├── Controllers/
│   ├── Models/
│   ├── Services/
│   ├── Dockerfile
│   └── VetImagesService.csproj
├── microservicio4/          # Medical Records (FastAPI)
│   ├── app/
│   ├── Dockerfile
│   └── requirements.txt
├── docker-compose.yml       # Main orchestration file
└── README.md
```

## Service Endpoints

Each microservice exposes its own API endpoints. Refer to individual service documentation for specific endpoint details:

- **Microservicio 1**: Patient Management API
- **Microservicio 2**: Consultation & Treatment API
- **Microservicio 3**: Image Storage API
- **Microservicio 4**: Medical Records API

## Deployment

The project is containerized and can be deployed to:

- Docker Engine
- Kubernetes clusters
- Cloud platforms (AWS ECS, Google Cloud Run, Azure Container Instances)
- Docker Swarm

## Documentation

For detailed information about each microservice, please refer to the individual service directories and their respective documentation files.

## Support & Contribution

For issues, questions, or contributions, please refer to the project's GitHub repository.

---

**Project Status**: In Development  
**Last Updated**: May 2026