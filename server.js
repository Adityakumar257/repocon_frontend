const http = require("http");
const fs = require("fs");
const path = require("path");

const root = __dirname;
const types = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".mp4": "video/mp4"
};

http.createServer((request, response) => {
  const url = new URL(request.url, "http://127.0.0.1");
  const relative = url.pathname === "/" ? "index.html" : decodeURIComponent(url.pathname.slice(1));
  const file = path.resolve(root, relative);

  if (!file.startsWith(root)) {
    response.statusCode = 403;
    response.end("Forbidden");
    return;
  }

  fs.stat(file, (error, stats) => {
    if (error) {
      response.statusCode = 404;
      response.end("Not found");
      return;
    }

    const extension = path.extname(file);
    response.setHeader("Content-Type", types[extension] || "application/octet-stream");
    response.setHeader("Cache-Control", "no-store");
    response.setHeader("Accept-Ranges", "bytes");

    if (request.headers.range && extension === ".mp4") {
      const match = /bytes=(\d*)-(\d*)/.exec(request.headers.range);
      const start = match && match[1] ? Number(match[1]) : 0;
      const end = match && match[2] ? Number(match[2]) : stats.size - 1;
      response.writeHead(206, {
        "Content-Length": end - start + 1,
        "Content-Range": `bytes ${start}-${end}/${stats.size}`
      });
      fs.createReadStream(file, { start, end }).pipe(response);
      return;
    }

    fs.createReadStream(file).pipe(response);
  });
}).listen(8080, "127.0.0.1", () => {
  console.log("Ropecon final preview ready");
});
