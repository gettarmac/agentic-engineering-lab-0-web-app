/**
 * The database. Here it is one JSON file, read and written whole, because the
 * app has to run with nothing installed. A real tool would use a database
 * server; the shape of the job is the same: rows go in, rows come out, and
 * this file is the only place a fact lives once the request is over.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const HIRES_FILE = fileURLToPath(new URL("../data/hires.json", import.meta.url));
const USERS_FILE = fileURLToPath(new URL("../data/users.json", import.meta.url));

export function listHires() {
  return JSON.parse(readFileSync(HIRES_FILE, "utf8"));
}

export function findHire(id) {
  return listHires().find((hire) => hire.id === id) ?? null;
}

export function findUser(id) {
  return JSON.parse(readFileSync(USERS_FILE, "utf8")).find((user) => user.id === id) ?? null;
}

/** The one write in this app. Everything else only reads. */
export function updateHire(id, changes) {
  const hires = listHires();
  const hire = hires.find((row) => row.id === id);
  if (!hire) return null;
  Object.assign(hire, changes);
  writeFileSync(HIRES_FILE, `${JSON.stringify(hires, null, 2)}\n`);
  return hire;
}
