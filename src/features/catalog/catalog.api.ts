import { apiClient } from '../../abstraction/apiClient';
import type {
    CategoryDto,
    DirectionDto,
    ProjectDetailsDto,
    ProjectListItemDto,
    ProjectsFilter,
} from './catalog.types';

export const catalogApi = {
    async getDirections(): Promise<DirectionDto[]> {
        const { data } = await apiClient.get<DirectionDto[]>('/api/directions');
        return data;
    },

    async getCategoriesByDirection(directionSlug: string): Promise<CategoryDto[]> {
        const { data } = await apiClient.get<CategoryDto[]>(
            `/api/directions/${encodeURIComponent(directionSlug)}/categories`,
        );
        return data;
    },

    async getProjects(filter: ProjectsFilter = {}): Promise<ProjectListItemDto[]> {
        const params: Record<string, string | boolean> = {};

        if (filter.directionSlug) params.directionSlug = filter.directionSlug;
        if (filter.categorySlug) params.categorySlug = filter.categorySlug;
        if (filter.featuredOnly) params.featuredOnly = true;

        const { data } = await apiClient.get<ProjectListItemDto[]>('/api/projects', { params });
        return data;
    },

    async getProjectBySlug(slug: string): Promise<ProjectDetailsDto> {
        const { data } = await apiClient.get<ProjectDetailsDto>(
            `/api/projects/${encodeURIComponent(slug)}`,
        );
        return data;
    },
};