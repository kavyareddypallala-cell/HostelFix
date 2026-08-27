import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import healthRoutes from './routes/health.routes.js';
import complaintRoutes from './routes/complaint.routes.js';
import { loggerMiddleware } from './middleware/logger.middleware.js';
import { errorHandler } from './middleware/error.middleware.js';
import { initializeFirebaseAdmin } from './services/firebase.service.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security & Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(loggerMiddleware);

// Initialize Firebase Admin
initializeFirebaseAdmin();

// API Routes
app.use('/api', healthRoutes);
app.use('/api', complaintRoutes);

// Root Endpoint
app.get('/', (req, res) => {
  res.json({
    app: "HOSTELFIX Backend API Service",
    status: "running",
    healthEndpoint: "/api/health"
  });
});

// Error Handling Middleware
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 HOSTELFIX Express Backend running on port ${PORT}`);
  console.log(`🏥 Health Check URL: http://localhost:${PORT}/api/health`);
});
