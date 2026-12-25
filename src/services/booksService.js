const { readBooks, writeBooks } = require("../storage/booksStorage");
const { randomUUID } = require("node:crypto");

async function createBook(data) {
  const books = await readBooks();

  const now = new Date().toISOString();

  const newBook = {
    id: randomUUID(),
    title: data.title.trim(),
    author: data.author.trim(),
    status: data.status,
    rating: data.rating,
    tags: data.tags ?? [],
    createdAt: now,
    updatedAt: now,
  };

  books.push(newBook);

  await writeBooks(books);

  return newBook;
}

async function getBookById(id) {
  const books = await readBooks();

  return books.find((book) => book.id === id);
}

async function updateBook(id, data) {
  const books = await readBooks();

  const bookIndex = books.findIndex((book) => book.id === id);

  if (bookIndex === -1) {
    return null;
  }

  const updatedBook = {
    ...books[bookIndex],
    ...data,
    updatedAt: new Date().toISOString(),
  };

  books[bookIndex] = updatedBook;

  await writeBooks(books);

  return updatedBook;
}

async function deleteBook(id) {
  const books = await readBooks();

  const bookIndex = books.findIndex((book) => book.id === id);

  if (bookIndex === -1) {
    return false;
  }

  books.splice(bookIndex, 1);

  await writeBooks(books);

  return true;
}

async function getBooks(filters = {}) {
  let books = await readBooks();

  if (filters.status) {
    books = books.filter((book) => book.status === filters.status);
  }

  if (filters.tag) {
    books = books.filter((book) => book.tags.includes(filters.tag));
  }

  if (filters.search) {
    const search = filters.search.toLowerCase();

    books = books.filter((book) => {
      return (
        book.title.toLowerCase().includes(search) ||
        book.author.toLowerCase().includes(search)
      );
    });
  }

  if (filters.sort) {
    const sortField = filters.sort;
    const order = filters.order === "desc" ? -1 : 1;

    books.sort((a, b) => {
      const aValue = a[sortField];
      const bValue = b[sortField];

      if (sortField === "rating") {
        if (aValue === undefined) return 1;
        if (bValue === undefined) return -1;
      }

      let comparison;

      if (typeof aValue === "string") {
        comparison = aValue.localeCompare(bValue);
      } else {
        comparison = aValue - bValue;
      }

      if (sortField === "rating") {
        return order === -1 ? -comparison : comparison;
      }

      return comparison * order;
    });
  }
  const page = filters.page || 1;
  const limit = filters.limit || 10;

  const startIndex = (page - 1) * limit;

  const paginatedBooks = books.slice(startIndex, startIndex + limit);

  return {
    data: paginatedBooks,
    pagination: {
      total: books.length,
      page,
      limit,
      totalPages: Math.ceil(books.length / limit),
    },
  };
}

module.exports = { createBook, getBookById, updateBook, deleteBook, getBooks };
