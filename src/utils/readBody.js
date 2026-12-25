
const MAX_BODY_SIZE = 1 * 1024 * 1024; // 1 MB

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let bodySize = 0;
    let tooLarge = false;

    req.on("data", (chunk) => {
      if (tooLarge) return;

      bodySize += chunk.length;

      if (bodySize > MAX_BODY_SIZE) {
        tooLarge = true;

        const error = new Error("Request body is too large");
        error.code = "PAYLOAD_TOO_LARGE";

        reject(error);
        return;
      }

      chunks.push(chunk);
    });

    req.on("end", () => {
      if (tooLarge) return;

      try {
        const body = Buffer.concat(chunks).toString("utf8");
        const parsedBody = JSON.parse(body);

        resolve(parsedBody);
      } catch (error) {
        error.code = "INVALID_JSON";
        reject(error);
      }
    });

    req.on("error", (error) => {
      reject(error);
    });
  });
}

module.exports = { readBody };
