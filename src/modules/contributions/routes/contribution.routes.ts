import { Router } from 'express';
import { verifyFirebaseToken } from '@/shared/middlewares/verifyFirebaseToken.middleware';
import { requireVerifiedEmail } from '@/shared/middlewares/requireVerifiedEmail.middleware';
import { resolveCurrentUser } from '@/shared/middlewares/resolveCurrentUser.middleware';
import { getNoteStatsController, getUserContributionStatsController } from '../controllers/getContributionStats.controller';

const router = Router();

router
    .route('/me/note-stats')
    .get(verifyFirebaseToken, requireVerifiedEmail, resolveCurrentUser, getNoteStatsController);

router.route('/me/user-contribution-stats').get(verifyFirebaseToken, requireVerifiedEmail, resolveCurrentUser, getUserContributionStatsController)
export default router;