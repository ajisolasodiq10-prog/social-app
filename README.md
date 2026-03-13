Simple Social App (Node.js + Express + MongoDB)

A beginner-friendly social web application built with Node.js, Express, and MongoDB.

The app allows users to create accounts, log in securely, create posts, like posts, comment on posts, and manage their own content.

This project was built to practice full-stack authentication and CRUD operations.


Features

User Authentication

- Register a new account
- Login with email and password
- Passwords securely hashed using bcrypt
- Authentication handled with JWT

Posts

- Create posts
- View posts
- Edit your own posts
- Delete your own posts
- Posts include username and timestamps

Interactions

- Like posts
- Unlike posts
- Comment on posts

User Profile

- View profile information
- View posts created by the logged-in user

Security

- Protected API routes using JWT middleware
- Only authenticated users can create posts, like, comment, edit, or delete posts

---

Tech Stack

Backend

- Node.js
- Express.js
- MongoDB
- Mongoose

Authentication

- JSON Web Token (JWT)
- bcrypt

Frontend

- HTML
- CSS
- JavaScript (Fetch API)

---

Project Structure

project/

config/
  db.js

middleware/
  authMiddleware.js

models/
  User.js
  Post.js

routes/
  authRoutes.js
  postRoutes.js
  userRoutes.js

public/
  index.html
  login.html
  register.html
  profile.html

  login.js
  register.js
  post.js
  profile.js

server.js

.env.example


Installation

Clone the repository

git clone https://github.com/yourusername/project-name.git

Move into the project

cd project-name

Install dependencies

npm install

Create an environment file

.env

Add the following variables

MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
PORT=5000

Start the server

node server.js

Open the app in your browser

http://localhost:5000

---

API Endpoints

Authentication

POST /api/register
POST /api/login

Posts

GET /api/posts
POST /api/posts
PUT /api/posts/:id
DELETE /api/posts/:id

Interactions

POST /api/posts/:id/like
POST /api/posts/:id/comment

User

GET /api/users/profile
GET /api/posts/me

---

Future Improvements

Possible improvements for this project:

- Image uploads for posts
- Follow system
- Notifications
- Pagination for posts
- Better UI styling


License

This project is open-source and available for learning purposes.