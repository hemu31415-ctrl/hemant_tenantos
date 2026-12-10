# TenantOS – Multi-Tenant B2B SaaS Platform

A secure, scalable, multi-tenant SaaS platform built using the MERN stack, designed to provide isolated business environments, dynamic tenant routing, advanced role-based access control, and customizable user interfaces.

## Project Overview

TenantOS is an enterprise-oriented Business-to-Business (B2B) SaaS platform where multiple companies can use the same application while keeping their data, users, permissions, and branding separate.

Each organization (tenant) accesses its own workspace through a unique subdomain, such as:

- `company-a.tenantos.com`
- `company-b.tenantos.com`

The platform is designed to prevent cross-tenant data access and provide flexible user permissions and tenant-specific customization.

## Problem Statement

Traditional multi-tenant applications often rely on manually filtering records using company identifiers. Incorrect filtering can expose one organization's data to another.

TenantOS addresses this challenge through dynamic tenant identification, database isolation strategies, and permission-based access control.

## Key Features and Modules

### 1. Dynamic Tenant Routing
- Identify tenants through wildcard subdomains.
- Resolve tenant information using a master database.
- Implement Express.js middleware for tenant identification.
- Attach the appropriate tenant context to incoming requests.

### 2. Data Isolation
- Implement tenant-specific data separation using MongoDB.
- Evaluate Database-per-Tenant or Tenant-ID-based sharding.
- Use Mongoose connection pooling where appropriate.
- Prevent unauthorized cross-tenant data access.

### 3. Advanced Role-Based Access Control (RBAC)
- Implement dynamic permissions using Subject → Action → Resource.
- Support Admin, Manager, and Viewer roles.
- Allow granular and customizable permissions.
- Protect backend routes using authorization middleware.

### 4. White-Label User Interface
- Build a React-based tenant-aware dashboard.
- Fetch tenant-specific branding configurations.
- Dynamically apply logos, colors, and themes.
- Use React Context and CSS variables for theme management.

### 5. Metered Billing and Usage Tracking
- Integrate Stripe metered billing.
- Track API usage separately for each tenant.
- Implement a Node.js scheduled job to synchronize usage data.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, React Router, Styled Components |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication & Authorization | JWT, Custom RBAC |
| Billing | Stripe |
| Version Control | Git, GitHub |

## Project Architecture

The project follows a modular architecture:

- **Frontend:** Tenant-aware React application.
- **Backend:** Express.js API and middleware.
- **Database:** Master database and tenant data storage.
- **Authorization:** Dynamic role and permission management.
- **Billing:** Tenant-level API usage tracking and metered billing.

The final database isolation strategy will be documented during implementation.

## Development Roadmap

| Timeline | Planned Work |
|---|---|
| Week 1 | Wildcard subdomain handling, tenant resolution, master database mapping, frontend host detection |
| Week 2 | Mongoose connection pooling, tenant data segregation, dynamic branding and theme management |
| Mid-Project Review | Cross-tenant security testing and tenant-specific theme verification |
| Week 3 | RBAC engine, granular permissions, protected routes, role management interface |
| Week 4 | Stripe metered billing, API usage tracking, scheduled synchronization, dashboard refinement |
| Final Review | Integration, testing, documentation, security validation and demonstration |

## Repository Structure

```text
TenantOS/
├── frontend/
├── backend/
├── docs/
├── tests/
├── .github/
├── .env.example
├── .gitignore
└── README.md
```

The folders will be expanded as the corresponding modules are implemented.

## Team Contributions

This project is being developed collaboratively by a four-member team.

| Team Member | Responsibility |
|---|---|
| Member 1 | Dynamic Tenant Routing – Node.js and Express.js |
| Member 2 | MongoDB Architecture and Data Isolation |
| Member 3 | RBAC, Authentication and Billing |
| Member 4 | React Frontend and White-Label UI |

Individual contributions will be tracked through Git branches, commits, and pull requests.

## Getting Started

### Prerequisites

Install the following before running the application:

- Node.js
- npm
- MongoDB
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/akshayagujja1805-web/TenantOS.git
```

Navigate into the project:

```bash
cd TenantOS
```

Frontend and backend installation instructions will be added as their applications are initialized.

### Environment Configuration

Create environment files based on the provided `.env.example` template.

Never commit actual credentials, database connection strings, JWT secrets, or Stripe secret keys to GitHub.

## Security Considerations

- Enforce strict tenant-level data isolation.
- Validate tenant identity on incoming requests.
- Protect API routes with authentication and authorization middleware.
- Prevent cross-tenant data access.
- Store sensitive configuration in environment variables.
- Test access permissions across different tenant accounts.

## Project Status

**Status:** Initial Repository Setup

Development is planned in stages according to the four-week roadmap. Features will be marked complete as they are implemented and tested.

## License

License to be determined.

---

**TenantOS – One Platform. Multiple Tenants. Securely Isolated.**

## TenantOS - Multi-Tenant SaaS Platform

TenantOS is a multi-tenant software platform designed to help organizations manage their data and operations in a structured environment.

### Key Features
- Separate workspaces for different tenants.
- Organized tenant data management.
- Scalable architecture.
- Centralized application management.

### Development
This project is developed collaboratively using Git and GitHub.
