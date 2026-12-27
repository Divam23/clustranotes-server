import { Types } from 'mongoose';
import Bookmark from '../model/bookmark.model';

export const bookmarkedNoteIdsService = async ({
    userId,
    noteIds,
}: {
    userId: Types.ObjectId;
    noteIds: Types.ObjectId[];
}): Promise<Set<string>> => {
    if (noteIds.length === 0) {
        return new Set<string>();
    }

    const bookmarkedIds = await Bookmark.distinct('targetId', {
        user: userId,
        targetType: 'Note',
        targetId: { $in: noteIds },
    });

    return new Set(bookmarkedIds.map((id) => id.toString()));
};
