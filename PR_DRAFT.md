PR Title: Part 4 — Real-time Search, Favorites, and Persistence

Description:

This PR implements the final part of the RecipeJS project. It adds:

- A debounced real-time search input that searches recipe titles and ingredients.
- Per-recipe favorite (heart) buttons.
- Favorites persisted using `localStorage` so favorites remain after refresh.
- A "Favorites" toggle button to view only favorited recipes.
- A live recipe counter showing "Showing X of Y recipes" that updates with filters/search.

Files changed:
- index.html — search UI, favorites toggle, recipe counter UI
- app.js — search, debounce, favorites Set, localStorage persistence, favorites toggle wiring, counter logic, favorite button UI
- style.css — styling for search input, favorite button, counter

Testing notes:
- Open `index.html` in a browser.
- Use the search field and verify debounced behavior.
- Click hearts on cards and refresh to confirm persistence.
- Toggle Favorites to view only favorited recipes and observe the counter update.

Suggested branch name: `part4-search-favorites`

Once this PR is created, include the Google Drive link to the demo video in the PR description or the README.
