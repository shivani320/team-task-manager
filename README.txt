TASK MANAGER APP
================

A full-stack task and project management web app with role-based access (Admin / Member).

FEATURES
--------
- Authentication: signup and login with JWT
- Project management: create projects, invite team members, assign roles
- Task management: create tasks, assign them, update statuses, track due dates
- Dashboard: summary of tasks, overdue count, and recent activity
- Role-based access control: project admins manage members and members contribute to tasks
- REST API backend with MongoDB
- React/Vite frontend

LOCAL SETUP
-----------

1. Install dependencies

   npm install
   npm install --prefix backend
   npm install --prefix frontend

2. Configure environment

   - Copy backend/.env.example to backend/.env
   - Copy frontend/.env.example to frontend/.env

3. Start the app

   npm run dev

4. Open the frontend at http://localhost:5173

PRODUCTION BUILD
----------------

   npm run build
   npm start

Backend will serve the built frontend from frontend/dist.

DEPLOYMENT
----------

This app is ready to deploy on Railway.

Configure these variables in your Railway project:

- MONGO_URI
- JWT_SECRET

Railway will install dependencies, run the postinstall build step, and then start the backend server.

Set the start command to:

   npm start

Push to GitHub

If you have a GitHub repository ready, add it as the remote and push:

   git remote add origin <your-github-repo-url>
   git push -u origin main

If you need to create the repo manually, do so in GitHub first, then connect it in Railway.

If you want to deploy from this repo, add a Railway project and connect the GitHub repo. Railway will use the root package.json and Procfile to launch the app.

REPOSITORY STRUCTURE
--------------------

- backend/: Express API server
- frontend/: React frontend using Vite

NOTES
-----

- Use project-level admin roles to manage members and protect project settings.
- Tasks are linked to projects and can be filtered by project or assignee.

GITHUB REPOSITORY
-----------------
https://github.com/shivani320/team-task-manager

API ENDPOINTS
-------------

Authentication:
- POST /api/auth/signup - User signup
- POST /api/auth/login - User login

Projects:
- GET /api/projects - List user's projects
- POST /api/projects - Create new project
- GET /api/projects/:id - Get project details
- PUT /api/projects/:id - Update project
- POST /api/projects/:id/members - Add member to project
- DELETE /api/projects/:id/members/:memberId - Remove member

Tasks:
- GET /api/tasks - List user's tasks
- POST /api/tasks - Create new task
- PUT /api/tasks/:id - Update task
- DELETE /api/tasks/:id - Delete task

Dashboard:
- GET /api/dashboard - Get dashboard summary and recent tasks

ENVIRONMENT VARIABLES
---------------------

Backend (.env):
- PORT=4000
- MONGO_URI=mongodb+srv://shivani:shivani123@cluster0.omntqbo.mongodb.net/?appName=Cluster0
- JWT_SECRET=supersecretkey

Frontend (.env):
- VITE_API_URL=http://localhost:4000/api

TECH STACK
----------

Frontend:
- React 18
- Vite
- React Router DOM

Backend:
- Express.js
- MongoDB with Mongoose
- JWT authentication
- Bcryptjs for password hashing

DATABASE SCHEMA
---------------

Users:
- name (string)
- email (unique, lowercase)
- password (hashed)
- role (Admin/Member)

Projects:
- name
- description
- owner (User reference)
- members (array of user references with roles)

Tasks:
- title
- description
- status (Todo/In Progress/Review/Done)
- dueDate (optional)
- project (Project reference)
- assignee (User reference, optional)
- createdBy (User reference)
