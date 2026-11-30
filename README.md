## Client (React + Vite)

A patron-facing catalog that browses and searches books from the API.

1. Make sure the API is running (`cd api && npm run start:dev`).
2. `cd client`
3. `npm install`
4. `client/.env` already points at the API (`VITE_API_URL=http://localhost:3000`). Change it if your API runs elsewhere.
5. `npm run dev`, then open http://localhost:5173

Pages: `/` (book grid with debounced search and a genre filter) and
`/books/:id` (full book details). Loading, error and empty states are handled
in `BookGrid` and `BookDetail`.
### Client state and auth

- **Reading list:** `ReadingListContext` uses a reducer (`ADD_BOOK`,
  `REMOVE_BOOK`, `CLEAR_LIST`) and saves the list to `localStorage`, so it
  survives page reloads. The navbar shows the live count.
- **Login and register:** controlled forms that post to `/auth/login` and
  `/auth/register`. The API does not return a token on register, so the
  register page logs the user in straight after. The JWT is kept in
  `localStorage` under `token`. This is simple, but a script injected into the
  page could read it, so a production app might prefer an httpOnly cookie.
- **Protected routes:** `ProtectedRoute` redirects to `/login` when there is no
  token, and login sends the user back to the page they wanted.
- **Space booking:** `/book-space` is a protected form (space dropdown, date,
  start and end time). The API has no bookings endpoint yet, so the form only
  validates and confirms the request on screen. It is not saved.