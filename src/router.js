const { sendJson } = require("./utils/response");
const {
  handleCreateBook,
  handleGetBooks,
  handleGetBookById,
  handleUpdateBook,
  handleDeleteBook,
} = require("./handlers/booksHandler");

// Keep all router error responses in the same structure.
function sendError(res, statusCode, code, message) {
  sendJson(res, statusCode, {
    error: {
      code,
      message,
      details: [],
    },
  });
}

async function handleRequest(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);

  const method = req.method;
  const pathname = url.pathname;

  // GET /books
  if (pathname === "/books" && method === "GET") {
    await handleGetBooks(req, res);
    return;
  }

  // POST /books
  if (pathname === "/books" && method === "POST") {
    await handleCreateBook(req, res);
    return;
  }

  // Match /books/:id
  const bookId = pathname.match(/^\/books\/([^/]+)$/);

  if (bookId) {
    const id = bookId[1];

    // GET /books/:id
    if (method === "GET") {
      await handleGetBookById(req, res, id);
      return;
    }

    // PATCH /books/:id
    if (method === "PATCH") {
      await handleUpdateBook(req, res, id);
      return;
    }

    // DELETE /books/:id
    if (method === "DELETE") {
      await handleDeleteBook(req, res, id);
      return;
    }

    // Unsupported method for /books/:id
    sendJson(
      res,
      405,
      {
        error: {
          code: "METHOD_NOT_ALLOWED",
          message: "Method Not Allowed",
          details: [],
        },
      },
      {
        Allow: "GET, PATCH, DELETE",
      },
    );
    return;
  }

  // Unsupported method for /books
  if (pathname === "/books") {
    sendJson(
      res,
      405,
      {
        error: {
          code: "METHOD_NOT_ALLOWED",
          message: "Method Not Allowed",
          details: [],
        },
      },
      {
        Allow: "GET, POST",
      },
    );
    return;
  }

  // Unknown route
  sendError(res, 404, "ROUTE_NOT_FOUND", "Route Not Found");
}

module.exports = { handleRequest };
