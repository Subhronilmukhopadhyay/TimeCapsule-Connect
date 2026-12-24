import express from 'express';
import {
  bookmarkedCapsules,
  capsulesHere,
  capsulesOfPerson,
  exploreCapsules,
  myCapsules,
  myOverview,
  searchCapsules,
  searchPeople,
  sharedCapsules,
  sharedOverview,
  upcomingCapsules,
} from '../controllers/listController.js';
import { bookmarkCapsule, likeCapsule, openAtPlace, readCapsule } from '../controllers/readingController.js';
import authenticate from '../middleware/authMiddleware.js'; //to authenticate the before post

const router = express.Router();
router.use(authenticate);

// Lists. These have to come before '/:id'.
router.get('/', exploreCapsules);
router.get('/user', myCapsules);
router.get('/user/overview', myOverview);
router.get('/shared', sharedCapsules);
router.get('/shared/overview', sharedOverview);
router.get('/bookmarks', bookmarkedCapsules);
router.get('/upcoming', upcomingCapsules);
router.post('/here', capsulesHere);
router.get('/search', searchCapsules);
router.get('/people', searchPeople);
router.get('/people/:id', capsulesOfPerson);

// Read one capsule
router.get('/:id', readCapsule);
router.post('/:id/open', openAtPlace);
router.put('/:id/like', likeCapsule);
router.put('/:id/bookmark', bookmarkCapsule);

export default router;
