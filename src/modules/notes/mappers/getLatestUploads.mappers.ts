import mongoose from 'mongoose';
import { LatestUploadEnrichedNote, LatestUploadNote } from '../types/latestUploads.types';

export const mapLatestUploadedNotes = ({
    notes,
    pagination,
}: {
    notes: LatestUploadEnrichedNote[];
    pagination: {
        page: number;
        limit: number;
        totalResults: number;
        totalPages: number;
    };
}) => {
    const mappedNotes = notes.map((note)=>{
        const uploader = note.uploader;
        return {
            id: note._id,
            title: note.title,
            subject: note.subject,
            category: note.category,
            isPublic: note.isPublic,
            noteContentType: note.contentType,
            semester: note.semester,
            course: note.course,
            branch: note.branch,
            college: note.collegeName,
            university: note.university,
            file: {
                canDownload: note.file.canDownload,
                pageCount: note.file.pageCount,
                thumbnailUrl: note.file.thumbnailUrl,
            },
            stats: {
                viewsCount: note.stats?.viewsCount ?? 0,
                downloadCount: note.stats?.downloadCount ?? 0,
                ratingsAverage: note.stats?.ratingsAverage ?? 0,
                ratingsCount: note.stats?.ratingsCount ?? 0,
                likesCount: note.stats?.likesCount ?? 0,
                bookmarksCount: note.stats?.bookmarksCount ?? 0,
                commentsCount: note.stats?.commentsCount ?? 0,
            },
            createdAt: note.createdAt,
            updatedAt: note.updatedAt,
            notePublishStatus: note.notePublishStatus,
            noteVerificationStatus: note.noteVerificationStatus,
            publishedAt: note.publishedAt,
            submittedForReviewAt: note.submittedForReviewAt,
            approvedAt: note.approvedAt,
            rejectedAt: note.rejectedAt,
            rejectionReason: note.rejectionReason,
            isBookmarked: note.isBookmarked,
            uploader: uploader && 'firstName' in uploader ? 
            {
                id: uploader._id.toString(),
                firstName: uploader.firstName,
                lastName: uploader.lastName,
                userName: uploader.userName,
                avatar: uploader.avatar,
                userVerificationStatus: uploader.verificationStatus,
            } : null,
        };
    });

    return {
        notes: mappedNotes,
        pagination
    }
}
