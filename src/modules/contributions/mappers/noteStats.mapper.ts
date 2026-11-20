import type { ContributionStatsAgg, NoteStatusStats, UserContributionStats } from "../types/contribution.types";

export const mapNoteStatsStatusResponse = (stats: NoteStatusStats): NoteStatusStats=>{
    return {
        total: stats.total ?? 0,

        //Publication lifecycle
        draft: stats.draft ?? 0,
        published: stats.published ?? 0,
        archived: stats.archived ?? 0,
        removed: stats.removed ?? 0,

        // Soft deletion
        deleted: stats.deleted ?? 0,

        // Verification lifecycle
        unverified: stats.unverified ?? 0,
        verified: stats.verified ?? 0,
        pendingReview: stats.pendingReview ?? 0,
        rejected: stats.rejected ?? 0,
    }
} 

export const mapContributionStatsStatusResponse = (stats: UserContributionStats): UserContributionStats =>{
    return {
        notesUploadedCount: stats.notesUploadedCount ?? 0,
        pendingReviewNotesCount: stats.pendingReviewNotesCount ?? 0,
        totalDownloadsCount: stats.totalDownloadsCount ?? 0,
        totalLikesCount: stats.totalLikesCount ?? 0,
        totalVerifiedNotesCount: stats.totalVerifiedNotesCount ?? 0,
        totalViewsCount: stats.totalViewsCount ?? 0 
    }
}