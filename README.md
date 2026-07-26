# Student Leave Management System

A full-stack web application that lets students submit leave requests and faculty review, approve, or reject them — with role-based authentication and real-time status tracking.

## Overview

Students can sign up, log in, submit leave requests with details like attendance percentage and reason, and track the status of their requests. Faculty can log in, view all leave requests assigned to them, and approve or reject each one. The backend is built with a layered, object-oriented architecture that separates HTTP handling, business logic, and data persistence into distinct layers.

## Features

- **Role-based authentication** — separate Student and Faculty login/signup flows, with route protection on the frontend
- **Leave request submission** — students submit requests with branch, section, attendance, contact details, and reason
- **Faculty review dashboard** — faculty see only the requests addressed to them and can approve/reject with one click
- **Status tracking** — students can view the live status (Pending / Approved / Rejected) of every request they've submitted, and cancel pending ones
- **Secure passwords** — passwords are hashed with bcrypt before storage, never stored or returned in plain text
- **Enforced status rules** — a request can only transition out of "Pending" once; the system rejects attempts to re-approve or re-reject an already-decided request

## Tech Stack

**Frontend:** React.js, React Router
**Backend:** Node.js, Express.js
**Database:** MongoDB with Mongoose
**Auth/Security:** bcrypt for password hashing

## Architecture

The backend follows a layered design instead of putting all logic in route handlers:

```
backend/
├── domain/          # Business rules as plain JS classes
│   ├── Person.js         # abstract base class
│   ├── Student.js        # extends Person — leave request validation
│   ├── Teacher.js        # extends Person — review permissions
│   └── LeaveRequest.js   # owns status-transition rules
├── services/        # Orchestrates domain objects + persistence
│   ├── AuthService.js
│   └── LeaveService.js
├── models/           # Mongoose schemas (persistence only)
│   └── index.js
└── server.js         # Express routes — HTTP only, no business logic
```

**Why this structure:** routes stay thin (just request in, response out), domain classes own their own rules (e.g. `LeaveRequest.approve()` refuses to run if the request isn't `Pending`), and the persistence layer only knows about MongoDB — nothing else. This keeps business rules testable independent of the database or HTTP layer, and keeps a single source of truth for each rule instead of duplicating logic across routes.

## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB running locally on `mongodb://127.0.0.1:27017`

### Installation

Clone the repo:
```bash
git clone https://github.com/SnikithaD2/Leave-Request-System.git
cd Leave-Request-System
```

Install and run the backend:
```bash
cd backend
npm install
node server.js
```
Backend runs on `http://localhost:3030`.

Install and run the frontend (in a separate terminal):
```bash
cd frontend
npm install
npm start
```
Frontend runs on `http://localhost:3000`.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Register a new student or faculty account |
| POST | `/api/auth/login` | Log in and receive user details |
| POST | `/api/leaves` | Submit a new leave request |
| GET | `/api/leaves/:userId` | Get all leave requests submitted by a student |
| DELETE | `/api/leaves/:id` | Cancel a pending leave request |
| GET | `/api/faculty/leaves/:facultyId` | Get all leave requests assigned to a faculty member |
| PUT | `/api/faculty/leaves/:id` | Approve or reject a leave request |

## Future Improvements

- Email/SMS notifications on status change
- Pagination for large leave request lists
- Admin role for managing faculty-student mappings
- Unit tests for the domain layer (`Person`, `Student`, `Teacher`, `LeaveRequest`)

## Author

Snikitha D
