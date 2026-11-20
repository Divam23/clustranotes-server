import User from '@/modules/users/models/users.model';
import { ApiError } from '@/shared/utils/ApiError';
import mongoose from 'mongoose';
import {
    ContributionStatsAgg,
    UserContributionStats,
} from '../types/contribution.types';
import Note from '@/modules/notes/notes.model';

export const getUserContributionStats = async (
    userId: mongoose.Types.ObjectId
): Promise<UserContributionStats> => {
    const user = await User.findById(userId).select('stats.totalViews stats.totalDownloads stats.notesUploadedCount');
    if (!user) {
        throw new ApiError(401, 'Unauthorized Access');
    }

    const activeNote = {
        $and: [
            { $ne: ['$moderation.isDeleted', true] },
            { $ne: ['$notePublishStatus', 'removed'] },
        ],
    };

    const eligibleForVerification = {
        $and: [activeNote, { $in: ['$notePublishStatus', ['published', 'archived']] }],
    };

    const [noteStats] = await Note.aggregate<ContributionStatsAgg>([
        {
            $match: {
                uploader: userId,
            },
        },
        {
            $group: {
                _id: null,
                totalVerifiedNotesCount: {
                    $sum: {
                        $cond: [
                            {
                                $and: [
                                    eligibleForVerification,
                                    { $eq: ['noteVerificationStatus', 'verified'] },
                                ],
                            },
                            1,
                            0,
                        ],
                    },
                },
                pendingReviewNotesCount:{
                    $sum:{
                        $cond:[
                            {
                                $and:[
                                    eligibleForVerification,
                                    { $eq: ['noteVerificationStatus', 'pending_review'] },
                                ]
                            },
                            1,
                            0
                        ]
                    }
                },
                totalLikesCount:{
                    $sum:{
                        $cond:[
                            {
                                $and:[
                                    activeNote,
                                    {$ifNull: ['$likesCount', 0]},
                                    0
                                ]
                            }
                        ]
                    }
                }
            },
        },
        {
            $project: {
                _id: 0,
                totalVerifiedNotes: 1,
                pendingReviews: 1,
                totalLikes: 1,
            },
        },  
    ]);

    return {
        notesUploadedCount: user.stats.notesUploadedCount ?? 0,
        totalDownloadsCount: user.stats.totalDownloads ?? 0,
        totalViewsCount: user.stats.totalViews ?? 0,
        totalVerifiedNotesCount: noteStats?.totalVerifiedNotesCount ?? 0,
        pendingReviewNotesCount: noteStats?.pendingReviewNotesCount ?? 0,
        totalLikesCount: noteStats?.totalLikesCount ?? 0,
    };

};