# AI Blog — MERN Stack

A production-ready blog platform built with MongoDB, Express.js, React.js, and Node.js.

## Features

- **Authentication**: JWT via HttpOnly cookies, bcrypt password hashing
- **Roles**: User & Admin with role-based route protection
- **Blogs**: Create, edit, delete with Cloudinary image uploads
- **Interactions**: Like/Unlike posts, comment, edit/delete comments
- **Search & Filter**: Search by keyword/tags, filter by category, paginated results
- **Rich Text Editor**: React Quill for blog content
- **Admin Dashboard**: Manage blogs, users, and categories
- **Responsive UI**: Tailwind CSS with clean, modern design

## Project Structure

```
ai-blog/
├── backend/          # Express.js API
│   ├── config/       # DB & Cloudinary config
│   ├── controllers/  # Route handlers
│   ├── middleware/   # Auth, role, upload, error handling
│   ├── models/       # Mongoose schemas
│   ├── routes/       # Express routes
│   ├── utils/        # Helpers (token, API features)
│   └── server.js
│
└── frontend/         # React.js app
    └── src/
        ├── components/  # Reusable UI components
        ├── pages/       # Route pages
        ├── store/       # Redux Toolkit store & slices
        ├── services/    # Axios API services
        ├── hooks/       # Custom React hooks
        └── App.jsx
```

## Quick Start

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
# Fill in your MongoDB URI, JWT secret, and Cloudinary credentials
npm install
npm run dev
```

### 2. Frontend Setup

```bash
cd frontend
cp .env.example .env
# Set VITE_API_URL if needed
npm install
npm run dev
```

## Environment Variables

### Backend (`backend/.env`)
```
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb+srv://...
JWT_SECRET=your_secret
JWT_EXPIRE=7d
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
CLIENT_URL=http://localhost:5173
```

### Frontend (`frontend/.env`)
```
VITE_API_URL=http://localhost:5000/api
```

## API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register user | — |
| POST | `/api/auth/login` | Login | — |
| POST | `/api/auth/logout` | Logout | — |
| GET | `/api/auth/profile` | Get profile | ✓ |
| GET | `/api/blogs` | List blogs (search/filter/paginate) | — |
| GET | `/api/blogs/:id` | Get blog details | — |
| POST | `/api/blogs` | Create blog | ✓ |
| PUT | `/api/blogs/:id` | Update blog | ✓ |
| DELETE | `/api/blogs/:id` | Delete blog | ✓ |
| PUT | `/api/blogs/like/:id` | Toggle like | ✓ |
| POST | `/api/comments/:blogId` | Add comment | ✓ |
| PUT | `/api/comments/:id` | Edit comment | ✓ |
| DELETE | `/api/comments/:id` | Delete comment | ✓ |
| GET | `/api/categories` | List categories | — |
| POST | `/api/categories` | Create category | Admin |
| DELETE | `/api/categories/:id` | Delete category | Admin |

## Deployment

- **Backend**: Render — set `NODE_ENV=production` and all env vars
- **Frontend**: Vercel — set `VITE_API_URL` to your Render backend URL
- **Database**: MongoDB Atlas

## Tech Stack

- **Frontend**: React 18, Redux Toolkit, React Router v6, Tailwind CSS, React Hook Form, React Quill, Axios
- **Backend**: Node.js, Express.js, MongoDB, Mongoose, JWT, bcryptjs, Multer, Cloudinary, Morgan
