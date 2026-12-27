import Bookmark from '@/modules/bookmarks/model/bookmark.model';
import { LATEST_UPLOAD_WEIGHTS } from '../constants/latestUploadWeights.constant';
import Note from '../notes.model';
import { AcademicSignal } from '../types/academicSignal.types';
import {
    GetLatestUploadsOptions,
    LatestUploadsAggregationResult,
    LatestUploadsProfile,
} from '../types/latestUploads.types';
import { INote } from '../types/note.types';
import { Types, QueryFilter, PipelineStage } from 'mongoose';
import { bookmarkedNoteIdsService } from '@/modules/bookmarks/services/getBookmarkedNoteIds.service';

export const getLatestUploads = async ({
    profile,
    options,
    userId,
}: {
    profile: LatestUploadsProfile;
    options: GetLatestUploadsOptions;
    userId: Types.ObjectId
}) => {
    const now = new Date();
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const getNonEmptyValues = (value?: string | null): string[] => {
        const trimmed = value?.trim();

        return trimmed ? [trimmed] : [];
    };

    const signals: AcademicSignal[] = [
        {
            field: 'subject',
            values: (profile.subjects ?? []).map((subject) => subject.trim()).filter(Boolean),
            weight: LATEST_UPLOAD_WEIGHTS.subject,
        },

        {
            field: 'course',
            values: getNonEmptyValues(profile.course),
            weight: LATEST_UPLOAD_WEIGHTS.course,
        },

        {
            field: 'branch',
            values: getNonEmptyValues(profile.branch),
            weight: LATEST_UPLOAD_WEIGHTS.branch,
        },

        {
            field: 'collegeName',
            values: getNonEmptyValues(profile.college),
            weight: LATEST_UPLOAD_WEIGHTS.college,
        },

        {
            field: 'university',
            values: getNonEmptyValues(profile.university),
            weight: LATEST_UPLOAD_WEIGHTS.university,
        },

        {
            field: 'semester',
            values: typeof profile.semester === 'number' ? [profile.semester] : [],
            weight: LATEST_UPLOAD_WEIGHTS.semester,
        },
    ];

    const activeSignals = signals.filter((signal) => signal.values.length > 0);

    const filters: QueryFilter<INote> = {
        isPublic: true,

        notePublishStatus: 'published',
        'moderation.isDeleted': false,
        publishedAt: {
            $gte: sevenDaysAgo,
            $lte: now,
        },
    };

    if (activeSignals.length > 0) {
        filters.$or = activeSignals.map((signal) => ({
            [signal.field]: { $in: signal.values },
        }));
    }

    const scoreExpression =
        activeSignals.length > 0
            ? {
                  $add: activeSignals.map((signal) => ({
                      $cond: {
                          if: {
                              $in: [`$${signal.field}`, { $literal: signal.values }],
                          },
                          then: signal.weight,
                          else: 0,
                      },
                  })),
              }
            : { $literal: 0 };

    const skip = (options.page - 1) * options.limit;

    const pipeline: PipelineStage[] = [
        {
            $match: filters,
        },
        {
            $addFields: {
                relevanceScore: scoreExpression,
            },
        },
        {
            $facet: {
                notes: [
                    {
                        $sort: {
                            relevanceScore: -1,
                            publishedAt: -1,
                            _id: -1,
                        },
                    },
                    { $skip: skip },
                    { $limit: options.limit },
                    {
                        $project: {
                            title: 1,
                            subject: 1,
                            semester: 1,
                            course: 1,
                            branch: 1,
                            university: 1,
                            collegeName: 1,
                            category: 1,
                            contentType: 1,
                            uploader: 1,
                            stats: 1,
                            file: 1,
                            isPublic: 1,
                            noteVerificationStatus: 1,
                            createdAt: 1,
                            publishedAt: 1,
                            relevanceScore: 1,
                        },
                    },
                ],
                metadata: [{ $count: 'totalResults' }],
            },
        },
    ];

    const [result] = await Note.aggregate<LatestUploadsAggregationResult>(pipeline).exec();
    const totalResults = result?.metadata[0]?.totalResults ?? 0;

    const notes = result?.notes ?? [];
    await Note.populate(notes, {
        path: 'uploader',
        select: `firstName lastName userName avatar verificationStatus`,
        options: { lean: true },
    });

    const bookmarkedNoteIds = await bookmarkedNoteIdsService({
        userId: userId,
        noteIds: notes.map(note => note._id)
    });

    const enrichedNotes = notes.map(note => ({
        ...note,
        isBookmarked: bookmarkedNoteIds.has(
            note._id.toString()
        )
    }));

    const totalPages = Math.ceil(totalResults / options.limit);

    console.log(enrichedNotes);

    return {
        notes: enrichedNotes,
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
