# Backend

Express + Prisma + PostgreSQL.

All source paths below are relative to `backend/` unless specified otherwise.

# Architecture

- `src/core/<module>/`: fundamental application functionality such as authentication, users and spaces.
- `src/features/<feature>/`: built-in space functionality that does not require activation, such as encyclopedia and notes.
- `src/plugins/<plugin>/`: optional space functionality that can be activated or deactivated per space, such as forum and blog.
- `src/shared/`: feature-independent infrastructure, including middleware, errors, validators, configuration and the Prisma client.
- Each module, feature and plugin owns its routes, controllers, services and domain-specific logic.
- Keep domain-specific logic within its owning module.

## Dependencies

- Features and plugins may import from core and shared.
- Core may import from shared.
- Core never imports from features or plugins.
- Shared never imports from core, features or plugins.
- Features and plugins never import from one another or from sibling features or plugins.
- Cross-domain business logic belongs in the appropriate core module when it represents fundamental application functionality.
- Shared infrastructure belongs in shared.
- Do not introduce circular dependencies.

# Responsibilities

- Routes define endpoints and compose middleware.
- Controllers handle HTTP input and output.
- Services contain business logic and database operations.
- Middleware handles reusable request processing, authentication and authorization.
- Keep controllers thin and services independent of Express.
- Do not pass Express request or response objects into services.
- Reuse existing middleware, validators, services and error types.

# File naming

- `<module>.controllers.js`
- `<module>.inputs.js`
- `<module>.outputs.js`
- `<module>.routes.js`
- `<module>.services.js`

Follow existing naming, directory and module conventions.

# Space isolation

Applies to all space-owned resources, including core, features and plugins.

- Scope all space-owned data to its owning space.
- Verify that the authenticated user has the required access and permissions.
- Never trust a client-provided space identifier without authorization.
- Apply space isolation to reads, creates, updates, deletes and relation lookups.
- Scope database operations to the authorized space wherever applicable.
- Validate that referenced resources belong to the same space before creating or updating relations.
- Prevent cross-space access through resource identifiers, nested relations and indirect lookups.
- Reuse existing space authorization middleware and services.

# Features

- Features are built-in functionality available within spaces.
- Features do not require activation or deactivation.
- Do not apply plugin activation checks to features.
- Each feature owns its routes, controllers, services and Prisma models.
- Follow space isolation and authorization requirements.

# Plugins

- Plugins are optional functionality activated or deactivated per space.
- Each plugin owns its routes, controllers, services and Prisma models.
- Verify that the plugin is activated for the authorized space before processing requests that require an active plugin.
- Plugin management endpoints must remain accessible to appropriately authorized users regardless of activation state.
- Do not bypass plugin activation checks.
- Preserve existing plugin data when deactivating a plugin unless explicit deletion is requested.
- Follow space isolation and authorization requirements.

# Database

- Prisma schemas in `prisma/schema/models/` are the source of truth.
- Read relevant schema models before modifying database queries or schemas.
- Follow existing model, field, relation and database table naming conventions.
- Feature-specific and plugin-specific Prisma models use their owning feature or plugin name as a prefix.
- Use Prisma Client for database operations.
- Avoid raw SQL unless Prisma cannot express the operation.
- Never interpolate untrusted input into raw SQL.
- Use `select` and `include` deliberately.
- Retrieve only fields and relations required by the operation.
- Never expose password hashes, tokens or other sensitive fields in API responses.
- Avoid N+1 queries and unnecessary database round trips.
- Use transactions for multi-step writes that must succeed or fail atomically.
- Enforce data integrity through appropriate database constraints.
- Preserve existing constraints, indexes and relations unless changes are required.

# Migrations

- Modify the relevant Prisma schema before creating a migration.
- Create migrations using `prisma migrate dev` in the local development environment.
- Never modify, merge or delete existing migrations.
- Never reset the database or perform destructive operations without explicit approval.
- Do not use `prisma db push` as a substitute for migrations.
- Follow existing Docker
