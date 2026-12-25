# Reading List API

## Project Overview

Reading List API is a small REST API for keeping track of books and their reading status. It is implemented with Node.js built-in modules and a hand-written HTTP router, without an HTTP framework. The project demonstrates core Node.js and REST API concepts using JSON files for persistence.

## Features

- Create, retrieve, update, and delete books.
- Persist books in a JSON file.
- Validate book data and supported list query parameters.
- Filter by status and tag, and search titles and authors.
- Sort by creation date, title, or rating.
- Paginate list results.
- Return structured JSON errors for validation failures, invalid JSON, oversized bodies, missing books, and unexpected server errors.
- Configure the port and storage file path through environment variables.
- Gracefully close the HTTP server on `SIGINT` and `SIGTERM`.

## Tech Stack

- Node.js (CommonJS), with no third-party runtime dependencies.
- Built-in modules: `node:http`, `node:crypto`, `node:fs/promises`, `node:path`, `node:test`, and `node:assert/strict`.
- Node.js globals and APIs used by the implementation include `URL`, `Buffer`, and `fetch` (in tests).

## Project Structure

```text
reading-list-api/
|-- __test__/
|   `-- books.test.js           # HTTP API tests using the Node.js test runner
|-- data/
|   `-- books.json              # Default JSON storage file
|-- src/
|   |-- handlers/
|   |   `-- booksHandler.js     # Request handling and HTTP responses
|   |-- services/
|   |   `-- booksService.js     # Book operations, filtering, sorting, pagination
|   |-- storage/
|   |   `-- booksStorage.js     # JSON file reads and writes
|   |-- utils/
|   |   |-- readBody.js         # JSON request parsing and body-size limit
|   |   `-- response.js         # JSON response helper
|   |-- validation/
|   |   `-- bookValidation.js   # Request body and query validation
|   |-- router.js               # Routes requests to handlers
|   `-- server.js               # Creates and starts the HTTP server
|-- API_DESIGN.md               # Detailed API reference
|-- CURL.txt                    # Example curl commands
|-- package.json                # Project metadata and npm scripts
|-- README.md
`-- testStorage.js              # Standalone storage exercise; replaces storage with sample data
```

The root also contains `.env` and `.gitignore`. The application does not load `.env` automatically; configure variables in the process environment as described below.

`testStorage.js` is not an npm script. Running it writes a sample array to the selected storage file, replacing its existing contents.

## Requirements

`package.json` does not declare a Node.js engine version. Node.js 18 or later is recommended because the test suite uses the built-in global `fetch` API and the Node.js built-in test runner. No third-party packages are required.

## Installation and Setup

Clone the repository (replace the placeholder with the repository's actual clone URL):

```sh
git clone <repository-url>
cd reading-list-api
```

There are no external dependencies to install, so `npm install` is not required. Set environment variables if needed, then start the server as described below.

## Environment Variables

| Variable         | Description                                                                                                                     | Default                          |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| `PORT`           | Port on which the HTTP server listens.                                                                                          | `3000`                           |
| `DATA_FILE_PATH` | Optional path to the JSON file used for book storage. Relative paths are resolved from the process's current working directory. | `data/books.json` in the project |

The application reads these values from `process.env`; it does not parse `.env` files.

PowerShell:

```powershell
$env:PORT = "3000"
$env:DATA_FILE_PATH = "C:\path\to\books.json"
npm start
```

Unix-like terminals:

```sh
PORT=3000 DATA_FILE_PATH=/path/to/books.json npm start
```

Omit `DATA_FILE_PATH` to use the default storage file. If the configured file does not exist, the storage module creates its parent directory and initializes an empty list.

## Running the Application

The `package.json` scripts are:

| Command     | Script               | Description                                          |
| ----------- | -------------------- | ---------------------------------------------------- |
| `npm start` | `node src/server.js` | Start the API server.                                |
| `npm test`  | `node --test`        | Run the tests with the Node.js built-in test runner. |

By default, the server listens on port `3000`. The tests exercise the configured JSON storage and perform create, update, and delete operations; use a disposable `DATA_FILE_PATH` if you want to keep the default data file unchanged while testing.

## Running Tests

```bash
npm test
```

The test suite uses Node.js's built-in `node:test`, `node:assert/strict`, and native `fetch` API.

Tests run against the server on an ephemeral local port and use an isolated temporary JSON storage file.

The test setup initializes predictable test data before execution and removes the temporary file after the tests finish. The application's default `data/books.json` file is not modified by the test suite.

## API Overview

The local development base URL is `http://localhost:3000`.

| Method   | Endpoint     | Description                                                           |
| -------- | ------------ | --------------------------------------------------------------------- |
| `POST`   | `/books`     | Create a book.                                                        |
| `GET`    | `/books`     | List books, with optional filtering, search, sorting, and pagination. |
| `GET`    | `/books/:id` | Retrieve one book by ID.                                              |
| `PATCH`  | `/books/:id` | Update one or more fields of a book.                                  |
| `DELETE` | `/books/:id` | Delete a book.                                                        |

See [API_DESIGN.md](./API_DESIGN.md) for request and response details.

## Error Handling

The API uses a consistent JSON error response structure across router-level, handler-level, and server-level errors.

Example:

```json
{
  "error": {
    "code": "METHOD_NOT_ALLOWED",
    "message": "Method Not Allowed",
    "details": []
  }
}
```

The error object contains:

- `code`: A machine-readable error identifier.
- `message`: A human-readable description.
- `details`: An array containing additional error information, such as validation details. It is empty when no additional details are available.

Supported error status codes include:

- `400 Bad Request`: Invalid JSON or validation errors.
- `404 Not Found`: Missing book or unknown route.
- `405 Method Not Allowed`: Unsupported HTTP method on a recognized resource path. Includes the appropriate `Allow` response header.
- `413 Payload Too Large`: Request body exceeds the maximum allowed size of 1 MiB.
- `500 Internal Server Error`: Unexpected server or storage errors.

See [API_DESIGN.md](./API_DESIGN.md) for detailed error examples.

## Graceful Shutdown

On `SIGINT` or `SIGTERM`, the server calls `server.close()` to stop accepting new connections and waits for it to close. It logs a successful close; if closing reports an error, it logs the error and sets the process exit code to `1`.

## Project Scope

This project was developed as part of Backend Internship Week 6. Its focus is Node.js fundamentals and REST API development without HTTP frameworks.
