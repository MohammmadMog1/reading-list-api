const http = require("node:http");
const { sendJson } = require("./utils/response");
const { handleRequest } = require("./router");

const PORT = Number(process.env.PORT) || 3000;

function sendError(res, statusCode, code, message, details = []) {
  sendJson(res, statusCode, {
    error: {
      code,
      message,
      details,
    },
  });
}

const server = http.createServer(async (req, res) => {
  try {
    await handleRequest(req, res);
  } catch (error) {
    if (res.headersSent) {
      res.destroy(error);
      return;
    }

    if (error.code === "PAYLOAD_TOO_LARGE") {
      sendError(
        res,
        413,
        "PAYLOAD_TOO_LARGE",
        "Request body exceeds the maximum allowed size of 1 MB",
      );
      return;
    }

    if (error.code === "INVALID_JSON") {
      sendError(res, 400, "INVALID_JSON", "Request body contains invalid JSON");
      return;
    }

    console.error("Internal Server Error:", error);

    sendError(res, 500, "INTERNAL_SERVER_ERROR", "Internal Server Error");
  }
});

function shutdown(signal) {
  console.log(`\n${signal} received. Closing server...`);

  server.close((error) => {
    if (error) {
      console.error("Error while closing server:", error);
      process.exitCode = 1;
      return;
    }

    console.log("Server closed successfully.");
  });
}

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

module.exports = { server };
