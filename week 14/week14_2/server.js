const http = require("http");
const fs = require("fs");
const path = require("path");

const host = "127.0.0.1";
const port = 3000;
const startedAt = Date.now();

const server = http.createServer((request, response) => {
  if (request.url === "/api/status") {
    response.writeHead(200, {
      "Content-Type": "application/json",
      "Cache-Control": "no-store"
    });
    response.end(JSON.stringify({
      online: true,
      message: "Node.js server is running.",
      uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000)
    }));
    return;
  }

  const basePath = path.resolve(__dirname);
  const requestedPath = request.url === "/"
    ? "homework_node_server.html"
    : decodeURIComponent(request.url.split("?")[0]).replace(/^[/\\]+/, "");
  const pagePath = path.resolve(basePath, requestedPath);

  if (!pagePath.startsWith(`${basePath}${path.sep}`) && pagePath !== basePath) {
    response.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Forbidden");
    return;
  }

  fs.stat(pagePath, (error, stats) => {
    if (error || !stats.isFile()) {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Not found");
      return;
    }

    const extension = path.extname(pagePath).toLowerCase();
    const types = {
      ".html": "text/html; charset=utf-8",
      ".css": "text/css; charset=utf-8",
      ".js": "text/javascript; charset=utf-8",
      ".json": "application/json",
      ".png": "image/png",
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg"
    };
    response.writeHead(200, { "Content-Type": types[extension] || "application/octet-stream" });
    fs.createReadStream(pagePath).pipe(response);
  });
});

server.listen(port, host, () => {
  console.log(`Server running at http://${host}:${port}`);
});
