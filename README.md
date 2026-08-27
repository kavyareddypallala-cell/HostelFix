# 🔧 HOSTELFIX
### *"Report it. Track it. Fix it."*
**Smart Cloud-Based Hostel Complaint & Maintenance System**

---

## 📌 1. Project Overview & Problem Statement
In traditional college hostel environments, complaint management relies on physical registers, verbal communication with hostel wardens, or unorganized messaging channels. This leads to severe operational bottlenecks:
- Delayed resolution of critical issues (e.g., electrical hazards, water leakages, broken locks).
- Complete lack of transparency for students regarding repair progress.
- Difficulty for wardens in prioritizing emergency requests and tracking staff efficiency.
- Zero analytical insights into recurring hostel infrastructure failures.

**HOSTELFIX** solves these issues by delivering a modern, production-grade cloud platform connecting **Students**, **Wardens/Admins**, and **Maintenance Technicians** into a unified real-time maintenance lifecycle.

---

## 🏗️ 2. Cloud Architecture

```
                                HOSTELFIX
             "Smart Cloud-Based Hostel Maintenance System"
                                    
  +-------------------------------------------------------------------+
  |                        STUDENT / ADMIN / STAFF                    |
  |                           Web Browsers                            |
  +-------------------------------------------------------------------+
                                    |
                                    v
  +-------------------------------------------------------------------+
  |                     FIREBASE HOSTING CDN                          |
  |             (Static Frontend: HTML5, CSS3, Vanilla JS)            |
  +-------------------------------------------------------------------+
             |                                              |
             | Firebase Web SDK 10                          | REST API Calls
             v                                              v
  +---------------------------+              +------------------------------+
  |    FIREBASE CLOUD         |              |   DOCKERIZED BACKEND         |
  |                           |              |   (Node.js / Express Container)|
  |  - Firebase Auth          |              |  - Security & Logging        |
  |  - Firestore Realtime DB  |              |  - Health Endpoint           |
  |  - Cloud Storage (Images) |              |  - Docker & Docker Compose   |
  +---------------------------+              +------------------------------+
```

---

## 💻 3. Technology Stack

| Layer | Technology Used |
|---|---|
| **Frontend** | HTML5, CSS3 (SaaS Theme System), Vanilla JavaScript (Modular Modules) |
| **Authentication** | Firebase Authentication (Email/Password & Role Guard) |
| **Database** | Firebase Firestore (Realtime NoSQL Data Sync) |
| **Cloud Storage** | Firebase Cloud Storage (Image Evidence Uploads) |
| **Backend API** | Node.js, Express.js, Helmet security, CORS |
| **Containerization** | Docker, Dockerfile, docker-compose.yml |
| **Hosting** | Firebase Hosting CDN for static frontend |
| **CI/CD & Git** | GitHub Actions (`deploy.yml`) |

---

## 🔑 4. Demo Credentials (For Judging & Testing)

The application includes a **One-Click Quick Login Switcher** on the login page (`login.html`) for presentation convenience:

| Role | Demo Email | Password | Access Rights |
|---|---|---|---|
| 👨‍🎓 **Student** | `student.demo@example.com` | `demo123` | File complaints, upload photo, track status stepper, notifications |
| 👨‍💼 **Admin / Warden** | `admin.demo@example.com` | `demo123` | Search, filter, assign maintenance staff, update status, view analytics |
| 🛠️ **Maintenance Staff** | `maintenance.demo@example.com` | `demo123` | View assigned jobs, start work orders, submit resolution notes |

---

## 🚀 5. Quick Start & Local Development

### Option A: Standard Local Setup
1. **Frontend**:
   Open `frontend/index.html` directly in your browser or serve via live-server.
2. **Backend**:
   ```bash
   cd backend
   npm install
   npm start
   ```
   Backend health check endpoint: `http://localhost:5000/api/health`

### Option B: Docker Setup
Run the containerized Express backend service using Docker Compose:
```bash
# Build and launch container
docker compose up --build

# Verify running container health
curl http://localhost:5000/api/health
```

---

## 🌐 6. Firebase Hosting Deployment Steps

To deploy the static frontend application to Firebase Hosting:

1. Install Firebase CLI globally (if not already installed):
   ```bash
   npm install -g firebase-tools
   ```
2. Log into Firebase:
   ```bash
   firebase login
   ```
3. Deploy to live hosting CDN:
   ```bash
   firebase deploy --only hosting
   ```
Expected live hosting format: `https://<your-firebase-project-id>.web.app`

---

## 🛡️ 7. Role-Based Access Control & Security
- Public registration strictly issues **Student** accounts only.
- Wardens and Maintenance credentials cannot be created freely via public registration.
- Firestore Security Rules (`firebase/firestore.rules`) restrict access so students can only modify their own complaints, while staff and wardens operate with elevated permissions.
- Storage Rules (`firebase/storage.rules`) limit uploads to image files under 5MB.

---

## 🏆 8. Key Smart Features
- ✨ **Smart Keyword Auto-Categorization**: Auto-suggests category (e.g. Electrical, Plumbing) and priority (Emergency/High) based on title & description input.
- ⚡ **Realtime Status Stepper**: Visual tracking stepper (`Reported` -> `Assigned` -> `In Progress` -> `Resolved`) synced in real time across dashboards.
- 🔔 **Notification Center**: Header bell with unread count badge & dropdown notifications.
- 📊 **Dynamic Analytics**: Visual breakdown of complaints by category and hostel block calculated live from recorded records.
