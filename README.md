# NestJS Intern API (`my-app`)

Dự án Backend RESTful API xây dựng xuyên suốt lộ trình thực tập **5 tuần với NestJS**: từ CRUD cơ bản, kết nối **PostgreSQL** bằng **Prisma ORM** (quan hệ 1-1 & 1-n), xác thực **Passport JWT**, phân quyền theo vai trò (**RBAC — Role-Based Access Control**), cho tới tài liệu API tự động với **Swagger (OpenAPI)** và quản lý cấu hình môi trường **`.env` + `@nestjs/config`**.

---

## 1. Công Nghệ Sử Dụng

| Thành phần | Công nghệ / Thư viện |
| :--- | :--- |
| **Framework** | NestJS v11, Express v5, TypeScript 5 |
| **Database & ORM** | PostgreSQL 16 (Docker), Prisma v6 (`@prisma/client`) |
| **Authentication & Security** | `bcrypt`, `@nestjs/jwt`, `@nestjs/passport`, `passport-jwt` |
| **Authorization (RBAC)** | Custom Decorator `@Roles()`, `RolesGuard` (`Reflector`) |
| **Configuration** | `@nestjs/config`, `dotenv`, `validateEnv` & `EnvCheckMiddleware` |
| **API Documentation** | `@nestjs/swagger` v11, `swagger-ui-express` (Swagger UI tại `/api`) |

---

## 2. Cấu Trúc Thư Mục Dự Án

```text
my-app/
├── docker-compose.yml              # Khởi chạy PostgreSQL 16 cục bộ
├── .env.example                    # Mẫu biến môi trường (commit lên Git)
├── .env                            # Biến môi trường thật (được ignore bởi Git)
├── prisma/
│   ├── schema.prisma               # Định nghĩa enum Role, User, Profile (1-1), Post (1-n)
│   └── migrations/                 # Lịch sử Prisma migrations
└── src/
    ├── main.ts                     # Điểm khởi chạy ứng dụng, đọc PORT & gắn Swagger
    ├── app.module.ts               # Module gốc, đăng ký ConfigModule & Middleware
    ├── app.controller.ts           # Public health-check routes (/, /hello)
    ├── config/
    │   ├── env.validation.ts       # Kiểm tra biến môi trường bắt buộc khi khởi động
    │   └── swagger.config.ts       # Cấu hình DocumentBuilder & Swagger UI (Bearer JWT)
    ├── common/
    │   ├── decorators/             # @CurrentUser(), @Roles()
    │   ├── middleware/             # EnvCheckMiddleware, LoggerMiddleware
    │   └── types/                  # JwtPayload, AuthRequest
    ├── prisma/                     # @Global() PrismaModule & PrismaService
    ├── auth/                       # Register, Login, /auth/me, JwtStrategy, JwtAuthGuard, RolesGuard
    ├── users/                      # CRUD Users (ẩn password bằng userPublicSelect)
    ├── profiles/                   # CRUD Profiles (quan hệ 1-1 với User)
    └── posts/                      # CRUD Posts (quan hệ 1-n với User + phân quyền RBAC)
```

---

## 3. Cấu Hình Biến Môi Trường (`.env`)

Sao chép file mẫu `.env.example` thành `.env` trước khi chạy:

```powershell
Copy-Item .env.example .env
```

| Biến | Bắt buộc | Mặc định | Mô tả |
| :--- | :---: | :---: | :--- |
| `NODE_ENV` | Không | `development` | Môi trường chạy (`development` bật Swagger; `production` tự tắt Swagger) |
| `PORT` | Không | `3000` | Cổng lắng nghe của server (số nguyên `1..65535`) |
| `DATABASE_URL` | **Có** | — | Chuỗi kết nối PostgreSQL cho Prisma |
| `JWT_SECRET` | **Có** | — | Khóa bí mật dùng để ký và xác thực JWT |
| `JWT_EXPIRES_IN` | Không | `1h` | Thời hạn sống của `access_token` |

**Cơ chế kiểm tra an toàn khi khởi động:**
- `ConfigModule.forRoot({ isGlobal: true, validate: validateEnv })` ([src/config/env.validation.ts](src/config/env.validation.ts)) kiểm tra ngay khi ứng dụng khởi động (*Fail-Fast*). Nếu thiếu `DATABASE_URL` hoặc `JWT_SECRET`, hoặc `PORT` không hợp lệ, ứng dụng sẽ dừng ngay và in thông báo lỗi cụ thể.
- `EnvCheckMiddleware` ([src/common/middleware/env-check.middleware.ts](src/common/middleware/env-check.middleware.ts)) xác nhận cấu hình khi khởi tạo middleware và bảo vệ các HTTP request trước khi đi vào Controller.

---

## 4. Hướng Dẫn Cài Đặt & Chạy Dự Án

### Yêu cầu môi trường
- **Node.js** `>= 20` và **npm**
- **Docker Desktop** (đang chạy)

### Các bước khởi chạy

```powershell
# 1. Cài đặt thư viện
npm install

# 2. Tạo file .env từ file mẫu và điền thông tin khớp với docker-compose.yml
Copy-Item .env.example .env
# Ví dụ DATABASE_URL khớp với docker-compose.yml:
# DATABASE_URL="postgresql://postgres:postgres_password@localhost:5432/nestjs_week2?schema=public"

# 3. Khởi động PostgreSQL bằng Docker
docker compose up -d

# 4. Chạy Prisma Migration để tạo bảng & sinh Prisma Client
npx prisma migrate dev

# 5. Chạy ứng dụng ở chế độ development
npm run start:dev
```

Sau khi chạy thành công:
- **API Server:** `http://localhost:3000`
- **Swagger UI:** `http://localhost:3000/api`
- **Prisma Studio** (xem/sửa dữ liệu DB trực quan, nâng quyền `user` → `admin`):
  ```powershell
  npx prisma studio
  ```

---

## 5. Tài Liệu API Với Swagger (`/api`)

Truy cập **`http://localhost:3000/api`** trên trình duyệt để xem toàn bộ API (đã chia nhóm theo `App`, `Auth`, `Users`, `Profiles`, `Posts`) kèm schema DTO và dữ liệu ví dụ.

### Cách test các API yêu cầu đăng nhập ngay trên Swagger UI:
1. Mở mục **Auth** → gọi `POST /auth/register` để tạo tài khoản (nếu chưa có).
2. Gọi `POST /auth/login` → copy chuỗi `access_token` trong response.
3. Nhấn nút **Authorize** (góc trên bên phải trang Swagger) → dán `access_token` vào ô **Value** (không cần gõ chữ `Bearer`) → nhấn **Authorize** → **Close**.
4. Bấm **Try it out** trên bất kỳ endpoint nào có biểu tượng ổ khóa (`/auth/me`, `/users`, `/profiles`, `/posts`).

---

## 6. Danh Sách Endpoint & Phân Quyền (RBAC)

### Public (Không cần Token)
| Method | Endpoint | Mô tả |
| :--- | :--- | :--- |
| `GET` | `/`, `/hello` | Kiểm tra server đang hoạt động |
| `POST` | `/auth/register` | Đăng ký tài khoản mới (mặc định `role: "user"`, hash mật khẩu bằng `bcrypt`) |
| `POST` | `/auth/login` | Đăng nhập, trả về `{ access_token }` |

### Yêu cầu đăng nhập (`@UseGuards(JwtAuthGuard)`)
| Nhóm | Method & Endpoint | Mô tả |
| :--- | :--- | :--- |
| **Auth** | `GET /auth/me` | Thông tin tài khoản đang đăng nhập (kèm `role`, `profile`, `posts`) |
| **Users** | `GET /users`, `GET /users/:id`, `POST /users`, `PUT /users/:id`, `DELETE /users/:id` | Quản lý user (`PUT`/`DELETE` chỉ chính chủ; tự động ẩn `password`) |
| **Profiles (1-1)** | `POST /profiles`, `GET /profiles/me`, `GET /profiles/user/:userId`, `PUT /profiles/me`, `DELETE /profiles/me` | Quản lý profile 1-1 theo `userId` lấy từ JWT (`409` nếu tạo trùng) |

### Yêu cầu đăng nhập + Phân quyền RBAC (`@UseGuards(JwtAuthGuard, RolesGuard)`)
| Method | Endpoint | Vai trò được phép | Ghi chú |
| :--- | :--- | :--- | :--- |
| `GET` | `/posts` (hỗ trợ `?userId=`) | `user`, `admin` | Đọc danh sách bài viết kèm tác giả |
| `GET` | `/posts/:id` | `user`, `admin` | Xem chi tiết bài viết |
| `POST` | `/posts` | `user`, `admin` | Tạo bài viết (tác giả lấy từ JWT) |
| `PUT` | `/posts/:id` | **Chỉ `admin`** | `user` gọi sẽ nhận **`403 Forbidden`** |
| `DELETE` | `/posts/:id` | **Chỉ `admin`** | `user` gọi sẽ nhận **`403 Forbidden`** |

---

## 7. Các Lệnh Hữu Ích Khác

```powershell
# Biên dịch TypeScript sang thư mục dist/
npm run build

# Kiểm tra & tự sửa định dạng code bằng ESLint
npm run lint

# Chạy chế độ production (sau khi build)
npm run start:prod

# Dừng container PostgreSQL (giữ nguyên dữ liệu trong Docker volume)
docker compose down
```

---

## 8. Định Hướng Mở Rộng Tiếp Theo
- **Validation tự động:** Tích hợp `class-validator` + `class-transformer` + `ValidationPipe` toàn cục.
- **Logging & Error Handling:** Chuẩn hóa cấu trúc log (Pino/Winston) và `AllExceptionsFilter` thống nhất định dạng JSON lỗi.
- **Unit Testing & E2E Testing:** Viết test cho `AuthService`, `PostsService`, `RolesGuard` bằng Jest và Supertest.
