# 🏥 Doctor Appointment Booking System

A comprehensive REST API for managing doctor appointments built with **NestJS**, **TypeScript**, and **PostgreSQL**.

## 📋 Table of Contents

- [Features](#-features)
- [Technology Stack](#-technology-stack)
- [Project Structure](#-project-structure)
- [Installation & Setup](#-installation--setup)
- [API Documentation](#-api-documentation)
- [Authentication](#-authentication)
- [Database Schema](#-database-schema)
- [Business Logic](#-business-logic)
- [Usage Examples](#-usage-examples)
- [Development](#-development)

## ✨ Features

### 🔐 **Authentication System**
- User registration and login
- Basic token authentication
- Role-based access control (Admin/User)
- Protected API endpoints

### 👨‍⚕️ **Doctor Management**
- Get all doctors with filtering and pagination
- Search by specialization, name, and availability

### 📅 **Appointment Booking**
- Book appointments with validation
- Check available time slots
- Prevent double booking
- Working hours validation
- Past date prevention

### 🔍 **Advanced Features**
- Pagination and filtering
- Swagger/OpenAPI documentation
- Input validation with class-validator
- Comprehensive error handling
- CORS enabled

## 🛠 Technology Stack

- **Backend Framework**: NestJS (Node.js)
- **Language**: TypeScript
- **Database**: PostgreSQL with TypeORM
- **Authentication**: Custom JWT implementation
- **Validation**: class-validator, class-transformer
- **Documentation**: Swagger/OpenAPI

## 📁 Project Structure

```
src/
├── auth/                          # Authentication module
│   ├── entities/
│   │   └── user.entity.ts        # User database model
│   ├── dto/
│   │   ├── login.dto.ts          # Login validation
│   │   └── register.dto.ts       # Registration validation
│   ├── guards/
│   │   └── simple-auth.guard.ts  # Authentication guard
│   ├── auth.controller.ts        # Auth endpoints
│   ├── auth.service.ts           # Auth business logic
│   └── auth.module.ts            # Auth module configuration
├── doctors/                       # Doctor management
│   ├── entities/
│   │   └── doctor.entity.ts      # Doctor database model
│   ├── dto/
│   │   └── query-doctor.dto.ts   # Query validation
│   ├── doctors.controller.ts     # Doctor endpoints
│   ├── doctors.service.ts        # Doctor business logic
│   └── doctors.module.ts         # Doctor module
├── appointments/                  # Appointment management
│   ├── entities/
│   │   └── appointment.entity.ts # Appointment database model
│   ├── dto/
│   │   ├── create-appointment.dto.ts
│   │   ├── query-appointment.dto.ts
│   │   └── available-slots.dto.ts
│   ├── appointments.controller.ts # Appointment endpoints
│   ├── appointments.service.ts    # Appointment business logic
│   └── appointments.module.ts     # Appointment module
├── app.controller.ts              # Health check endpoint
├── app.module.ts                  # Root module
└── main.ts                        # Application entry point
```

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL database
- npm or yarn

### 1. Clone and Install Dependencies
```bash
git clone <repository-url>
cd doctor-appointment-bookingSystem
npm install
```

### 2. Environment Configuration
Copy the example environment file:
```bash
cp .env.example .env
```

Update `.env` with your database credentials:
```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_NAME=doctor_appointments

# Application Configuration
PORT=3000
NODE_ENV=development


### 3. Database Setup
Create a PostgreSQL database named `doctor_appointments` and the application will automatically create tables on startup.

### 4. Start the Application
```bash
# Development mode with hot reload
npm run start:dev

# Production mode
npm run start:prod
```

The API will be available at `http://localhost:3000`
Swagger documentation at `http://localhost:3000/api`

## 📚 API Documentation

### 🔐 Authentication Endpoints

#### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

#### Login User
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Get User Profile
```http
GET /auth/profile
Authorization: Bearer <token>
```

### 👨‍⚕️ Doctor Endpoints

#### Get All Doctors
```http
GET /doctors?page=1&limit=10&specialization=cardiology&search=john
Authorization: Bearer <token>
```

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `specialization`: Filter by specialization
- `search`: Search by doctor name
- `isAvailable`: Filter by availability

### 📅 Appointment Endpoints

#### Book Appointment
```http
POST /appointments
Authorization: Bearer <token>
Content-Type: application/json

{
  "doctorId": 1,
  "patientName": "Jane Doe",
  "patientEmail": "jane@example.com",
  "patientPhone": "+1234567890",
  "appointmentDate": "2024-01-15",
  "startTime": "09:00",
  "reason": "Regular checkup"
}
```

#### Get All Appointments
```http
GET /appointments?page=1&limit=10&doctorId=1&status=scheduled
Authorization: Bearer <token>
```

#### Get Available Slots
```http
GET /appointments/available-slots?doctorId=1&date=2024-01-15
Authorization: Bearer <token>
```

### 🏥 Health Check
```http
GET /
```

## 🔐 Authentication

### How Authentication Works

1. **Register/Login**: Get a JWT token
2. **Use Token**: Include in Authorization header
3. **Protected Routes**: All doctor and appointment endpoints require authentication

### Token Format
```
Authorization: Bearer <base64-encoded-token>
```

### Example Token Structure
```json
{
  "sub": 1,
  "email": "user@example.com",
  "role": "user",
  "timestamp": 1735719600000
}
```

## 🗄 Database Schema

### Users Table
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR UNIQUE NOT NULL,
  password VARCHAR NOT NULL,
  firstName VARCHAR NOT NULL,
  lastName VARCHAR NOT NULL,
  role ENUM('admin', 'user') DEFAULT 'user',
  isActive BOOLEAN DEFAULT true,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Doctors Table
```sql
CREATE TABLE doctors (
  id SERIAL PRIMARY KEY,
  firstName VARCHAR NOT NULL,
  lastName VARCHAR NOT NULL,
  specialization ENUM('cardiology', 'dermatology', 'neurology', 'orthopedics', 'pediatrics'),
  email VARCHAR UNIQUE NOT NULL,
  phone VARCHAR NOT NULL,
  isAvailable BOOLEAN DEFAULT true,
  workingHoursStart TIME DEFAULT '09:00',
  workingHoursEnd TIME DEFAULT '17:00',
  appointmentDuration INTEGER DEFAULT 30,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Appointments Table
```sql
CREATE TABLE appointments (
  id SERIAL PRIMARY KEY,
  doctorId INTEGER REFERENCES doctors(id),
  patientName VARCHAR NOT NULL,
  patientEmail VARCHAR NOT NULL,
  patientPhone VARCHAR NOT NULL,
  appointmentDate DATE NOT NULL,
  startTime TIME NOT NULL,
  endTime TIME NOT NULL,
  reason TEXT,
  status ENUM('scheduled', 'confirmed', 'completed', 'cancelled') DEFAULT 'scheduled',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 🧠 Business Logic

### Appointment Booking Rules

1. **No Double Booking**: Cannot book overlapping time slots
2. **Working Hours**: Appointments must be within doctor's working hours
3. **Past Dates**: Cannot book appointments in the past
4. **Doctor Availability**: Doctor must be marked as available
5. **Valid Doctor**: Doctor must exist in the system

### Time Slot Generation

- Automatically generates available time slots based on:
  - Doctor's working hours
  - Appointment duration
  - Existing bookings

### Validation Rules

- **Email**: Must be valid email format
- **Phone**: Must be valid phone number
- **Date**: Must be future date
- **Time**: Must be within working hours
- **Doctor ID**: Must be valid integer

## 💡 Usage Examples

### Complete Workflow Example

1. **Register a user:**
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "patient@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Patient"
  }'
```

2. **Login to get token:**
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "patient@example.com",
    "password": "password123"
  }'
```

3. **Get available doctors:**
```bash
curl -X GET "http://localhost:3000/doctors?specialization=cardiology" \
  -H "Authorization: Bearer <your-token>"
```

4. **Check available slots:**
```bash
curl -X GET "http://localhost:3000/appointments/available-slots?doctorId=1&date=2024-01-15" \
  -H "Authorization: Bearer <your-token>"
```

5. **Book appointment:**
```bash
curl -X POST http://localhost:3000/appointments \
  -H "Authorization: Bearer <your-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "doctorId": 1,
    "patientName": "John Patient",
    "patientEmail": "patient@example.com",
    "patientPhone": "+1234567890",
    "appointmentDate": "2024-01-15",
    "startTime": "09:00",
    "reason": "Heart checkup"
  }'
```

## 🛠 Development

### Available Scripts

```bash
# Development with hot reload
npm run start:dev

# Production build
npm run build

# for run seed
npm run seed

# Production start
npm run start:prod

