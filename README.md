# TaskFlow Dashboard

A responsive task management dashboard built with **React**, **React Router DOM**, and **plain CSS**. It uses the [JSONPlaceholder](https://jsonplaceholder.typicode.com/guide/) mock API for CRUD operations.

---

## Prerequisites

- [Node.js](https://nodejs.org/) **18+** (recommended: LTS)
- npm (comes with Node.js)

Check your versions:

```bash
node -v
npm -v
```

---

## Install

From the project root:

```bash
cd taskflow-dashboard
npm install
```

This installs all dependencies listed in `package.json` (React, React Router DOM, Vite, etc.).

---

## Run (development)

Start the local development server:

```bash
npm run dev
```

Then open the URL shown in the terminal, usually:

**http://localhost:5173/**

The app hot-reloads when you edit source files.

Stop the server with `Ctrl + C`.

---

## Other scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run the linter |

### Production build example

```bash
npm run build
npm run preview
```

---

## Project structure

```
taskflow-dashboard/
├── public/                 # Static assets
├── src/
│   ├── api/todos.js        # Fetch API client (JSONPlaceholder)
│   ├── components/         # Header, AddTaskForm, TaskList, TaskItem, StatusState
│   ├── context/            # Shared todos state + CRUD
│   ├── pages/              # Dashboard + Task Details
│   ├── App.jsx             # Router setup
│   ├── main.jsx            # App entry
│   └── index.css           # Global styles
├── index.html
├── package.json
└── vite.config.js
```

---

## Features

- Header with TaskFlow branding and completed-task counter
- Add task (button disabled while the request is in progress)
- Task list with checkbox, title, and delete
- Line-through styling for completed tasks
- Loading, Error (Retry), and Empty states
- Task details page at `/tasks/:id`
- Responsive layout for mobile, tablet, and desktop

---

## API

**Base URL:** `https://jsonplaceholder.typicode.com`

| Method | Endpoint | Used for |
|--------|----------|----------|
| GET | `/todos?_limit=10` | Load dashboard tasks |
| GET | `/todos/{id}` | Task details |
| POST | `/todos` | Create a task |
| PATCH | `/todos/{id}` | Toggle completed |
| DELETE | `/todos/{id}` | Delete a task |

> **Note:** JSONPlaceholder is a mock API. `POST`, `PATCH`, and `DELETE` return success but do **not** persist data. This app updates **local React state** so the UI stays correct after every CRUD action.
