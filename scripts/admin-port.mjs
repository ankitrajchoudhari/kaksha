// The admin site on a port of its own: http://localhost:3001
// It passes everything to the site on port 3000, which has to be running ("npm run dev").
// Learners' pages are sent back to port 3000, so this port only ever shows the admin site.
import http from "node:http";
import net from "node:net";

const SITE = Number(process.env.SITE_PORT ?? 3000);
const PORT = Number(process.env.ADMIN_PORT ?? 3001);
const ADMIN_PATHS = /^\/(admin|_next|__next|api|images|icon|favicon)/;

function handle(request, response) {
  if (!ADMIN_PATHS.test(request.url)) {
    const location = request.url === "/" ? "/admin" : `http://localhost:${SITE}${request.url}`;
    response.writeHead(307, { Location: location }).end();
    return;
  }
  const onward = http.request({ host: "localhost", port: SITE, method: request.method, path: request.url, headers: request.headers }, (answer) => {
    response.writeHead(answer.statusCode, answer.headers);
    answer.pipe(response);
  });
  onward.on("error", () => {
    if (!response.headersSent) response.writeHead(502, { "Content-Type": "text/plain" });
    response.end(`The site isn't running on port ${SITE}. Start it with "npm run dev", then reload.`);
  });
  response.on("close", () => onward.destroy());
  request.pipe(onward);
}

// The connection "npm run dev" uses to refresh the page after a change.
function upgrade(request, socket, head) {
  const onward = net.connect(SITE, "localhost", () => {
    const headers = request.rawHeaders.reduce((text, part, at) => text + part + (at % 2 ? "\r\n" : ": "), "");
    onward.write(`${request.method} ${request.url} HTTP/1.1\r\n${headers}\r\n`);
    onward.write(head);
    onward.pipe(socket).pipe(onward);
  });
  onward.on("error", () => socket.destroy());
  socket.on("error", () => onward.destroy());
}

// Both addresses "localhost" can mean, and nothing the rest of the network can reach.
for (const host of ["127.0.0.1", "::1"]) {
  const server = http.createServer(handle).on("upgrade", upgrade);
  server.on("error", (error) => {
    if (host === "::1" && error.code !== "EADDRINUSE") return;
    console.error(error.code === "EADDRINUSE" ? `Port ${PORT} is already in use.` : error.message);
    process.exit(1);
  });
  server.listen(PORT, host, () => host === "127.0.0.1" && console.log(`Admin site: http://localhost:${PORT}`));
}
