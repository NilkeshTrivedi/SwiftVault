# 🏦 SwiftVault — Full Stack Banking Application

<div align="center">

![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.0.3-brightgreen)
![React](https://img.shields.io/badge/React-18.3-blue)
![Java](https://img.shields.io/badge/Java-22-orange)
![MySQL](https://img.shields.io/badge/MySQL-8.0-blue)
![Vite](https://img.shields.io/badge/Vite-5.3-purple)
![JWT](https://img.shields.io/badge/JWT-Auth-yellow)

**A production-grade full-stack banking application with a Spring Boot REST API backend and React frontend.**

</div>

---

## 📋 Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Features](#features)
- [Security](#security)
- [API Endpoints](#api-endpoints)
- [Database Schema](#database-schema)
- [Screenshots](#screenshots)
- [Getting Started](#getting-started)
- [Fraud Prevention](#fraud-prevention)
- [Roadmap](#roadmap)

---

## Overview

SwiftVault is a full-featured banking platform that handles user registration, JWT authentication, account management, and financial transactions. Built across 3 phases:

| Phase | Description | Status |
|---|---|---|
| Phase 1 | Java Console App (file-based persistence) | ✅ Complete |
| Phase 2 | Spring Boot REST API + MySQL | ✅ Complete |
| Phase 3 | React Frontend (Vite + React Router) | ✅ Complete |
| Phase 4 | Docker + CI/CD + Deployment | 🔜 Planned |

---

## Tech Stack

### Backend
| Technology | Version | Purpose |
|---|---|---|
| Java | 22 | Core language |
| Spring Boot | 4.0.3 | Application framework |
| Spring Security | 7 | Authentication & authorization |
| MySQL | 8.0 | Persistent storage |
| Hibernate / JPA | 7 | ORM |
| JJWT | 0.12.6 | JWT token generation |
| BCrypt | Strength 12 | Password hashing |
| Maven | 3.9+ | Build tool |

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| React | 18.3 | UI framework |
| Vite | 5.3 | Build tool & dev server |
| React Router | 6 | Client-side routing |
| Axios | 1.7 | HTTP client |
| Lucide React | 0.414 | Icons |
| CSS Variables | — | Design system / theming |

---

## Project Structure

```
swiftvault/
├── README.md
├── .gitignore
│
├── swiftvault-backend/                  ← Spring Boot API
│   ├── pom.xml
│   └── src/main/java/com/swiftvault/backend/
│       ├── controller/
│       │   ├── AuthController.java      # /api/auth/**
│       │   ├── UserController.java      # /api/users/**
│       │   ├── AccountController.java   # /api/accounts/**
│       │   └── AdminController.java     # /api/admin/**
│       ├── service/
│       │   ├── UserService.java
│       │   ├── AccountService.java
│       │   └── impl/
│       │       ├── UserServiceImpl.java
│       │       └── AccountServiceImpl.java
│       ├── entity/
│       │   ├── User.java
│       │   ├── Account.java
│       │   └── Transaction.java
│       ├── repository/
│       │   ├── UserRepository.java
│       │   ├── AccountRepository.java
│       │   └── TransactionRepository.java
│       ├── dto/
│       │   ├── request/               # Incoming API payloads
│       │   └── response/              # Outgoing API responses
│       ├── security/
│       │   ├── JwtUtil.java
│       │   ├── JwtAuthFilter.java
│       │   ├── SecurityConfig.java
│       │   └── CorsConfig.java
│       ├── exception/
│       │   ├── SwiftVaultException.java
│       │   └── GlobalExceptionHandler.java
│       └── util/
│           └── IdGenerator.java
│
└── swiftvault-frontend/                 ← React App
    ├── index.html
    ├── vite.config.js
    ├── package.json
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── api/
        │   └── api.js                  # All API calls
        ├── context/
        │   └── AuthContext.jsx         # Global auth state
        ├── components/
        │   └── Layout.jsx              # Sidebar + topbar
        └── pages/
            ├── Login.jsx
            ├── Register.jsx
            ├── Dashboard.jsx           # Accounts, balances, quick actions
            ├── Transfer.jsx            # Fund transfers
            ├── Transactions.jsx        # Full history with filters
            ├── Profile.jsx             # Password + PIN management
            └── AdminPanel.jsx          # Admin dashboard + operations
```

---

## Features

### 👤 Authentication
- Register with full name, email, phone, password
- Login with JWT token (24hr expiry)
- Auto-redirect based on role (CUSTOMER → Dashboard, ADMIN → Admin Panel)
- Token stored in localStorage, attached to every request automatically
- Auto-logout on token expiry (401 response)

### 🏦 Customer Dashboard
- Total portfolio balance hero card
- All accounts displayed as cards (SAVINGS / CHECKING)
- One-click account selection to switch context
- Quick actions: Deposit, Withdraw, Transfer
- Recent transactions with correct credit/debit display
- Open new account via modal

### 💸 Transactions
- Deposit money with description
- Withdraw money (requires 4-digit PIN)
- Transfer to account number or email address
- Full transaction history with filters (ALL / DEPOSIT / WITHDRAW / TRANSFER)
- Mini statement (last 5 transactions)
- Correct +/− display (received transfers show green, sent show red)

### 👤 Profile
- View account details
- Change password (requires current password)
- Set / update 4-digit transaction PIN
- PIN required for all withdrawals and transfers

### 👨‍💼 Admin Panel
- Dashboard: total users, accounts, transactions, bank balance
- User management: view all, search, suspend, activate
- Account management: freeze, unfreeze, close
- Operations: apply monthly interest (4% p.a. to SAVINGS), apply low balance fees (₹100)

---

## Security

| Layer | Implementation |
|---|---|
| Password hashing | BCrypt strength 12 |
| Token | JWT HS384, 24hr expiry |
| Transaction security | Separate 4-digit PIN, BCrypt hashed |
| Ownership verification | Every account operation checks userId match |
| Login protection | 3 failed attempts → 30 min lockout |
| API authorization | Spring Security + @PreAuthorize |
| CORS | Restricted to localhost:5173 (configurable) |
| SQL injection | Spring Data JPA parameterized queries |
| Secrets | Environment variables, never hardcoded |

---

## API Endpoints

### Public
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, returns JWT |

### Customer (Bearer token required)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users/me` | Get profile |
| PUT | `/api/users/me/password` | Change password |
| POST | `/api/users/me/pin` | Set transaction PIN |
| GET | `/api/accounts` | Get all accounts |
| POST | `/api/accounts` | Open new account |
| POST | `/api/accounts/deposit` | Deposit money |
| POST | `/api/accounts/withdraw` | Withdraw money |
| POST | `/api/accounts/transfer` | Transfer money |
| GET | `/api/accounts/{number}/transactions` | Full history |
| GET | `/api/accounts/{number}/mini-statement` | Last 5 transactions |

### Admin (Bearer token + ADMIN role required)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/dashboard` | Bank statistics |
| GET | `/api/admin/users` | All users |
| GET | `/api/admin/users/search?q=` | Search users |
| PUT | `/api/admin/users/{id}/suspend` | Suspend user |
| PUT | `/api/admin/users/{id}/activate` | Activate user |
| GET | `/api/admin/accounts` | All accounts |
| PUT | `/api/admin/accounts/{number}/freeze` | Freeze account |
| PUT | `/api/admin/accounts/{number}/unfreeze` | Unfreeze account |
| PUT | `/api/admin/accounts/{number}/close` | Close account |
| POST | `/api/admin/operations/apply-interest` | Apply monthly interest |
| POST | `/api/admin/operations/apply-fees` | Apply low balance fees |

---

## Database Schema

```sql
users
  user_id         VARCHAR(20)   PK    -- USR-XXXXXXXX
  full_name       VARCHAR(100)
  email           VARCHAR(100)  UNIQUE
  phone           VARCHAR(15)
  password_hash   VARCHAR(255)        -- BCrypt $2a$12$...
  pin_hash        VARCHAR(255)        -- BCrypt $2a$12$...
  role            ENUM(CUSTOMER, ADMIN)
  status          ENUM(ACTIVE, SUSPENDED, LOCKED)
  failed_attempts INT
  locked_until    DATETIME
  last_login      DATETIME
  created_at      DATETIME

accounts
  account_number      VARCHAR(20)   PK    -- ACC-XXXXXXXX
  user_id             VARCHAR(20)   FK → users
  balance             DECIMAL(15,2)
  type                ENUM(SAVINGS, CHECKING)
  status              ENUM(ACTIVE, FROZEN, CLOSED)
  nickname            VARCHAR(50)
  today_withdrawn     DECIMAL(15,2)
  withdraw_date       DATE
  created_at          DATETIME
  last_interest_applied DATETIME

transactions
  transaction_id  VARCHAR(30)   PK    -- TXN-XXXXXXXXXXXX
  from_account    VARCHAR(20)         (indexed)
  to_account      VARCHAR(20)
  type            ENUM(DEPOSIT, WITHDRAW, TRANSFER)
  amount          DECIMAL(15,2)
  description     VARCHAR(255)
  timestamp       DATETIME            (indexed)
  -- All columns updatable=false (immutable audit trail)
```

---

## Getting Started

### Prerequisites
- Java 22+
- Maven 3.9+
- MySQL 8.0+
- Node.js 18+

### Backend Setup

**1. Clone the repository**
```bash
git clone https://github.com/yourusername/swiftvault.git
cd swiftvault/swiftvault-backend
```

**2. Create MySQL database**
```sql
CREATE DATABASE swiftvault;
```

**3. Set environment variables**
```bash
# Windows PowerShell
$env:DB_PASSWORD="your_mysql_password"
$env:JWT_SECRET="your-secret-key-minimum-32-characters"

# Mac/Linux
export DB_PASSWORD=your_mysql_password
export JWT_SECRET=your-secret-key-minimum-32-characters
```

**4. Run**
```bash
mvn spring-boot:run
```

Backend starts at `http://localhost:8080`. Tables are created automatically.

---

### Frontend Setup

```bash
cd swiftvault/swiftvault-frontend
npm install
npm run dev
```

Frontend starts at `http://localhost:5173`.

---

### Create Admin User

After starting the backend, register normally via the app then run:
```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'your@email.com';
```

---

## Fraud Prevention

| Threat | How it's prevented |
|---|---|
| Unauthorized account access | Ownership check on every operation |
| Brute force login | Lockout after 3 failed attempts (30 mins) |
| Password theft | BCrypt strength 12 — irreversible |
| Token replay | JWT expires in 24 hours |
| Overdraft | Balance check before every transaction |
| Daily cash drain | ₹50,000 daily withdrawal limit |
| Savings depletion | ₹1,000 minimum balance enforced |
| Transaction tampering | All records immutable (updatable=false) |
| SQL injection | JPA parameterized queries |
| CSRF | Stateless JWT — no session cookies |

---

## Standard API Response

Every endpoint returns:
```json
{
  "success": true,
  "message": "Operation description",
  "data": { },
  "timestamp": "2026-03-01T13:49:31"
}
```

---

## Roadmap

```
Phase 4 🔜  Production Hardening
             ├── Docker + docker-compose
             ├── CI/CD with GitHub Actions
             ├── Rate limiting
             ├── Two-factor authentication (OTP)
             └── Deploy to Railway / AWS
```

---

<div align="center">
Built by Nilkesh Trivedi · SwiftVault Banking System · 2026
</div>