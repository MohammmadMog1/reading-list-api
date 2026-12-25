# Technical Decisions

This document records the main technical decisions made during the development of the Reading List API, along with the reasoning and trade-offs behind each decision.

## 1. Using Node.js Built-in HTTP Module

**Decision:**

Use Node.js's built-in `node:http` module instead of an HTTP framework such as Express, NestJS, or Fastify.

**Reason:**

The main goal of this project was to understand HTTP fundamentals, including request handling, response handling, routing, and status codes, without relying on framework abstractions.

**Trade-offs:**

- Provides better understanding of how an HTTP server works internally.
- Requires manually implementing routing, request parsing, and response handling.
- Requires more code compared to using an HTTP framework.

## 2. Using CommonJS Modules

**Decision:**

Use the CommonJS module system (`require` and `module.exports`).

**Reason:**

The project uses `"type": "commonjs"` in `package.json`. CommonJS provides a straightforward way to organize and reuse modules.

**Trade-offs:**

- Simple and familiar module loading.
- Consistent with the project's current configuration.
- Uses a different syntax from modern ES Modules (`import` and `export`).

## 3. Separation of Concerns

**Decision:**

Organize the application into separate layers:

- Router
- Handlers
- Validation
- Services
- Storage
- Utilities

**Reason:**

Each layer has a specific responsibility, making the application easier to understand, maintain, debug, and test.

**Trade-offs:**

- Improves code organization and maintainability.
- Introduces additional files and module dependencies.
- Requires clear boundaries between application layers.

## 4. JSON File-Based Storage

**Decision:**

Use a JSON file to persist reading list data instead of introducing a database.

**Reason:**

The project does not require complex data relationships or advanced database operations. JSON file storage is sufficient for this learning exercise and allows us to practice Node.js filesystem operations using `node:fs/promises`.

**Trade-offs:**

- No external database dependency is required.
- Data persists between server restarts.
- Suitable for small datasets and learning purposes.
- Does not provide database-level concurrency control.
- Concurrent read-modify-write operations may cause lost updates.
- Direct file writes without atomic replacement may leave the file corrupted if a write is interrupted.
- Not suitable for production-scale workloads without additional safeguards.

## 5. Using UUIDs for Resource Identification

**Decision:**

Generate book IDs using Node.js's built-in `randomUUID()` function from `node:crypto`.

**Reason:**

UUIDs provide unique identifiers without requiring a database or manually maintaining an incremental ID counter.

**Trade-offs:**

- Avoids ID collisions in normal application usage.
- Does not require centralized ID generation.
- IDs are longer than simple sequential numeric identifiers.

## 6. Consistent Error Response Structure

**Decision:**

Use a consistent error response structure across the API.

Example:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": []
  }
}
```

**Reason:**

A predictable error format makes it easier for API clients to understand and handle errors consistently.

**Trade-offs:**

- Provides a consistent response structure.
- Makes error handling easier for API consumers.
- Requires maintaining consistent error formatting across handlers, router-level errors, and server-level error handling.
- Uses `details` to provide validation-specific information when applicable.

## 7. Using Node.js Built-in Testing Tools

**Decision:**

Use Node.js built-in testing tools:

- `node:test`
- `node:assert/strict`
- Native `fetch` API

**Reason:**

The project aims to practice Node.js fundamentals without introducing external testing dependencies.

Integration tests send real HTTP requests to the server and verify response statuses, headers, and data.

Test isolation is achieved by:

- Using a separate temporary JSON file for test data.
- Setting `DATA_FILE_PATH` before importing the server.
- Initializing predictable test data before running tests.
- Closing the server and removing the temporary file after testing.

**Trade-offs:**

- No additional testing dependencies are required.
- Tests verify the complete request-response flow.
- Isolated test storage prevents tests from modifying the application's actual data.
- Test setup and cleanup require additional code.

## 8. Environment-Based Configuration

**Decision:**

Use environment variables for runtime configuration:

- `PORT`: Configures the server's listening port.
- `DATA_FILE_PATH`: Optionally configures the JSON storage file location.

**Reason:**

Separating configuration from application code makes the application more flexible across different environments.

**Implementation details:**

- The default server port is `3000`.
- `DATA_FILE_PATH` is resolved into an absolute path using `path.resolve()`.
- If `DATA_FILE_PATH` is not provided, the application uses its default `data/books.json` location.
- The application reads environment variables directly from `process.env` and does not automatically load `.env` files.

**Trade-offs:**

- Allows configuration without modifying source code.
- Supports different storage locations and server ports.
- Requires providing sensible defaults when optional environment variables are not set.
- Environment variables must be configured externally when needed.

## 9. Graceful Server Shutdown

**Decision:**

Handle `SIGINT` and `SIGTERM` signals and use `server.close()` to shut down the HTTP server.

**Reason:**

The server should stop accepting new connections and allow existing connections to finish before closing.

**Trade-offs:**

- Provides a more controlled shutdown process.
- Reduces the risk of interrupting active requests.
- Does not currently implement a forced-shutdown timeout for connections that never finish.

## 10. Manual Routing and Request Validation

**Decision:**

Implement routing and request validation manually using Node.js built-in functionality.

**Reason:**

This provides practical experience with HTTP methods, URL parsing, route parameters, query parameters, and validating incoming request data.

**Trade-offs:**

- Provides direct control over request handling.
- Avoids framework dependencies.
- Requires manually maintaining route matching and validation rules.

## 11. Request Body Parsing and Size Limiting

**Decision:**

Implement a custom request body reader that collects incoming chunks, converts them into a string, and parses the JSON payload using `JSON.parse()`.

Set a maximum request body size of 1 MB.

**Reason:**

Reading the request stream manually provides practical experience with Node.js streams and helps prevent unnecessarily large request bodies from consuming excessive memory.

**Implementation details:**

- Request body size is measured in bytes.
- Requests exceeding 1 MB are rejected with HTTP `413 Payload Too Large`.
- Invalid JSON is rejected with HTTP `400 Bad Request`.
- JSON parsing errors are handled separately from unexpected server errors.
- The implementation does not currently enforce the request `Content-Type` header.

**Trade-offs:**

- Provides control over request parsing and body size.
- Prevents the application from accepting arbitrarily large request bodies.
- Requires manually handling stream events and parsing errors.
- Does not enforce that clients explicitly send `Content-Type: application/json`.

## 12. Validation and Query Parameter Contract

**Decision:**

Define explicit validation rules for book resources and list query parameters.

**Book validation rules:**

- `title` and `author` are required non-empty strings.
- `status` must be one of `planned`, `reading`, or `completed`.
- `rating` is optional and must be an integer between 1 and 5.
- `tags` must be an array of non-empty strings.
- Unknown fields are rejected.
- Update requests must contain at least one field to update.

**List query parameters:**

- `status`: Filters books by reading status.
- `tag`: Filters books by a matching tag.
- `search`: Searches within book titles and authors.
- `page`: Specifies the requested page, starting from 1.
- `limit`: Specifies the number of results per page, with a maximum of 100.
- `sort`: Supports `createdAt`, `title`, and `rating`.
- `order`: Supports `asc` and `desc`.

**Reason:**

Explicit validation rules establish a predictable API contract and prevent invalid data from entering the storage layer.

**Trade-offs:**

- Improves data consistency.
- Makes API behavior more predictable.
- Requires maintaining validation rules as the resource evolves.
- Adds validation logic before service operations.

---

## Conclusion

These decisions were made to keep the project lightweight, dependency-free, and focused on understanding Node.js fundamentals and REST API development.

The implementation prioritizes clarity, separation of concerns, predictable API behavior, and practical learning over introducing additional infrastructure or abstractions.

The project also documents important limitations, particularly those related to JSON file storage, concurrency, and test data management.