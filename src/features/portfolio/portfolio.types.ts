export interface WorkListItemDto {
    id: number;
    title: string;
    slug: string;
    location: string | null;
    completedDate: string | null;
    directionName: string;
    directionSlug?: string | null;
    mainImageUrl: string | null;
    clientReview?: string | null;
}

export interface WorkImageDto {
    id: number;
    imageUrl: string;
    altText: string | null;
    isMain: boolean;
    sortOrder: number;
}

export interface WorkDetailsDto {
    id: number;
    title: string;
    slug: string;
    description: string | null;
    clientReview: string | null;
    location: string | null;
    completedDate: string | null;
    directionName: string;
    directionSlug: string;
    projectId: number | null;
    projectTitle: string | null;
    projectSlug: string | null;
    images: WorkImageDto[];
}