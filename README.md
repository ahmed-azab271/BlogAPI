# Blog API

A complete REST API for a modern blogging platform built with Node.js, Express, and MongoDB. Features include posts, comments, likes, follows, bookmarks, notifications, and more.

## Project Overview

This is a full-featured blog API that supports:
- User authentication and authorization
- Full-text search for posts and users
- Post drafts and scheduling
- Post views tracking
- User follow/unfollow system
- Bookmark management
- Notifications system
- Comments with replies
- Likes on posts and comments

## Features

### Authentication & Users
- Sign up and sign in
- Password reset via email
- Profile picture management
- User search

### Posts
- Create, read, update, delete posts
- Post status: draft, published, scheduled
- Publish draft posts
- Schedule posts for future publication
- Full-text search with filters (date range, tags)
- View count tracking
- Post images support

### Comments & Interactions
- Create comments and replies
- Edit and delete comments
- Like posts and comments
- Bookmark posts
- View counts per post

### Social Features
- Follow/unfollow users
- View followers and following lists
- Real-time notifications
- Notification types: comment, like, follow, reply

### Notifications
- Create notifications for: comments, likes, follows, replies
- Mark notifications as read
- Delete notifications
- Filter by unread status

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **Email**: Nodemailer
- **Image Upload**: ImageKit
- **Validation**: Joi
- **Security**: Helmet, CORS, XSS protection, Rate limiting

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB
- ImageKit account (for image uploads)
- Gmail account (for email notifications)
- Kashier account (for payments - optional)

### Installation

1. **Clone and install dependencies**
```bash
cd Project
npm install
```

2. **Setup environment variables**

Create a `.env` file in the root directory with all required variables:

```env
PORT=3000

MONGO_URI=mongodb://localhost:27017
DB_NAME=blog_db

JWT_SECRET=your_super_secret_jwt_key_min_32_chars

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_gmail_app_password
EMAIL_FROM=your_email@gmail.com

FRONTEND_URL=http://localhost:3000

IMAGEKIT_PUBLIC_KEY=your_imagekit_public_key
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/your_id

KASHIER_URL=https://api.kashier.io
KASHIER_API_KEY=your_kashier_api_key
KASHIER_SECRET_KEY=your_kashier_secret_key
KASHIER_MERCHANT_ID=your_merchant_id
WEBHOOK_URL=http://localhost:3000/donation/webhook
```

3. **Start MongoDB**
```bash
mongod
```

4. **Run the server**
```bash
npm start
```

Server will start on `http://localhost:3000`

## API Testing

A complete Postman collection is included: **Blog-API-Postman-Collection.json**

### How to use:
1. Import `Blog-API-Postman-Collection.json` into Postman
2. Set the `baseUrl` variable to `http://localhost:3000`
3. Sign up and sign in to get a JWT token (automatically saved)
4. All authenticated endpoints will use the token automatically

## API Endpoints Overview

### Users
- `POST /users/sign-up` - Register new user
- `POST /users/sign-in` - Login user
- `GET /users/search?q=keyword` - Search users
- `GET /users/:userId/followers` - Get followers
- `GET /users/:userId/following` - Get following list
- `POST /users/:userId/follow` - Follow user
- `DELETE /users/:userId/follow` - Unfollow user
- `GET /users/bookmarks` - Get user's bookmarks

### Posts
- `POST /posts` - Create post
- `GET /posts` - Get all posts
- `GET /posts/search?q=keyword` - Search posts
- `GET /posts/drafts` - Get draft posts
- `POST /posts/:id/publish` - Publish draft
- `POST /posts/:id/schedule` - Schedule post
- `GET /posts/:id` - Get post details
- `POST /posts/:id/view` - Increment view count
- `POST /posts/:id/bookmark` - Bookmark post
- `DELETE /posts/:id/bookmark` - Remove bookmark
- `PATCH /posts/:id` - Update post
- `DELETE /posts/:id` - Delete post

### Comments
- `POST /comments` - Create comment
- `GET /comments` - Get all comments
- `PATCH /comments/:id` - Update comment
- `DELETE /comments/:id` - Delete comment

### Likes
- `POST /likes` - Toggle like
- `GET /likes/count?targetType=Post&targetId=id` - Get likes count
- `GET /likes/check?targetType=Post&targetId=id` - Check if user liked

### Notifications
- `GET /notifications` - Get notifications
- `PATCH /notifications/:id/read` - Mark as read
- `PATCH /notifications/read-all` - Mark all as read
- `DELETE /notifications/:id` - Delete notification
- `DELETE /notifications` - Delete all notifications

## Project Structure

```
Project/
├── Model/              # MongoDB schemas
├── Service/            # Business logic
├── Controller/         # Request handlers
├── Router/             # Route definitions
├── schemas/            # Validation schemas (Joi)
├── middlewares/        # Custom middleware
├── templates/          # Email templates
├── helpers/            # Helper functions
├── index.js            # Main app file
└── package.json        # Dependencies
```

## Key Files

- **index.js** - App initialization and router setup
- **Model/** - Database schemas
- **Service/** - Core business logic
- **Controller/** - HTTP request handlers
- **Router/** - Route definitions
- **schema/** - Joi validation schemas

## Security Features

- JWT authentication
- Password hashing with bcryptjs
- Rate limiting
- CORS protection
- Helmet for HTTP headers
- XSS protection
- MongoDB injection prevention
- Input validation with Joi

## Notes

- Email notifications require proper email configuration in `.env`
- Image uploads use ImageKit service
- Text search requires MongoDB text indexes (already configured)
- Some features are async (emails, notifications) and won't block responses

## Author

Created as an ITI Node.js project
