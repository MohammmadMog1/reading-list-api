const fs = require("node:fs/promises");
const path = require("node:path");

const DATA_FILE = process.env.DATA_FILE_PATH
  ? path.resolve(process.env.DATA_FILE_PATH)
  : path.join(__dirname, "../../data/books.json");

async function readBooks() {
  try {
    const data = await fs.readFile(DATA_FILE, "utf-8");

    return JSON.parse(data);
  } catch (error) {
    if (error.code === "ENOENT") {
      await fs.mkdir(path.dirname(DATA_FILE), {
        recursive: true,
      });

      await writeBooks([]);

      return [];
    }

    throw error;
  }
}

async function writeBooks(books) {
  const data = JSON.stringify(books, null, 2);

  await fs.mkdir(path.dirname(DATA_FILE), {
    recursive: true,
  });

  await fs.writeFile(DATA_FILE, data, "utf-8");
}

module.exports = {
  readBooks,
  writeBooks,
};
