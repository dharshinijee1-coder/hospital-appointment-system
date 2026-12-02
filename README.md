# SMARTCARE – Hospital Appointment & Management System

A full-stack healthcare SaaS demonstration platform built with **React + Vite + Tailwind CSS**, **Node.js + Express**, and **SQLite (`node:sqlite`)**.

> **Academic Demonstration Notice:** This application is an academic demonstration platform. Payments use a clearly labelled simulated payment flow, and no real clinical or financial transactions occur.

---

## Tech Stack

- **Frontend:** React.js, Vite, Tailwind CSS v4, Framer Motion, Lucide React, Recharts, QRCode.react, Axios
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, `express-rate-limit`, `multer`
- **Database:** SQLite via Node.js built-in `node:sqlite` (`DatabaseSync`) with WAL mode & foreign keys

---

## Quick Start

### 1. Backend Setup
```bash
cd backend
npm install
npm run seed
npm run dev
```
The backend runs on `http://localhost:5000`.

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The frontend runs on `http://localhost:5173`.

---

## Demo Login Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@smartcare.demo` | `Admin@123` |
| **Doctor** | `doctor@smartcare.demo` | `Doctor@123` |
| **Patient** | `patient@smartcare.demo` | `Patient@123` |

---

## Running Automated Tests

```bash
cd backend
npm test
```
