
import User from '@/modules/users/models/users.model';
import { ApiError } from '@/shared/utils/ApiError';

export const getUserContributionStats = async (firebaseUid: string) => {
    const user = await User.findOne({ firebaseUid }).lean();
    if (!user) {
        throw new ApiError(401, 'Unauthorized Access');
    }

    await user.populate(``);
};







