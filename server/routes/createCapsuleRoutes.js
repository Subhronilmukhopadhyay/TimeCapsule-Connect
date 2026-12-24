import express from 'express';
import {
  addActivity,
  createCapsule,
  getActivity,
  getCapsule,
  lockCapsule,
  setCapsuleCollab,
  updateCapsule,
} from '../controllers/capsuleController.js';
import authenticate from '../controllers/authController.js'; //to authenticate the before post

const router = express.Router();
router.use(authenticate);

// Turn live editing on or off
router.post('/capsules/:id/collab', setCapsuleCollab);

// Get a capsule to edit it
router.get('/:id', getCapsule);

// Create a new capsule
router.post('/', createCapsule);

// Update a capsule (partial update)
router.patch('/:id', updateCapsule);

// Lock a capsule (partial update)
router.patch('/:id/lock', lockCapsule);

// Who did what in a capsule
router.get('/:id/activity', getActivity);
router.post('/:id/activity', addActivity);

export default router;
