# EduVista — Virtual College Exploration & E-Counselling Platform

A full-stack MERN (MongoDB, Express, React, Node.js) SaaS application for students in India to explore colleges, compare programs, and apply online.

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+
- **MongoDB** running locally (or a MongoDB Atlas URI)

### 1. Clone & Install

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Configure Environment

Edit `server/.env`:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/eduvista
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d
```

### 3. Seed the Database

```bash
cd server
npm run seed
```

This creates:
- **Admin**: `admin@eduvista.com` / `admin123`
- **Student**: `student@eduvista.com` / `student123`
- **12 sample colleges** (IITs, NITs, IIMs, etc.)

### 4. Run the App

```bash
# Terminal 1 — Backend
cd server
npm run dev

# Terminal 2 — Frontend
cd client
npm run dev
```

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000/api

## 📁 Project Structure

```
Eduvista/
├── client/                 # React (Vite) + Tailwind CSS
│   ├── src/
│   │   ├── api/            # Axios instance
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # AuthContext (Context API)
│   │   ├── pages/          # 14 application pages
│   │   ├── App.jsx         # Router setup
│   │   ├── main.jsx        # Entry point
│   │   └── index.css       # Design system
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── server/                 # Express + MongoDB
│   ├── config/             # Database connection
│   ├── controllers/        # Business logic
│   ├── middleware/          # Auth middleware
│   ├── models/             # Mongoose schemas
│   ├── routes/             # API routes
│   ├── seed/               # Database seeder
│   └── server.js           # Entry point
│
└── README.md
```

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🏛️ Browse Colleges | Search, filter, sort, paginate |
| 📊 Compare | Side-by-side college comparison |
| 💬 AI Chat | Simulated counselor chatbot |
| 📝 Apply | One-click college applications |
| 👤 Student Dashboard | Track applications |
| 🛡️ Admin Panel | Full CRUD, approve/reject apps |
| 🔐 JWT Auth | Secure login with role-based access |
| 📱 Responsive | Mobile-first design |

## 🔌 API Endpoints

| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/auth/signup` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Auth |
| GET | `/api/colleges` | Public |
| GET | `/api/colleges/:id` | Public |
| POST | `/api/colleges` | Admin |
| PUT | `/api/colleges/:id` | Admin |
| DELETE | `/api/colleges/:id` | Admin |
| POST | `/api/applications` | Auth |
| GET | `/api/applications/my` | Auth |
| GET | `/api/applications` | Admin |
| PATCH | `/api/applications/:id/status` | Admin |
| GET | `/api/users` | Admin |
| GET | `/api/users/stats` | Admin |
| DELETE | `/api/users/:id` | Admin |
