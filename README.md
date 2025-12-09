# Blog REST API

A clean and modular Blog REST API built with **Node.js**, **Express**, **PostgreSQL**, and **JWT authentication**.  
Supports user registration/login, role-based access control (RBAC), CRUD posts, nested comments, pagination, and comes with a Postman collection for easy testing.


## Features

- User authentication (Register, Login, Access & Refresh tokens)  
- Role-based access control (Admin, Author, User)  
- CRUD operations for Posts  
- Nested Comments (create, update, delete)  
- Pagination on list endpoints  
- Protected routes using Bearer JWT  
- PostgreSQL database integration  
- Postman Collection included for testing  


## Tech Stack

- **Backend:** Node.js + Express  
- **Database:** PostgreSQL (using `pg` / Sequelize / Prisma)  
- **Authentication:** JWT  
- **Security:** bcrypt for password hashing  



## Installation

1. Clone the repository:

git clone http://github.com/seelapreethi/blog-rest-api
cd blog-rest-api

2. Install dependencies:
npm install


3. Create a `.env` file in the root folder using `.env.example` as a template:


PORT=8000
DATABASE_URL=postgresql://user:password@localhost:5432/blogdb
JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
ACCESS_TOKEN_EXPIRES_MINUTES=15
REFRESH_TOKEN_EXPIRES_DAYS=7


## Running the Project

Start the development server:

npm run dev


The API will be available at: `http://localhost:8000`


## API Overview

### Authentication Routes

| Method | Endpoint         | Description                                |
| ------ | ---------------- | ------------------------------------------ |
| POST   | `/auth/register` | Register a new user                        |
| POST   | `/auth/login`    | Login and get access & refresh tokens      |
| POST   | `/auth/refresh`  | Get a new access token using refresh token |
| POST   | `/auth/logout`   | Invalidate refresh token                   |


### Post Routes

| Method | Endpoint       | Access            |
| ------ | -------------- | ----------------- |
| GET    | `/posts`       | Public            |
| POST   | `/posts`       | Author/Admin only |
| GET    | `/posts/:slug` | Public            |
| PUT    | `/posts/:slug` | Owner/Admin only  |
| DELETE | `/posts/:slug` | Owner/Admin only  |


### Comment Routes

| Method | Endpoint               | Access           |
| ------ | ---------------------- | ---------------- |
| POST   | `/comments/post/:slug` | Logged-in users  |
| PUT    | `/comments/:id`        | Owner/Admin only |
| DELETE | `/comments/:id`        | Owner/Admin only |



## Accessing Protected Routes

Include the JWT access token in the `Authorization` header:


Authorization: Bearer <access_token>

## Database Schema (Simplified)

**Users**

* `id` (PK)
* `username`
* `email`
* `password`
* `role` (Admin, Author, User)

**Posts**

* `id` (PK)
* `title`
* `slug` (unique)
* `content`
* `authorId` (FK → Users.id)

**Comments**

* `id` (PK)
* `content`
* `postId` (FK → Posts.id)
* `userId` (FK → Users.id)


## Postman Collection

Import the included file `postman_collection.json` in Postman.
It contains all routes for:

* Authentication (Register/Login)
* Posts CRUD
* Comments CRUD



## License

MIT

