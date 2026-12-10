export interface SiteContactDto {
    id: number;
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

export interface ArticleListItemDto {
    id: number;
    title: string;
    slug: string;
    excerpt: string | null;
    coverImageUrl: string | null;
    publishedAt: string | null;
    directionName: string | null;
    authorName?: string | null;
}

export interface ArticleDetailsDto {
    id: number;
    title: string;
    slug: string;
    excerpt: string | null;
    content: string;
    coverImageUrl: string | null;
    publishedAt: string | null;
    directionName: string | null;
    directionSlug?: string | null;
    authorName?: string | null;
}

export interface FaqDto {
    id: number;
    question: string;
    answer: string;
    directionId: number | null;
    directionName?: string | null;
    sortOrder?: number;
}

export interface ContentBlockDto {
    id: number;
    blockKey?: string;
    key?: string;
    title: string | null;
    content: string;
    imageUrl: string | null;
    sortOrder: number;
}