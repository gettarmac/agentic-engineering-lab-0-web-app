/**
 * The session ticket. A real login would check a password and hand out a
 * random ticket; here the cookie is simply `session=<user id>` so you can
 * switch users from the screen. The shape is the real one: the browser sends
 * the cookie back with every request, and the server turns it into a user.
 */

export function userFromCookie(cookieHeader, findUser) {
  const match = /(?:^|;\s*)session=(\d+)/.exec(cookieHeader ?? "");
  return match ? findUser(Number(match[1])) : null;
}

export function sessionCookie(userId) {
  return `session=${userId}; Path=/; HttpOnly`;
}
