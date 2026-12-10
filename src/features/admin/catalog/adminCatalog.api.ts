import { apiClient } from '../../../abstraction/apiClient';
import type {
    CharacteristicTypeDto,
    SaveCategoryCommand,
    SaveDirectionCommand,
    SaveProjectCommand,
} from './adminCatalog.types';

export const adminCatalogApi = {
    // Направления
    async createDirection(payload: SaveDirectionCommand): Promise<{ id: number }> {
        const { data } = await apiClient.post<{ id: number }>('/api/admin/directions', payload);
        return data;
    },

    async updateDirection(id: number, payload: SaveDirectionCommand): Promise<void> {
        await apiClient.put(`/api/admin/directions/${id}`, payload);
    },

    async deleteDirection(id: number): Promise<void> {
        await apiClient.delete(`/api/admin/directions/${id}`);
    },

    // Категории
    async createCategory(payload: SaveCategoryCommand): Promise<{ id: number }> {
        const { data } = await apiClient.post<{ id: number }>('/api/admin/categories', payload);
        return data;
    },

    async updateCategory(id: number, payload: SaveCategoryCommand): Promise<void> {
        await apiClient.put(`/api/admin/categories/${id}`, payload);
    },

    async deleteCategory(id: number): Promise<void> {
        await apiClient.delete(`/api/admin/categories/${id}`);
    },

    // Справочник типов характеристик
    async getCharacteristicTypes(): Promise<CharacteristicTypeDto[]> {
        const { data } = await apiClient.get<CharacteristicTypeDto[]>('/api/admin/characteristic-types');
        return data;
    },

    // Проекты
    async createProject(payload: SaveProjectCommand): Promise<{ id: number }> {
        const { data } = await apiClient.post<{ id: number }>('/api/admin/projects', payload);
        return data;
    },

    async updateProject(id: number, payload: SaveProjectCommand): Promise<void> {
        await apiClient.put(`/api/admin/projects/${id}`, payload);
    },

    async deleteProject(id: number): Promise<void> {
        await apiClient.delete(`/api/admin/projects/${id}`);
    },
};