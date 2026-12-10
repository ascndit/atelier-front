import { apiClient } from '../../../abstraction/apiClient';
import type {
    SaveArticleCommand,
    SaveContentBlockCommand,
    SaveFaqCommand,
    SaveSiteContactCommand,
} from './adminContent.types';

export const adminContentApi = {
    // Статьи
    async createArticle(payload: SaveArticleCommand): Promise<{ id: number }> {
        const { data } = await apiClient.post<{ id: number }>('/api/admin/articles', payload);
        return data;
    },
    async updateArticle(id: number, payload: SaveArticleCommand): Promise<void> {
        await apiClient.put(`/api/admin/articles/${id}`, payload);
    },
    async deleteArticle(id: number): Promise<void> {
        await apiClient.delete(`/api/admin/articles/${id}`);
    },

    // FAQ
    async createFaq(payload: SaveFaqCommand): Promise<{ id: number }> {
        const { data } = await apiClient.post<{ id: number }>('/api/admin/faq', payload);
        return data;
    },
    async updateFaq(id: number, payload: SaveFaqCommand): Promise<void> {
        await apiClient.put(`/api/admin/faq/${id}`, payload);
    },
    async deleteFaq(id: number): Promise<void> {
        await apiClient.delete(`/api/admin/faq/${id}`);
    },

    // Блоки контента
    async createContentBlock(payload: SaveContentBlockCommand): Promise<{ id: number }> {
        const { data } = await apiClient.post<{ id: number }>('/api/admin/content-blocks', payload);
        return data;
    },
    async updateContentBlock(id: number, payload: SaveContentBlockCommand): Promise<void> {
        await apiClient.put(`/api/admin/content-blocks/${id}`, payload);
    },
    async deleteContentBlock(id: number): Promise<void> {
        await apiClient.delete(`/api/admin/content-blocks/${id}`);
    },

    // Контакты и офисы
    async createContact(payload: SaveSiteContactCommand): Promise<{ id: number }> {
        const { data } = await apiClient.post<{ id: number }>('/api/admin/contacts', payload);
        return data;
    },
    async updateContact(id: number, payload: SaveSiteContactCommand): Promise<void> {
        await apiClient.put(`/api/admin/contacts/${id}`, payload);
    },
    async deleteContact(id: number): Promise<void> {
        await apiClient.delete(`/api/admin/contacts/${id}`);
    },
};