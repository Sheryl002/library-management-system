## Environment variables

Copy `api/.env.example` to `api/.env` and fill in:

- `DATABASE_URL`: your PostgreSQL connection string
- `JWT_SECRET`: a long random string used to sign login tokens

## API overview

| Method | Route | Access |
| --- | --- | --- |
| POST | `/auth/register` | public |
| POST | `/auth/login` | public, returns a JWT |
| GET | `/genres`, `/genres/:id` | public |
| POST, PATCH, DELETE | `/genres`, `/genres/:id` | public in this version |
| GET | `/books` | public, supports `genreId`, `search`, `page`, `limit` |
| GET | `/books/:id` | public |
| POST, PATCH, DELETE | `/books`, `/books/:id` | LIBRARIAN only |

Import `docs/postman_collection.json` into Postman to try every endpoint. Run
Register, then Login (it saves the token), then the rest.

## Auth decisions

Passwords are hashed with bcrypt before they are stored, and the hash is never
returned. Login returns a signed JWT. `JwtAuthGuard` checks the token and
`RolesGuard` checks `req.user.role` against the roles set with `@Roles()`.
The register endpoint accepts an optional `role` so a LIBRARIAN account can be
created for testing. In a production system, roles would be assigned by an
admin and not chosen by the user.