# Hire counter

> **This is practice code.** It belongs to lab 0 of [Agentic engineering](https://gettarmac.com/agentic-engineering), Tarmac's free course on building software with AI coding tools. The business, the people and the data are made up. You run it, follow one click through it, and explain how it works.

A small tool-hire web app: a screen in the browser, a Node server, and the
rows kept in JSON files. A counter worker signs in, sees what is out, and
marks an item returned. That click is the request you will trace.

You need Node 22 or newer. There are no packages to install.

```sh
node server.js        # then open http://localhost:3000
node --test           # runs the tests in test/
```

## Where to start

`node server.js` starts the app, so `server.js` is the first file to read. The
screen is in `public/`, the rest of the code in `lib/`, and the made-up hires
and users in `data/`.

To put the data back the way it came, run `git restore data/`.

The login is pretend. The cookie holds a user id and nothing else, so you can
switch between Priya (counter staff) and Sam (who can look but not mark
returns) from the screen. A real login would hand out a random ticket; the
shape of what happens after that is the same.
