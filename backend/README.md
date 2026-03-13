# Iz Academy Backend (MERN + MVC + Security)

## 1) Folder Structure

```text
backend/
  config/
    db.js
    seedAdmin.js
  controllers/
    adminController.js
    authController.js
    courseController.js
    instructorController.js
    studentController.js
  middleware/
    authMiddleware.js
    csrfMiddleware.js
    errorMiddleware.js
    roleMiddleware.js
    uploadMiddleware.js
    validateRequest.js
  models/
    Course.js
    Enrollment.js
    Review.js
    User.js
  routes/
    adminRoutes.js
    authRoutes.js
    courseRoutes.js
    instructorRoutes.js
    studentRoutes.js
  uploads/
  utils/
    AppError.js
    catchAsync.js
    generateToken.js
  .env.example
  package.json
  server.js
```

## 2) Local Run

1. Go to backend folder:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` from example:
```bash
cp .env.example .env
```
On Windows PowerShell:
```powershell
Copy-Item .env.example .env
```

4. Update `.env` values (`MONGO_URI`, `JWT_SECRET`, admin credentials, etc.).

5. Start server:
```bash
npm run dev
```

## 3) Auth Flow Rules

- `student` can sign up via `/api/v1/auth/signup`.
- `admin` and `instructor` cannot sign up themselves.
- Only one `admin` account is seeded from `.env` (`ADMIN_*` variables).
- Admin creates instructors via `/api/v1/admin/instructors`.

## 4) Main API Endpoints

### Auth
- `GET /api/v1/csrf-token`
- `POST /api/v1/auth/signup` (student only)
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/logout`
- `GET /api/v1/auth/me`

### Public Courses
- `GET /api/v1/courses`
- `GET /api/v1/courses/:courseId`
- `GET /api/v1/courses/:courseId/reviews`

### Admin
- `POST /api/v1/admin/instructors`
- `GET /api/v1/admin/users`
- `PATCH /api/v1/admin/users/:userId/status`
- `DELETE /api/v1/admin/users/:userId`
- `GET /api/v1/admin/courses`
- `DELETE /api/v1/admin/courses/:courseId`
- `GET /api/v1/admin/stats`

### Instructor
- `GET /api/v1/instructor/courses/mine`
- `POST /api/v1/instructor/courses`
- `PUT /api/v1/instructor/courses/:courseId`
- `DELETE /api/v1/instructor/courses/:courseId`
- `POST /api/v1/instructor/courses/:courseId/lessons` (`multipart/form-data`, file field: `lessonFile`)

### Student
- `GET /api/v1/student/enrollments/me`
- `POST /api/v1/student/courses/:courseId/enroll`
- `PATCH /api/v1/student/courses/:courseId/progress`
- `POST /api/v1/student/courses/:courseId/reviews`

## 5) Frontend (React + Vite) Integration

1. In your frontend `.env`:
```env
VITE_API_URL=http://localhost:5000/api/v1
```

2. Before `POST/PUT/PATCH/DELETE`, request CSRF token:
```ts
const csrfRes = await fetch(`${import.meta.env.VITE_API_URL}/csrf-token`, {
  credentials: "include"
});
const { csrfToken } = await csrfRes.json();
```

3. Include headers in protected requests:
```ts
headers: {
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`,
  "CSRF-Token": csrfToken
}
```

4. Store user + JWT token after login and redirect by role:
- `student -> /student`
- `instructor -> /teacher`
- `admin -> /admin`

