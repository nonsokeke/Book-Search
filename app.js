const DEBOUNCE_MS = 450;
const PAGE_SIZE = 12;

const titleInput = document.getElementById("titleInput");
const statusEl = document.getElementById("status");
const resultsEl = document.getElementById("results");
const loadMoreBtn = document.getElementById("loadMoreBtn");

let debounceTimer = null;
let currentQuery = "";
let currentPage = 1;
let totalResults = 0;
let activeController = null;

function getCoverUrl(coverId) {
  if (!coverId) return null;
  return `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`;
}

function renderBooks(docs, append = false) {
  if (!append) {
    resultsEl.innerHTML = "";
  }

  const fragment = document.createDocumentFragment();

  docs.forEach((doc) => {
    const card = document.createElement("article");
    card.className = "card";

    const coverWrap = document.createElement("div");
    coverWrap.className = "cover-wrap";

    const coverUrl = getCoverUrl(doc.cover_i);
    if (coverUrl) {
      const img = document.createElement("img");
      img.src = coverUrl;
      img.alt = `Cover for ${doc.title}`;
      img.loading = "lazy";
      img.onerror = () => {
        coverWrap.innerHTML = '<span class="no-cover">Cover unavailable</span>';
      };
      coverWrap.appendChild(img);
    } else {
      coverWrap.innerHTML = '<span class="no-cover">No cover available</span>';
    }

    const title = document.createElement("h2");
    title.className = "book-title";
    title.textContent = doc.title || "Untitled";

    const author = document.createElement("p");
    author.className = "book-author";
    author.textContent =
      Array.isArray(doc.author_name) && doc.author_name.length > 0
        ? doc.author_name.join(", ")
        : "Unknown author";

    card.append(coverWrap, title, author);
    fragment.appendChild(card);
  });

  resultsEl.appendChild(fragment);
}

function updateLoadMoreButton() {
  const loadedCount = resultsEl.children.length;
  if (currentQuery && loadedCount > 0 && loadedCount < totalResults) {
    loadMoreBtn.hidden = false;
    loadMoreBtn.disabled = false;
    loadMoreBtn.textContent = "Show more results";
  } else {
    loadMoreBtn.hidden = true;
  }
}

async function fetchBooks(query, page = 1, append = false) {
  if (activeController) {
    activeController.abort();
  }
  activeController = new AbortController();

  statusEl.textContent = append
    ? `Loading more results for "${query}"...`
    : `Searching for "${query}"...`;

  if (append) {
    loadMoreBtn.disabled = true;
    loadMoreBtn.textContent = "Loading...";
  }

  const url = new URL("https://openlibrary.org/search.json");
  url.searchParams.set("title", query);
  url.searchParams.set("page", String(page));
  url.searchParams.set("limit", String(PAGE_SIZE));

  try {
    const res = await fetch(url.toString(), { signal: activeController.signal });
    if (!res.ok) {
      throw new Error(`Request failed (${res.status})`);
    }

    const data = await res.json();
    totalResults = typeof data.numFound === "number" ? data.numFound : 0;
    const docs = Array.isArray(data.docs) ? data.docs : [];

    renderBooks(docs, append);

    const shown = resultsEl.children.length;
    if (shown === 0) {
      statusEl.textContent = `No books found matching "${query}".`;
    } else {
      statusEl.textContent = `Showing ${shown} of ${totalResults.toLocaleString()} results for "${query}".`;
    }

    updateLoadMoreButton();
  } catch (err) {
    if (err.name === "AbortError") return;
    statusEl.textContent = "Could not load results right now. Please try again.";
    loadMoreBtn.hidden = true;
  }
}

titleInput.addEventListener("input", (event) => {
  const trimmed = event.target.value.trim();
  clearTimeout(debounceTimer);

  if (!trimmed) {
    if (activeController) activeController.abort();
    currentQuery = "";
    currentPage = 1;
    totalResults = 0;
    resultsEl.innerHTML = "";
    loadMoreBtn.hidden = true;
    statusEl.textContent = "Start typing a title to search.";
    return;
  }

  statusEl.textContent = "Waiting until you finish typing...";

  debounceTimer = setTimeout(() => {
    currentQuery = trimmed;
    currentPage = 1;
    fetchBooks(currentQuery, currentPage, false);
  }, DEBOUNCE_MS);
});

loadMoreBtn.addEventListener("click", () => {
  if (!currentQuery) return;
  currentPage += 1;
  fetchBooks(currentQuery, currentPage, true);
});
