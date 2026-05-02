# Task Manager App

A full-stack task and project management web app with role-based access (Admin / Member).

## Features
- Authentication: signup and login with JWT
- Project management: create projects, invite team members, assign roles
- Task management: create tasks, assign them, update statuses, track due dates
- Dashboard: summary of tasks, overdue count, and recent activity
- Role-based access control: project admins manage members and members contribute to tasks
- REST API backend with MongoDB
- React/Vite frontend

## Local Setup

1. Install dependencies

```bash
npm install
npm install --prefix backend
npm install --prefix frontend
```

2. Configure environment

- Copy `backend/.env.example` to `backend/.env`
- Copy `frontend/.env.example` to `frontend/.env`

3. Start the app

```bash
npm run dev
```

4. Open the frontend at `http://localhost:5173`

## Production Build

```bash
npm run build
npm start
```

Backend will serve the built frontend from `frontend/dist`.

## Deployment

This app is ready to deploy on Railway.

Configure these variables in your Railway project:

- `MONGO_URI`
- `JWT_SECRET`

Railway will install dependencies, run the `postinstall` build step, and then start the backend server.

Set the start command to:

```bash
npm start
```

### Push to GitHub

If you have a GitHub repository ready, add it as the remote and push:

```bash
git remote add origin <your-github-repo-url>
git push -u origin main
```

If you need to create the repo manually, do so in GitHub first, then connect it in Railway.

If you want to deploy from this repo, add a Railway project and connect the GitHub repo. Railway will use the root `package.json` and `Procfile` to launch the app.

## Repository Structure

- `backend/`: Express API server
- `frontend/`: React frontend using Vite

## Notes

- Use project-level admin roles to manage members and protect project settings.
- Tasks are linked to projects and can be filtered by project or assignee.