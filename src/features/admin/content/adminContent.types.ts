export interface SaveArticleCommand {
    directionId: number | null;
    title: string;
    slug: string;
    excerpt: string | null;
    content: string;
    coverImageUrl: string | null;
    isPublished: boolean;
}

export interface SaveFaqCommand {
    directionId: number | null;
    question: string;
    answer: string;
    sortOrder: number;
    isActive: boolean;
}

export interface SaveContentBlockCommand {
    blockKey: string;
    title: string | null;
    content: string;
    imageUrl: string | null;
    sortOrder: number;
}

export interface SaveSiteContactCommand {
    title: string;
    phone: string;
    email: string | null;
    address: string;
    workingHours: string | null;
    latitude: number | null;
    longitude: number | null;
    socialLinks: Record<string, string>;
    isPrimary: boolean;
}