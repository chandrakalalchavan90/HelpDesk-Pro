# HelpDesk-Pro

HelpDesk-Pro is a small support-ticket dashboard. The React app displays tickets and lets a support team create, search, filter, update, and delete them. The Express API stores ticket data in MongoDB.

## Features

- View tickets with requester, priority, status, category, and creation date.
- Search tickets and filter by status or priority.
- Create tickets, change their status, and delete them.
- View ticket details in a dialog.
- Show ticket counts and a date- and time-based dashboard greeting.
- Validate ticket fields in the browser and again on the server.

## Technologies

- **Frontend:** React 19, Vite 8, JavaScript, CSS
- **Backend:** Node.js, Express 5
- **Database:** MongoDB with Mongoose 9
- **Other:** `cors`, `dotenv`, and `nodemon`

## Architecture

This repository contains two separate npm packages; there is no root package/workspace configuration.

- `client/` contains the React single-page app. `src/main.jsx` mounts `src/App.jsx`; `src/App.css` and `src/index.css` contain page and global styles.
- `client/src/App.jsx` makes requests to `/api/tickets` for list/search/filter, create, status updates, and deletion.
- `client/vite.config.js` proxies `/api` requests to `http://localhost:5000` while Vite is running in development.
- `server/index.js` configures Express, connects to MongoDB, exposes `/api/health`, and mounts the ticket router.
- `server/routes/tickets.js` implements ticket endpoints. `server/models/Ticket.js` defines the persisted ticket fields and validation.
- `screenshots/` contains the dashboard and browser validation screenshots shown below.

## Validation and error handling

In simple terms, the server checks ticket data before saving it. The Mongoose model requires a subject, description, requester name, and valid-looking email; it trims text, limits field lengths, and restricts priority and status to known values. Priority and status have defaults. The create route only copies the supported fields from the request. The status-update route accepts exactly one field, `status`, and rejects other shapes or invalid values.

The API returns `404` when a route or ticket is missing. Invalid model data, malformed JSON, and invalid MongoDB IDs are reported as `400` errors. Unexpected errors are logged on the server and return a general `500` message. Express 5 forwards rejected async route handlers to this error middleware.

One gap: unknown status or priority values in the **list query** are currently ignored rather than rejected, so a request with an invalid filter can return a broader result than expected. CORS currently allows requests from any origin; restrict it before public deployment. The API does not include authentication or authorization.

## Setup

You need Node.js with npm and a MongoDB instance. By default, the server connects to `mongodb://127.0.0.1:27017/helpdeskpro` on port `5000`.

Install dependencies in each package separately:

```powershell
cd server
npm ci
Copy-Item .env.example .env
```

Change values in `server/.env` only if MongoDB or the API port differs from the defaults. Then install the client dependencies in another terminal:

```powershell
cd client
npm ci
```

## Run

Start MongoDB first. In one terminal, start the API from `server/`:

```powershell
npm run dev
```

In another terminal, start the dashboard from `client/`:

```powershell
npm run dev
```

Open the local URL printed by Vite. Its development proxy forwards the dashboard's `/api` requests to the API on port `5000`. The client also provides `npm run build` for a production build and `npm run lint` for linting. Production hosting must separately configure how `/api` reaches the Express server; the Vite development proxy is not included in the built app.

## Screenshots

![HelpDesk dashboard](screenshots/dashboard.png)

![Browser validation for an empty ticket form](screenshots/validation.png)

## Known limitations

- There is no sign-in, user management, roles, or ticket ownership.
- Tickets cannot be edited except for their status; comments, attachments, and assignment are not implemented.
- The list has no pagination, and dashboard counts are based on the currently displayed filtered results.
- Invalid list-filter values are silently ignored.
- The Vite proxy only works in development; production needs API routing configured by the host.
- There is no automated test suite.

## Code0 activities

### 1. Repository review

- **How Code0 helped:** Traced the dashboard requests through the Vite proxy, Express routes, and Mongoose model to describe how the frontend and API fit together.
- **What you verified:** The frontend lint and production build passed before the date-display change. A ticket remained after a page reload.
- **Outcome:** The dashboard and API use matching ticket endpoints, and the reload check confirmed a created ticket was still available afterward.

### 2. Fixing the hard-coded day, greeting, and year

- **How Code0 helped:** Replaced the fixed weekday and greeting with values based on the browser's current local date and time, and made the footer year automatic.
- **What you verified:** The displayed day, greeting, and year were correct.
- **Outcome:** Those dashboard labels now update from the current date and time rather than fixed text.

### 3. Validation and error handling review

- **How Code0 helped:** Explained the server's Mongoose field checks, restricted status update, and HTTP error responses in plain language.
- **What you verified:** The browser blocked submission of an empty ticket form.
- **Outcome:** The client-side empty-form check is verified. Server validation and error responses were reviewed in code, not separately runtime-tested.
