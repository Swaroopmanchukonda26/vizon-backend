# Scalability Note – VIZON API

## Current Architecture

The API is built with scalability in mind from day one. Here's how each decision supports growth:

---

## 1. Stateless JWT Authentication
JWT tokens are self-contained and verified without hitting the database on every request (except for user validation). This means:
- **Any server instance** can handle any request
- No sticky sessions needed
- Ready for horizontal scaling behind a load balancer (Nginx, AWS ALB)

---

## 2. MySQL Connection Pooling
We use `mysql2`'s connection pool (10 connections by default):
```js
const pool = mysql.createPool({ connectionLimit: 10, ... });
```
This avoids the overhead of creating a new DB connection per request and supports high-concurrency traffic.

---

## 3. API Versioning (`/api/v1`)
All routes are prefixed with `/api/v1`. New breaking changes are released under `/api/v2` without affecting existing clients — a critical requirement for production APIs with multiple consumers.

---

## 4. Modular MVC Structure
```
controllers/ → routes/ → middleware/
```
Each domain (auth, tasks, admin) is isolated. Adding a new feature (e.g., `products`, `projects`) means creating:
- `controllers/productController.js`
- `routes/productRoutes.js`
No changes to existing code.

---

## 5. Horizontal Scaling Path

```
                        ┌─────────────┐
                        │  Load       │
              ┌────────▶│  Balancer   │◀────────┐
              │         │  (Nginx)    │         │
              │         └─────────────┘         │
              │                │                │
         ┌────▼────┐     ┌─────▼───┐     ┌─────▼───┐
         │ Node.js │     │ Node.js │     │ Node.js │
         │ App #1  │     │ App #2  │     │ App #3  │
         └────┬────┘     └─────┬───┘     └─────┬───┘
              │                │                │
              └────────────────▼────────────────┘
                               │
                    ┌──────────▼──────────┐
                    │   MySQL (Primary)   │
                    │   + Read Replicas   │
                    └─────────────────────┘
```

Since JWT is stateless, all Node.js instances share no session state — scale to N instances freely.

---

## 6. Caching Layer (Optional – Redis)

For high-traffic endpoints (e.g., task lists, stats), Redis can be added:

```js
// Example: Cache admin stats for 60 seconds
const cached = await redis.get('admin:stats');
if (cached) return res.json(JSON.parse(cached));
// ... fetch from DB, then:
await redis.setex('admin:stats', 60, JSON.stringify(stats));
```

This reduces DB load by 80–90% for read-heavy routes.

---

## 7. Microservices Migration Path

As the app grows, domains can be split into independent services:

| Service | Responsibility |
|---------|---------------|
| `auth-service` | Register, login, token validation |
| `task-service` | CRUD on tasks |
| `admin-service` | User management, stats |
| `notification-service` | Email/push alerts on task updates |

Services communicate via REST or a message broker (RabbitMQ / Kafka).

---

## 8. Docker Deployment (Optional)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY src/ ./src/
EXPOSE 5000
CMD ["node", "src/server.js"]
```

```yaml
# docker-compose.yml
services:
  api:
    build: .
    ports: ["5000:5000"]
    depends_on: [db]
    environment:
      - DB_HOST=db
  db:
    image: mysql:8
    environment:
      MYSQL_DATABASE: vizon_db
      MYSQL_ROOT_PASSWORD: password
```

---

## 9. Rate Limiting
Already implemented via `express-rate-limit` — protects against DDoS and brute-force attacks. In production, move this to the load balancer or API gateway layer (AWS API Gateway, Nginx) for centralized enforcement.

---

## Summary Table

| Concern | Solution |
|---------|---------|
| Auth Scalability | Stateless JWT |
| DB Connections | Connection Pooling |
| Breaking Changes | API Versioning |
| Code Growth | Modular MVC |
| High Traffic | Redis Caching |
| Multi-instance | Load Balancer + Stateless |
| Service Growth | Microservices |
| Deployment | Docker + Compose |
| DDoS Protection | Rate Limiting |
