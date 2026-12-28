const API_BASE = "https://api.github.com/users";

const searchForm = document.querySelector("#search-form");
const usernameInput = document.querySelector("#username");
const exampleButton = document.querySelector("#example-btn");
const battleToggle = document.querySelector("#battle-toggle");
const battleForm = document.querySelector("#battle-form");
const statusBox = document.querySelector("#status");
const results = document.querySelector("#results");

function setStatus(message = "", isError = false, isLoading = false) {
  statusBox.className = `status${isError ? " error" : ""}`;
  statusBox.replaceChildren();
  if (isLoading) {
    const wrapper = document.createElement("span");
    wrapper.className = "loading";
    const spinner = document.createElement("span");
    spinner.className = "spinner";
    spinner.setAttribute("aria-hidden", "true");
    wrapper.append(spinner, document.createTextNode(message));
    statusBox.append(wrapper);
  } else {
    statusBox.textContent = message;
  }
}

function safeText(value, fallback = "Not provided") {
  return value === null || value === undefined || value === "" ? fallback : String(value);
}

function formatDate(isoDate) {
  if (!isoDate) return "Not available";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "Not available";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit", month: "short", year: "numeric", timeZone: "UTC"
  }).format(date);
}

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: { "Accept": "application/vnd.github+json" }
  });
  if (!response.ok) {
    if (response.status === 404) throw new Error("USER_NOT_FOUND");
    if (response.status === 403 || response.status === 429) throw new Error("RATE_LIMIT");
    throw new Error(`HTTP_${response.status}`);
  }
  return response.json();
}

async function getUserAndRepos(username) {
  const cleanUsername = username.trim();
  if (!cleanUsername) throw new Error("EMPTY_USERNAME");
  const user = await fetchJson(`${API_BASE}/${encodeURIComponent(cleanUsername)}`);
  const repos = await fetchJson(`${user.repos_url}?sort=updated&per_page=100`);
  const latestRepos = [...repos]
    .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
    .slice(0, 5);
  const totalStars = repos.reduce((total, repo) => total + (Number(repo.stargazers_count) || 0), 0);
  return { user, repos: latestRepos, totalStars };
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function createProfileCard(user) {
  const card = makeElement("article", "profile-card");
  const head = makeElement("div", "profile-head");
  const avatar = makeElement("img", "avatar");
  avatar.src = user.avatar_url;
  avatar.alt = `${user.login}'s GitHub avatar`;
  avatar.loading = "lazy";

  const identity = makeElement("div");
  identity.append(
    makeElement("h2", "profile-name", safeText(user.name, user.login)),
    makeElement("a", "login", `@${user.login}`)
  );
  identity.lastChild.href = user.html_url;
  identity.lastChild.target = "_blank";
  identity.lastChild.rel = "noopener noreferrer";
  head.append(avatar, identity);
  card.append(head, makeElement("p", "bio", safeText(user.bio, "This user has not added a bio yet.")));

  const stats = makeElement("div", "stats");
  [
    ["Followers", user.followers],
    ["Following", user.following],
    ["Public repos", user.public_repos]
  ].forEach(([label, value]) => {
    const item = makeElement("div", "stat");
    item.append(makeElement("strong", "", Number(value ?? 0).toLocaleString()), makeElement("span", "", label));
    stats.append(item);
  });
  card.append(stats);

  const links = makeElement("div", "profile-links");
  const joined = makeElement("span", "", `Joined ${formatDate(user.created_at)}`);
  links.append(joined);
  if (user.blog) {
    const portfolio = makeElement("a", "", "Portfolio ↗");
    portfolio.href = /^https?:\/\//i.test(user.blog) ? user.blog : `https://${user.blog}`;
    portfolio.target = "_blank";
    portfolio.rel = "noopener noreferrer";
    links.append(portfolio);
  }
  const github = makeElement("a", "", "GitHub profile ↗");
  github.href = user.html_url;
  github.target = "_blank";
  github.rel = "noopener noreferrer";
  links.append(github);
  card.append(links);
  return card;
}

function createRepoPanel(repos) {
  const panel = makeElement("section", "repo-panel");
  const heading = makeElement("h3", "section-heading");
  heading.append(document.createTextNode("Latest repositories"), makeElement("small", "", "TOP 5 · BY LAST UPDATE"));
  panel.append(heading);
  if (!repos.length) {
    panel.append(makeElement("div", "empty", "No public repositories were found."));
    return panel;
  }
  const list = makeElement("div", "repo-list");
  repos.forEach(repo => {
    const item = makeElement("article", "repo");
    const top = makeElement("div", "repo-top");
    const link = makeElement("a", "", repo.name);
    link.href = repo.html_url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    top.append(link, makeElement("span", "", `★ ${Number(repo.stargazers_count).toLocaleString()}`));
    item.append(top, makeElement("p", "", safeText(repo.description, "No description provided.")));
    const meta = makeElement("div", "repo-meta");
    meta.append(
      makeElement("span", "", repo.language || "Language not set"),
      makeElement("span", "", `Updated ${formatDate(repo.updated_at)}`),
      makeElement("span", "", `Forks ${repo.forks_count}`)
    );
    item.append(meta);
    list.append(item);
  });
  panel.append(list);
  return panel;
}

async function searchSingle(username) {
  results.replaceChildren();
  setStatus("Loading profile and repositories…", false, true);
  try {
    const data = await getUserAndRepos(username);
    results.append(createProfileCard(data.user), createRepoPanel(data.repos));
    setStatus(`Showing GitHub profile for @${data.user.login}.`);
  } catch (error) {
    showError(error);
  }
}

function showError(error) {
  results.replaceChildren();
  if (error.message === "USER_NOT_FOUND") {
    setStatus("User Not Found — check the username and try again.", true);
  } else if (error.message === "RATE_LIMIT") {
    setStatus("GitHub API rate limit reached. Please wait and try again later.", true);
  } else if (error.message === "EMPTY_USERNAME") {
    setStatus("Please enter a GitHub username.", true);
  } else {
    setStatus("Something went wrong while loading GitHub data. Please try again.", true);
    console.error(error);
  }
}

function createBattleCard(data, isWinner) {
  const card = makeElement("article", `profile-card battle-person ${isWinner ? "winner" : "loser"}`);
  card.append(makeElement("span", "result-tag", isWinner ? "★ WINNER" : "RUNNER-UP"));
  const head = makeElement("div", "profile-head");
  const avatar = makeElement("img", "avatar");
  avatar.src = data.user.avatar_url;
  avatar.alt = `${data.user.login}'s avatar`;
  const identity = makeElement("div");
  identity.append(makeElement("h2", "profile-name", safeText(data.user.name, data.user.login)));
  const link = makeElement("a", "login", `@${data.user.login}`);
  link.href = data.user.html_url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  identity.append(link);
  head.append(avatar, identity);
  const stars = makeElement("div", "stars-total");
  stars.append(makeElement("strong", "", `★ ${data.totalStars.toLocaleString()}`), makeElement("span", "", "Total stars across public repositories"));
  card.append(head, stars);
  return card;
}

async function compareUsers(firstName, secondName) {
  results.replaceChildren();
  setStatus("Loading both profiles and repository data…", false, true);
  try {
    // Promise.all runs both independent user/repository requests concurrently.
    const [first, second] = await Promise.all([
      getUserAndRepos(firstName),
      getUserAndRepos(secondName)
    ]);
    const firstWins = first.totalStars >= second.totalStars;
    const grid = makeElement("div", "battle-grid");
    grid.append(createBattleCard(first, firstWins), createBattleCard(second, !firstWins));
    const winner = firstWins ? first : second;
    const winnerCard = makeElement("section", "winner-card");
    winnerCard.append(
      makeElement("h2", "", first.totalStars === second.totalStars ? "It's a tie!" : `@${winner.user.login} wins the battle!`),
      makeElement("p", "", `Total stars: ${winner.totalStars.toLocaleString()} · Comparison based on the public repositories returned by GitHub.`)
    );
    results.append(grid, winnerCard);
    setStatus("Battle comparison complete.");
  } catch (error) {
    showError(error);
  }
}

searchForm.addEventListener("submit", event => {
  event.preventDefault();
  searchSingle(usernameInput.value);
});

exampleButton.addEventListener("click", () => {
  usernameInput.value = "octocat";
  searchSingle("octocat");
});

battleToggle.addEventListener("change", () => {
  battleForm.classList.toggle("hidden", !battleToggle.checked);
  searchForm.classList.toggle("hidden", battleToggle.checked);
  results.replaceChildren();
  setStatus("");
});

battleForm.addEventListener("submit", event => {
  event.preventDefault();
  compareUsers(
    document.querySelector("#battle-user-one").value,
    document.querySelector("#battle-user-two").value
  );
});
