import express from 'express';
import { getAnalytics,getPapersByStage } from '../controllers/analyticsController.js'

const router = express.Router();

router.get("/",getAnalytics);
router.get("/stage/:stage",getPapersByStage);

export default router