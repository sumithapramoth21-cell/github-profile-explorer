# Prompts.md — Pair-programming notes

Use this file to record the prompts used while learning and developing the sprint. Update it with your actual questions and changes; do not claim prompts you did not use.

## Development prompts

1. Explain JavaScript `fetch()`, `async`, `await`, and `response.json()` using this GitHub profile search project.
2. Explain why `fetch()` does not reject automatically for HTTP status codes such as 404, and how to check `response.ok`.
3. Explain how the `repos_url` property from the GitHub user response is used to make a second request.
4. Explain the difference between `Promise.all()` and sequential `await` calls in the Battle Mode feature.
5. Explain how `reduce()` adds the `stargazers_count` values to calculate total stars.
6. Review the loading, not-found, and rate-limit states. Suggest tests for each state.
7. Review the DOM rendering code for unsafe HTML insertion and accessibility issues.

## Concepts to be able to explain

- `fetch(url)` returns a Promise that resolves to a Response.
- `await response.json()` reads and parses the JSON response body.
- `response.ok` is checked because HTTP errors such as 404 still produce a fulfilled fetch Promise.
- `async` functions return Promises; `await` pauses that function until a Promise settles.
- `Promise.all([promiseA, promiseB])` waits for both independent operations and rejects if either rejects.
- `reduce()` combines repository star counts into one total.
- `textContent` is used for API-provided text rather than injecting it as HTML.

## Personal learning log

Add your own notes after testing:

- What I understood:
- What I found difficult:
- What I changed:
- What I will improve next:
