const { readBooks, writeBooks } = require("./src/storage/booksStorage");

async function testStorage() {
  const books = await readBooks();

  console.log("Current books:", books);

  const newBooks = [
    {
      id: 2,
      title: "Clean Code",
      author: "Robert C. Martin",
      status: "reading",
      tags: ["programming"],
    },
  ];

  await writeBooks(newBooks);

  const updatedBooks = await readBooks();

  console.log("Updated books:", updatedBooks);
}

testStorage();