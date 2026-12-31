/**
 * The handlers: one function per thing a person can do. The router in
 * `server.js` picks one by method and path and hands it a context holding the
 * signed-in user (if any), the path parameters and the parsed body.
 *
 * A handler returns `{ status, body, headers? }` or throws an `HttpError`.
 */
import * as db from "./db.js";
import { hireTotal } from "./hire.js";
import { sessionCookie } from "./session.js";

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/** Check one: who is asking? Nobody signed in means nothing happens. */
function requireUser(ctx) {
  if (!ctx.user) throw new HttpError(401, "sign in first");
  return ctx.user;
}

/** Check two: may they? Being signed in is not the same as being allowed. */
function requireRole(user, role) {
  if (user.role !== role) throw new HttpError(403, `${user.name} is not ${role} staff`);
}

/** POST /session — the pretend login. Body: { "userId": 1 }. */
export function signIn(ctx) {
  const user = db.findUser(Number(ctx.body?.userId));
  if (!user) throw new HttpError(400, "no such user");
  return { status: 200, body: user, headers: { "Set-Cookie": sessionCookie(user.id) } };
}

/** GET /session — who am I? */
export function whoAmI(ctx) {
  return { status: 200, body: ctx.user };
}

/** GET /hires — every hire, open or returned. Anyone signed in may look. */
export function listHires(ctx) {
  requireUser(ctx);
  return { status: 200, body: db.listHires() };
}

/** POST /hires/:id/returned — the click this app exists for. Body: { "returnedDate": "2026-03-09" }. */
export function markReturned(ctx) {
  const user = requireUser(ctx);
  requireRole(user, "counter");

  const hire = db.findHire(Number(ctx.params.id));
  if (!hire) throw new HttpError(404, "no such hire");
  if (hire.returnedDate) throw new HttpError(409, "already returned");

  const returnedDate = String(ctx.body?.returnedDate ?? "");
  let totalCents;
  try {
    totalCents = hireTotal(hire, returnedDate);
  } catch (error) {
    throw new HttpError(400, error.message);
  }

  const updated = db.updateHire(hire.id, { returnedDate, totalCents, returnedBy: user.name });
  return { status: 200, body: updated };
}
