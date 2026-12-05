import Note from '../notes.model';
import { INote } from '../types/note.types';
import { QueryFilter } from 'mongoose';

export const getLatestUploads = async ({
    profile,
    options,
}: {
    profile: LatestUploadsProfile;
    options: GetLatestUploadsOptions;
}) => {
    const now = new Date();
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const filters: QueryFilter<INote> = {
        isPublic: true,

        notePublishStatus: 'published',
        'moderation.isDeleted': false,
        publishedAt: {
            $gte: sevenDaysAgo,
            $lte: now,
        },
    };

    const skip = (options.page - 1) * options.limit;

    if (profile.semester) {
        filters.semester = profile.semester;
    }
    if (profile.course) {
        filters.course = profile.course;
    }
    if (profile.subjects?.length) {
        filters.subject = { $in: profile.subjects };
    }
    if (profile.branch) {
        filters.branch = profile.branch;
    }
    if (profile.university) {
        filters.university = profile.university;
    }
    if (profile.college) {
        filters.collegeName = profile.college;
    }

    const [totalResults, notes] = await Promise.all([
        Note.countDocuments(filters),

        Note.find(filters)
            .select(
                `title subject semester course branch university collegeName category contentType uploader stats file createdAt publishedAt`
            )
            .populate('uploader', `firstName lastName avatar verificationStatus`)
            .sort({ publishedAt: -1, _id: -1 })
            .skip(skip)
            .limit(options.limit)
            .lean(),
    ]);

    const totalPages = Math.ceil(totalResults / options.limit);

    return {
        notes,
        pagination: {
            page: options.page,
            limit: options.limit,
            totalResults,
            totalPages,
            hasNextPage: options.page < totalPages,
            hasPreviousPage: options.page > 1 && totalPages > 0,
        },
    };
};
