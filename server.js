// Tiny local preview server (Node.js built-ins only).
// Run:  node server.js   then open  http://localhost:4000

const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 4000;

// Only these files are served
const FILES = {
  "/index.html":    "text/html; charset=utf-8",
  "/style.css":     "text/css; charset=utf-8",
  "/script.js":     "text/javascript; charset=utf-8",
  "/icon.jpg":      "image/jpeg",
  "/Banupriya.vcf": "text/vcard; charset=utf-8"
};

const server = http.createServer((req, res) => {
  // Only reading is allowed
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { "Allow": "GET, HEAD", "Content-Type": "text/plain" });
    return res.end("Method not allowed");
  }

  let urlPath = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  if (urlPath === "/") urlPath = "/index.html";

  const type = FILES[urlPath];
  if (!type) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    return res.end("Not found");
  }

  fs.readFile(path.join(__dirname, urlPath.slice(1)), (err, content) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      return res.end("Not found");
    }
    const headers = { "Content-Type": type, "Content-Length": content.length, "Cache-Control": "no-cache" };
    if (urlPath === "/Banupriya.vcf") headers["Content-Disposition"] = 'attachment; filename="Banupriya.vcf"';
    res.writeHead(200, headers);
    res.end(req.method === "HEAD" ? undefined : content);
  });
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is already in use. Close the other program using it (or another copy of this server) and try again.`);
  } else {
    console.error("Could not start the server:", err.message);
  }
  process.exit(1);
});

server.listen(PORT, () => {
  console.log(`Preview running at http://localhost:${PORT}  (press Ctrl+C to stop)`);
});
