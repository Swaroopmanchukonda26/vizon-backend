# VIZON – Scalable REST API with JWT Auth & RBAC

> Backend Developer Intern Assignment — Built with Node.js, Express, MySQL, and React

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MySQL (via mysql2) |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Validation | express-validator |
| Security | helmet, express-rate-limit |
| Docs | Swagger UI (swagger-jsdoc) |
| Frontend | Vanilla React (CDN) |

---

## ⚡ Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/vizon-backend.git
cd vizon-backend
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=vizon_db
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d
```

### 3. Create MySQL Database

```sql
CREATE DATABASE vizon_db;
```

> Tables are auto-created on first run.

### 4. Run the Server

```bash
npm start        # Production
npm run dev      # Development (with nodemon)
```

Server starts at: `http://localhost:5000`

---

## 📚 API Documentation

**Swagger UI:** `http://localhost:5000/api-docs`

### Base URL
```
http://localhost:5000/api/v1
```

---

## 🔐 API Endpoints

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | ❌ | Register new user |
| POST | `/auth/login` | ❌ | Login & get JWT token |
| GET | `/auth/me` | ✅ | Get current user profile |

### Tasks (CRUD)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/tasks` | ✅ | Get tasks (user: own / admin: all) |
| GET | `/tasks/:id` | ✅ | Get single task |
| POST | `/tasks` | ✅ | Create new task |
| PUT | `/tasks/:id` | ✅ | Update task |
| DELETE | `/tasks/:id` | ✅ | Delete task |

Query params for GET /tasks: `?status=pending&priority=high&page=1&limit=10`

### Admin (Admin role only)
| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| GET | `/admin/users` | ✅ | Admin | List all users |
| DELETE | `/admin/users/:id` | ✅ | Admin | Delete a user |
| GET | `/admin/stats` | ✅ | Admin | Platform statistics |

---

## 📊 Database Schema

```sql
-- Users Table
CREATE TABLE users (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(150) UNIQUE NOT NULL,
  password    VARCHAR(255) NOT NULL,        -- bcrypt hashed
  role        ENUM('user', 'admin') DEFAULT 'user',
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tasks Table
CREATE TABLE tasks (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(200) NOT NULL,
  description TEXT,
  status      ENUM('pending', 'in_progress', 'completed') DEFAULT 'pending',
  priority    ENUM('low', 'medium', 'high') DEFAULT 'medium',
  user_id     INT NOT NULL,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

---

## 🔑 Authentication Flow

```
1. POST /auth/register  →  Returns JWT token
2. POST /auth/login     →  Returns JWT token
3. Add to header: Authorization: Bearer <token>
4. All protected routes validate token via middleware
```

---

## 🛡️ Security Features

- **Password Hashing** – bcryptjs with 12 salt rounds
- **JWT Authentication** – Stateless, signed tokens with expiry
- **Role-Based Access Control** – `user` vs `admin` roles
- **Input Validation** – express-validator on all inputs
- **Rate Limiting** – 100 requests per 15 minutes per IP
- **HTTP Security Headers** – helmet.js
- **Input Sanitization** – trimming, normalizing emails
- **Least Privilege** – Users can only modify their own data

---

## 🌐 Frontend

Open `frontend/index.html` in a browser (no build step needed).

Features:
- Register & login with JWT token storage
- Protected dashboard (auto-redirect if no token)
- Full CRUD on tasks with filters
- Admin panel (user management + stats)
- Error/success messages from API responses
- Role-aware UI (admin sees extra features)

---

## 📈 Scalability Note

See [SCALABILITY.md](./SCALABILITY.md) for full details.

**Summary:** The project is structured for horizontal scaling via stateless JWT auth, connection pooling, API versioning (`/api/v1`), and a modular MVC architecture that easily extends to microservices.

---

## 📁 Project Structure

```
vizon-backend/
├── src/
│   ├── config/
│   │   ├── database.js      # MySQL pool + table init
│   │   └── swagger.js       # Swagger config
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── taskController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   ├── auth.js          # JWT verify + role check
│   │   └── validate.js      # Input validation rules
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── taskRoutes.js
│   │   └── adminRoutes.js
│   └── server.js            # Entry point
├── frontend/
│   └── index.html           # Single-file React UI
├── .env.example
├── package.json
├── README.md
└── SCALABILITY.md
```

---

## 👤 Author

Built for VIZON Backend Developer Internship Assignment
