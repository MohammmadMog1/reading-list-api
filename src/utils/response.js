function sendJson(res, statusCode, payload, headers = {}) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    ...headers,
  });

  res.end(JSON.stringify(payload));
}

module.exports = { sendJson };
