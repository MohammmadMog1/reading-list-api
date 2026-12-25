const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");

// Use a separate file for test data.
const TEST_DATA_PATH = path.join(
  os.tmpdir(),
  `reading-list-test-${process.pid}.json`,
);

// Set the path before importing the server.
process.env.DATA_FILE_PATH = TEST_DATA_PATH;

const { server } = require("../src/server");

let BASE_URL;
test.before(async () => {
  // Start every test run with clean, predictable data.
  const initialBooks = [
    {
      id: "test-book-1",
      title: "JavaScript Fundamentals",
      author: "Test Author",
      status: "reading",
      tags: ["programming"],
      createdAt: "2026-01-01T10:00:00.000Z",
      updatedAt: "2026-01-01T10:00:00.000Z",
    },
    {
      id: "test-book-2",
      title: "Node.js Guide",
      author: "Another Author",
      status: "reading",
      tags: ["backend"],
      createdAt: "2026-01-02T10:00:00.000Z",
      updatedAt: "2026-01-02T10:00:00.000Z",
    },
  ];

  await fs.writeFile(
    TEST_DATA_PATH,
    JSON.stringify(initialBooks, null, 2),
    "utf-8",
  );

  await new Promise((resolve) => {
    server.listen(0, resolve);
  });

  const address = server.address();
  BASE_URL = `http://localhost:${address.port}`;
});

test.after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error);
      else resolve();
    });
  });

  // Remove temporary test data.
  await fs.rm(TEST_DATA_PATH, { force: true });
});

//GET /books
test("Server should start and respond", async (t) => {
  const response = await fetch(`${BASE_URL}/books`);

  assert.equal(response.status, 200);
});

//GET /books with query parameters
test("GET /books should return the books list", async () => {
  const response = await fetch(
    `${BASE_URL}/books`,
  );

  const data = await response.json();

  assert.equal(response.status, 200);
  assert.ok(Array.isArray(data.data));
  assert.ok(data.data.length > 0);
  assert.ok(data.pagination);
});

//GET /books/:id
test("GET /books/:id should return a specific book", async () => {
  const listResponse = await fetch(
    `${BASE_URL}/books`,
  );

  const { data: books } = await listResponse.json();
  const bookId = books[0].id;

  const response = await fetch(
    `${BASE_URL}/books/${bookId}`,
  );

  const book = await response.json();

  assert.equal(response.status, 200);
  assert.equal(book.id, bookId);
});

//POST /books
test("POST /books should create a new book", async () => {
  const response = await fetch(
    `http://localhost:${server.address().port}/books`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: "Clean Code",
        author: "Robert C. Martin",
        status: "planned",
        rating: 5,
        tags: ["programming", "software"],
      }),
    },
  );

  const data = await response.json();

  assert.equal(response.status, 201);
  assert.equal(data.title, "Clean Code");
  assert.equal(data.author, "Robert C. Martin");
  assert.equal(data.status, "planned");
  assert.equal(data.rating, 5);
  assert.ok(data.id);
  assert.ok(data.createdAt);
  assert.ok(data.updatedAt);
});

//POST /books with invalid data
test("POST /books should reject invalid book data", async () => {
  const response = await fetch(
    `http://localhost:${server.address().port}/books`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        author: "Robert C. Martin",
        status: "planned",
      }),
    },
  );

  const data = await response.json();

  assert.equal(response.status, 400);
  assert.equal(data.error.code, "VALIDATION_ERROR");
  assert.ok(data.error.details.length > 0);
});

//PATCH /books/:id
test("PATCH /books/:id should update an existing book", async () => {
  const listResponse = await fetch(
    `http://localhost:${server.address().port}/books`,
  );

  const { data: books } = await listResponse.json();
  const bookId = books[0].id;

  const response = await fetch(
    `http://localhost:${server.address().port}/books/${bookId}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: "Clean Code - Updated",
        status: "reading",
      }),
    },
  );

  const updatedBook = await response.json();

  assert.equal(response.status, 200);
  assert.equal(updatedBook.id, bookId);
  assert.equal(updatedBook.title, "Clean Code - Updated");
  assert.equal(updatedBook.status, "reading");
});

//DELETE /books/:id
test("DELETE /books/:id should delete an existing book", async () => {
  const listResponse = await fetch(
    `http://localhost:${server.address().port}/books`,
  );

  const { data: books } = await listResponse.json();
  const bookId = books[0].id;

  const response = await fetch(
    `http://localhost:${server.address().port}/books/${bookId}`,
    {
      method: "DELETE",
    },
  );

  assert.equal(response.status, 204);

  const getResponse = await fetch(
    `http://localhost:${server.address().port}/books/${bookId}`,
  );

  assert.equal(getResponse.status, 404);
});

//GET /books/:id for non-existing book 404
test("GET /books/:id should return 404 for a non-existing book", async () => {
  const response = await fetch(
    `http://localhost:${server.address().port}/books/non-existing-id`,
  );

  const data = await response.json();

  assert.equal(response.status, 404);
  assert.equal(data.error.code, "BOOK_NOT_FOUND");
});

//405 – Method Not Allowed
test("Unsupported HTTP methods should return 405", async () => {
  const response = await fetch(
    `http://localhost:${server.address().port}/books`,
    {
      method: "PUT",
    },
  );

  assert.equal(response.status, 405);
  assert.equal(response.headers.get("allow"), "GET, POST");
});

//GET /books with pagination
test("GET /books should support pagination", async () => {
  const response = await fetch(
    `http://localhost:${server.address().port}/books?page=1&limit=2`,
  );

  const result = await response.json();

  assert.equal(response.status, 200);
  assert.ok(result.data.length <= 2);
  assert.equal(result.pagination.page, 1);
  assert.equal(result.pagination.limit, 2);
});

//GET /books with filtering by status
test("GET /books should filter books by status", async () => {
  const response = await fetch(
    `http://localhost:${server.address().port}/books?status=reading`,
  );

  const result = await response.json();

  assert.equal(response.status, 200);

  assert.ok(result.data.every((book) => book.status === "reading"));
});

//POST /books with invalid JSON
test("POST /books should reject invalid JSON", async () => {
  const response = await fetch(
    `http://localhost:${server.address().port}/books`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: '{"title": "Clean Code",',
    },
  );

  const data = await response.json();

  assert.equal(response.status, 400);
  assert.equal(data.error.code, "INVALID_JSON");
});

//PATCH /books/:id with invalid JSON
test("Unsupported methods on /books/:id should return 405 with Allow header", async () => {
  const response = await fetch(`${BASE_URL}/books/test-id`, {
    method: "POST",
  });

  const data = await response.json();

  assert.equal(response.status, 405);
  assert.equal(response.headers.get("allow"), "GET, PATCH, DELETE");
  assert.equal(data.error.code, "METHOD_NOT_ALLOWED");
  assert.deepEqual(data.error.details, []);
});
