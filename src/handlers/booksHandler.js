const { readBody } = require("../utils/readBody");
const { sendJson } = require("../utils/response");

const {
  createBook,
  getBooks,
  getBookById,
  updateBook,
  deleteBook,
} = require("../services/booksService");

const {
  validateCreateBook,
  validateUpdateBook,
  validateBookQuery,
} = require("../validation/bookValidation");

async function handleCreateBook(req, res) {
  const body = await readBody(req);

  const validation = validateCreateBook(body);

  if (!validation.valid) {
    sendJson(res, 400, {
      error: {
        code: "VALIDATION_ERROR",
        message: "Request validation failed",
        details: validation.errors,
      },
    });
    return;
  }

  const newBook = await createBook(body);

  sendJson(res, 201, newBook);
}

async function handleGetBooks(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);

  const query = {
    status: url.searchParams.get("status"),
    tag: url.searchParams.get("tag"),
    search: url.searchParams.get("search"),
    page: url.searchParams.get("page"),
    limit: url.searchParams.get("limit"),
    sort: url.searchParams.get("sort"),
    order: url.searchParams.get("order"),
  };

  const validation = validateBookQuery(query);

  if (!validation.valid) {
    sendJson(res, 400, {
      error: {
        code: "VALIDATION_ERROR",
        message: "Query validation failed",
        details: validation.errors,
      },
    });
    return;
  }

  const filters = {
    ...query,
    page: query.page === null ? 1 : Number(query.page),
    limit: query.limit === null ? 10 : Number(query.limit),
  };

  const books = await getBooks(filters);

  sendJson(res, 200, books);
}

async function handleGetBookById(req, res, id) {
  const book = await getBookById(id);

  if (!book) {
    sendJson(res, 404, {
      error: {
        code: "BOOK_NOT_FOUND",
        message: "Book not found",
      },
    });
    return;
  }

  sendJson(res, 200, book);
}

async function handleUpdateBook(req, res, id) {
  const body = await readBody(req);

  const validation = validateUpdateBook(body);

  if (!validation.valid) {
    sendJson(res, 400, {
      error: {
        code: "VALIDATION_ERROR",
        message: "Request validation failed",
        details: validation.errors,
      },
    });
    return;
  }

  const updatedBook = await updateBook(id, body);

  if (!updatedBook) {
    sendJson(res, 404, {
      error: {
        code: "BOOK_NOT_FOUND",
        message: "Book not found",
      },
    });
    return;
  }

  sendJson(res, 200, updatedBook);
}

async function handleDeleteBook(req, res, id) {
  const deleted = await deleteBook(id);

  if (!deleted) {
    sendJson(res, 404, {
      error: {
        code: "BOOK_NOT_FOUND",
        message: "Book not found",
      },
    });
    return;
  }

  res.writeHead(204);
  res.end();
}

module.exports = {
  handleCreateBook,
  handleGetBooks,
  handleGetBookById,
  handleUpdateBook,
  handleDeleteBook,
};
