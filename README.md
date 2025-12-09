# Blog REST API

A clean and modular Blog REST API built with Node.js, Express, PostgreSQL, and JWT authentication. Supports user registration/login, role-based access control (RBAC), CRUD posts, nested comments, and Postman collection for testing.

## Features
- User authentication (Register, Login, Access & Refresh tokens)
- Role-based access control (Admin, Author, User)
- CRUD operations for Posts
- Nested Comments (create, update, delete)
- Pagination on list endpoints
- Protected routes using Bearer JWT
- PostgreSQL database integration
- Includes Postman Collection for testing

## Tech Stack
- Node.js + Express
- PostgreSQL (pg / Sequelize or Prisma)
- JWT Authentication
- bcrypt password hashing

## Installation
Clone the repository and install dependencies:

git clone <your_repo_url>
cd blog-rest-api
npm install



## Environment Variables
Create a `.env` file in the root folder using the `.env.example` template.
Required variables:

PORT=8000
DATABASE_URL=postgres://user:password@localhost:5432/blogdb
JWT_SECRET=
JWT_REFRESH_SECRET=

## Running the Project
Start the development server:


npm run dev



## API Overview

### Auth Routes
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`

### Post Routes
- `GET /posts`
- `POST /posts` (Author/Admin only)
- `GET /posts/:slug`
- `PUT /posts/:slug` (Owner/Admin only)
- `DELETE /posts/:slug` (Owner/Admin only)

### Comment Routes
- `POST /comments/post/:slug`
- `PUT /comments/:id`
- `DELETE /comments/:id`

## Accessing Protected Routes
Send the token in the header:


Authorization: Bearer <access_token>



## Database Schema (Simplified)


Users: id, username, email, password, role
Posts: id, title, slug, content, authorId
Comments: id, content, postId, userId



## Postman Collection
Import the included file:


postman_collection.json


It contains all routes for Register, Login, Posts, and Comments.

## Submission Requirements
This repository includes:
- Complete source code
- README.md
- `.env.example`
- Postman collection
- Database schema description

## License
MIT

