import { ApiResponse } from '@/shared/utils/ApiResponse';
import { Request, Response } from 'express';
import { asyncHandler } from '@/shared/utils/asyncHandler';
import { getLatestUploads } from '../services/getLatestUploads.service';
import { ApiError } from '@/shared/utils/ApiError';
import { mapLatestUploadedNotes } from '../mappers/getLatestUploads.mappers';

export const getLatestUploadsController = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
        throw new ApiError(401, 'User not found');
    }
    const user = req.user;
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 15);

    if (
        !Number.isInteger(page) ||
        page < 1 ||
        !Number.isInteger(limit) ||
        limit < 1 ||
        limit > 50
    ) {
        throw new ApiError(400, 'Invalid pagination parameters');
    }
    const options = {
        page,
        limit,
    };

    const profileData = {
        semester:user.semester ?? null,
        course:user.course ?? null,
        branch:user.branch ?? null,
        university:user.university ?? null,
        college:user.college ?? null,
        subjects: user.subjects ?? [],
    }

    const notes = await getLatestUploads({
        profile: profileData,
        options,
        userId: user._id
    });

    const response = mapLatestUploadedNotes(notes);
    
    return res
        .status(200)
        .json(new ApiResponse(200, response, 'Latest notes fetched successfully.'));
});
