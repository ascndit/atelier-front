import { apiClient } from '../../../abstraction/apiClient';
import type { SaveWorkCommand } from './adminPortfolio.types';

export const adminPortfolioApi = {
    async createWork(payload: SaveWorkCommand): Promise<{ id: number }> {
        const { data } = await apiClient.post<{ id: number }>('/api/admin/works', payload);
        return data;
    },

    async updateWork(id: number, payload: SaveWorkCommand): Promise<void> {
        await apiClient.put(`/api/admin/works/${id}`, payload);
    },

    async deleteWork(id: number): Promise<void> {
        await apiClient.delete(`/api/admin/works/${id}`);
    },
};