export interface SaveDirectionCommand {
    name: string;
    slug: string;
    description: string | null;
    imageUrl: string | null;
    sortOrder: number;
    isActive: boolean;
}

export interface SaveCategoryCommand {
    directionId: number;
    name: string;
    slug: string;
    description: string | null;
    imageUrl: string | null;
    sortOrder: number;
    isActive: boolean;
}

export interface CharacteristicTypeDto {
    id: number;
    name: string;
    unit: string | null;
}

export interface ProjectImageInput {
    imageUrl: string;
    altText: string | null;
    isMain: boolean;
    sortOrder: number;
}

export interface ProjectCharacteristicInput {
    characteristicTypeId: number;
    value: string;
}

export interface SaveProjectCommand {
    categoryId: number;
    title: string;
    slug: string;
    shortDescription: string | null;
    description: string | null;
    priceFrom: number | null;
    productionDays: number | null;
    isFeatured: boolean;
    isActive: boolean;
    images: ProjectImageInput[];
    characteristics: ProjectCharacteristicInput[];
}