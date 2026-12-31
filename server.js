/**
 * The server. It does three things: serves the one screen, turns each request
 * into a call to one handler, and turns what the handler returns into a
 * response. Nothing about hires lives here.
 *
 * Run it with `node server.js` and open http://localhost:3000.
 */
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { findUser } from "./lib/db.js";
import { HttpError, listHires, markReturned, signIn, whoAmI } from "./lib/handlers.js";
import { userFromCookie } from "./lib/session.js";

const PORT = Number(process.env.PORT ?? 3000);
const SCREEN = fileURLToPath(new URL("./public/index.html", import.meta.url));

/** The router: method, path pattern, handler. `:id` matches one path segment. */
const ROUTES = [
  ["POST", "/session", signIn],
  ["GET", "/session", whoAmI],
  ["GET", "/hires", listHires],
  ["POST", "/hires/:id/returned", markReturned],
];

function matchRoute(method, path) {
  for (const [routeMethod, pattern, handler] of ROUTES) {
    if (routeMethod !== method) continue;
    const params = {};
    const patternParts = pattern.split("/");
    const pathParts = path.split("/");
    if (patternParts.length !== pathParts.length) continue;
    const matched = patternParts.every((part, index) => {
      if (part.startsWith(":")) {
        params[part.slice(1)] = pathParts[index];
        return true;
      }
      return part === pathParts[index];
    });
    if (matched) return { handler, params };
  }
  return null;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : null);
      } catch {
        reject(new HttpError(400, "body is not JSON"));
      }
    });
  });
}

function sendJson(res, status, body, headers = {}) {
  res.writeHead(status, { "Content-Type": "application/json", ...headers });
  res.end(JSON.stringify(body));
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === "GET" && url.pathname === "/") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(readFileSync(SCREEN));
    return;
  }

  const route = matchRoute(req.method, url.pathname);
  if (!route) {
    sendJson(res, 404, { error: "no such page" });
    return;
  }

  try {
    const ctx = {
      user: userFromCookie(req.headers.cookie, findUser),
      params: route.params,
      body: req.method === "POST" ? await readBody(req) : null,
    };
    const result = route.handler(ctx);
    sendJson(res, result.status, result.body, result.headers);
  } catch (error) {
    const status = error instanceof HttpError ? error.status : 500;
    sendJson(res, status, { error: error.message });
  }
});

server.listen(PORT, () => {
  console.log(`Hire counter running at http://localhost:${PORT}`);
});
