# GitHub Profile Explorer

A responsive client-side JavaScript application that uses the official GitHub REST API to search developer profiles, display their latest repositories, and compare two users by total repository stars.

## Features

### Phase 1 — Profile search
- Searches `GET https://api.github.com/users/{username}` with native `fetch()`.
- Displays avatar, name, bio, join date, portfolio (when available), follower/following counts, and public repository count.
- Shows an animated loading indicator while requests are running.
- Handles `404`, rate-limit responses, and other request failures without crashing.

### Phase 2 — Latest repositories
- Reads `repos_url` from the profile response and makes a second request.
- Displays the five most recently updated public repositories.
- Repository names open in a new tab.
- Formats ISO dates as `DD Mon YYYY`.

### Phase 3 — Battle Mode
- Fetches two users concurrently using `Promise.all()`.
- Uses `reduce()` to calculate total stars from public repositories.
- Highlights the user with more stars and shows a tie when totals are equal.

## Run locally

No build tools or package installation are required.

1. Download or clone this repository.
2. Open `index.html` in a browser, or use the VS Code Live Server extension.
3. Search for a username such as `octocat`.
4. Enable Battle Mode to compare two usernames.

## Files

```text
github-profile-explorer/
├── index.html
├── style.css
├── script.js
├── README.md
└── Prompts.md
```

## API and rate limits

The project uses the unauthenticated public GitHub REST API. GitHub applies request limits, so avoid repeated rapid searches. A `403` or `429` response is shown as a rate-limit message.

Do not put a personal access token in browser JavaScript or commit a token to GitHub. A token embedded in a client-side app can be viewed by anyone. If authenticated requests are required for a later version, use a secure backend to keep credentials private.

## QA checklist

- [ ] Search `octocat` and confirm profile details appear.
- [ ] Confirm the loading indicator appears while the request is in progress.
- [ ] Search a deliberately invalid username and confirm the “User Not Found” state.
- [ ] Confirm latest repositories and links render.
- [ ] Enable Battle Mode and compare two valid usernames.
- [ ] Check the layout on a narrow/mobile screen.
- [ ] Confirm no API token or secret is committed.

## Technologies

HTML5 · CSS3 · JavaScript (ES6+) · Fetch API · Promises · Async/Await · JSON · GitHub REST API
