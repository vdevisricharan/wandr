import express from 'express';
import { getTrips, getTripById, createTrip, updateTrip, deleteTrip, regenerateDay } from '../controllers/tripController';
import { protect } from '../middleware/auth';

const router = express.Router();

router.route('/').get(protect, getTrips).post(protect, createTrip);
router.route('/:id').get(protect, getTripById).put(protect, updateTrip).delete(protect, deleteTrip);
router.route('/:id/regenerate-day').post(protect, regenerateDay);

export default router;
