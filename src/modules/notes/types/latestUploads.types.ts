type LatestUploadsProfile = {
    semester?: number;
    course?: string;
    branch?: string | null;
    university?: string;
    college?: string;
    subjects?: string[] | [];
};

type GetLatestUploadsOptions = {
    page: number;
    limit: number;
};

type GetLatestUploadsInput = {
    profile: LatestUploadsProfile;
    options: GetLatestUploadsOptions;
};