import { apiClient } from '../../abstraction/apiClient';
import type { WorkDetailsDto, WorkListItemDto } from './portfolio.types';

export const portfolioApi = {
    async getWorks(directionSlug?: string): Promise<WorkListItemDto[]> {
        const params = directionSlug ? { directionSlug } : undefined;
        const { data } = await apiClient.get<WorkListItemDto[]>('/api/works', { params });
        return data;
    },

    async getWorkBySlug(slug: string): Promise<WorkDetailsDto> {
        const { data } = await apiClient.get<WorkDetailsDto>(
            `/api/works/${encodeURIComponent(slug)}`,
        );
        return data;
    },
};