# Smart Vehicle Parking System

A full-stack, real-time parking management system built with Node.js, Express, PostgreSQL, Prisma, and React.

## Features

- **Driver Portal:** Manage vehicles, book slots, and view history.
- **Live Parking Map:** Real-time slot occupancy grid using WebSockets.
- **Admin Dashboard:** Revenue and occupancy statistics.
- **Sensor Simulator:** Manual toggle for IoT sensor simulation.
- **Business Logic:** Automatic fee calculation, overlap validation, and sensor-driven alerts.

## Tech Stack

- **Backend:** Node.js, Express, Prisma ORM, Socket.io, JWT.
- **Frontend:** React, Tailwind CSS v4, Framer Motion, Lucide Icons.
- **Database:** PostgreSQL.

## Setup Instructions

### 1. Prerequisites
- Node.js (v18+)
- PostgreSQL instance running

### 2. Backend Setup
```bash
cd server
npm install
```

Create a `.env` file in the `server` directory:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/parking_db?schema=public"
JWT_SECRET="your_secret_key"
PORT=5000
```

Initialize the database:
```bash
npx prisma generate
npx prisma db push
npm run seed
```

### 3. Frontend Setup
```bash
cd client
npm install
npm run dev
```

### 4. Running the System
1. Start the backend: `npm run dev` in the `server` folder.
2. Start the frontend: `npm run dev` in the `client` folder.
3. Login with `driver1@example.com` and password `password123`.

## ER Diagram Mapping
- **DRIVER** ↔ `Driver` model
- **VEHICLE** ↔ `Vehicle` model
- **PARKING_LOT** ↔ `ParkingLot` model
- **PARKING_SLOT** ↔ `ParkingSlot` model
- **ENTRY_EXIT_LOG** ↔ `EntryExitLog` model
- **RESERVATION** ↔ `Reservation` model
- **PAYMENT** ↔ `Payment` model
- **SENSOR** ↔ `Sensor` model
