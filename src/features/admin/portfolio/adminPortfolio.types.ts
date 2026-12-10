export interface WorkImageInput {
    imageUrl: string;
    altText: string | null;
    isMain: boolean;
    sortOrder: number;
}

export interface SaveWorkCommand {
    directionId: number;
    projectId: number | null;
    title: string;
    slug: string;
    description: string | null;
    clientReview: string | null;
    location: string | null;
    completedDate: string | null;
    isActive: boolean;
    images: WorkImageInput[];
}