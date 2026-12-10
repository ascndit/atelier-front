export interface DirectionDto {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    imageUrl: string | null;
    categoriesCount: number;
}

export interface CategoryDto {
    id: number;
    directionId: number;
    name: string;
    slug: string;
    description: string | null;
    imageUrl: string | null;
    projectsCount: number;
}

export interface ProjectListItemDto {
    id: number;
    title: string;
    slug: string;
    shortDescription: string | null;
    priceFrom: number | null;
    productionDays: number | null;
    isFeatured: boolean;
    categoryName: string;
    categorySlug: string;
    directionName: string;
    mainImageUrl: string | null;
}

export interface ProjectImageDto {
    id: number;
    imageUrl: string;
    altText: string | null;
    isMain: boolean;
    sortOrder: number;
}

export interface ProjectCharacteristicDto {
    name: string;
    value: string;
    unit: string | null;
}

export interface ProjectDetailsDto {
    id: number;
    title: string;
    slug: string;
    shortDescription: string | null;
    description: string | null;
    priceFrom: number | null;
    productionDays: number | null;
    isFeatured: boolean;
    categoryName: string;
    categorySlug: string;
    directionName: string;
    directionSlug: string;
    images: ProjectImageDto[];
    characteristics: ProjectCharacteristicDto[];
}

export interface ProjectsFilter {
    directionSlug?: string;
    categorySlug?: string;
    featuredOnly?: boolean;
}