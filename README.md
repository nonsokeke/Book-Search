# Book Search

A lightweight web application that searches books by title using the free [Open Library API](https://openlibrary.org/developers/api).

## What the App Does

- **Debounced Title Search:** Waits 450 ms after the user stops typing before sending an API request, preventing unnecessary requests on every keystroke.
- **Book Details Display:** Shows each matching book's title, author(s), and cover image (with a clean fallback when no cover is available).
- **Pagination ("Show more results"):** Loads 12 books at a time and lets users fetch additional pages of results on demand.

## Screenshot

![Book Search App Screenshot](https://github.com/nonsokeke/Book-Search/blob/main/screenshot.png)

## Tools & AI Assistants Used

- **Languages & Web Standards:** HTML5, CSS3, Vanilla JavaScript (`fetch`, `AbortController`, `setTimeout`)
- **External APIs:** Open Library Search API (`openlibrary.org/search.json`) and Open Library Covers API (`covers.openlibrary.org`)
- **Hosting:** GitHub & GitHub Pages
- **AI Assistance:** Google Gemini was used to help structure the project files.
