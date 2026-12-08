const http = require("http");
const fs = require("fs");
const path = require("path");

const root = __dirname;
const types = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".xml": "application/xml",
  ".txt": "text/plain"
};

http.createServer((request, response) => {
  const url = new URL(request.url, "http://127.0.0.1");
  if (request.method === "POST" && url.pathname === "/api/enquiry") {
    let body = "";
    request.on("data", chunk => {
      body += chunk;
      if (body.length > 10 * 1024 * 1024) {
        response.statusCode = 413;
        response.end("Payload too large");
        request.destroy();
      }
    });
    request.on("end", () => {
      try {
        const payload = JSON.parse(body);
        if (!payload.name || !payload.email || !payload.phone || !payload.country || !payload.service || !payload.message || !payload.consent) {
          response.statusCode = 400;
          response.end("Required fields missing");
          return;
        }
        const record = { receivedAt: new Date().toISOString(), ...payload };
        delete record.attachment;
        fs.appendFileSync(path.join(root, "enquiries.jsonl"), `${JSON.stringify(record)}\n`);
        if (payload.attachment && payload.attachment.base64 && payload.attachment.name) {
          const uploads = path.join(root, "uploads");
          fs.mkdirSync(uploads, { recursive: true });
          const safeName = path.basename(payload.attachment.name).replace(/[^a-z0-9_.-]/gi, "_");
          fs.writeFileSync(path.join(uploads, `${Date.now()}-${safeName}`), Buffer.from(payload.attachment.base64, "base64"));
        }
        response.writeHead(200, { "Content-Type": "application/json" });
        response.end(JSON.stringify({ ok: true }));
      } catch (error) {
        response.statusCode = 400;
        response.end("Invalid enquiry");
      }
    });
    return;
  }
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

    if (request.headers.range && (extension === ".mp4" || extension === ".webm")) {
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
