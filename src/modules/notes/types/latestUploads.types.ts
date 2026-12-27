import { IUser } from "@/modules/users/types/user.types";
import { Types } from "mongoose";
import { INote } from "./note.types";

export type LatestUploadsProfile = {
    semester?: number;
    course?: string;
    branch?: string | null;
    university?: string;
    college?: string;
    subjects?: string[] | [];
};

export type GetLatestUploadsOptions = {
    page: number;
    limit: number;
};

export type GetLatestUploadsInput = {
    profile: LatestUploadsProfile;
    options: GetLatestUploadsOptions;
};

export type LatestUploadUploader = Pick<
    IUser,
    'firstName' | 'lastName' | 'userName' | 'avatar' | 'verificationStatus'
> & {
    _id: Types.ObjectId;
};

export type LatestUploadNote = Pick<
    INote,
    | 'title'
    | 'subject'
    | 'semester'
    | 'course'
    | 'branch'
    | 'university'
    | 'collegeName'
    | 'category'
    | 'contentType'
    | 'stats'
    | 'file'
    | 'isPublic'
    | 'noteVerificationStatus'
    | 'createdAt'
    | 'publishedAt'
    | 'updatedAt'
    | 'notePublishStatus'
    | 'submittedForReviewAt'
    | 'approvedAt'
    | 'rejectedAt'
    | 'rejectionReason'
> & {
    _id: Types.ObjectId;
    uploader: Types.ObjectId | LatestUploadUploader | null;
    relevanceScore: number;
};

export type LatestUploadEnrichedNote = LatestUploadNote & {
    isBookmarked: boolean;
};

export type LatestUploadsAggregationResult = {
    notes: LatestUploadNote[];
    metadata: {
        totalResults: number;
    }[];
};