import { Router } from 'express';
import { getComplaintsSummary } from '../controllers/complaint.controller.js';

const router = Router();

router.get('/complaints/summary', getComplaintsSummary);

export default router;
