import { apiClient } from '../../abstraction/apiClient';
import type {
    ArticleDetailsDto,
    ArticleListItemDto,
    ContentBlockDto,
    FaqDto,
    SiteContactDto,
} from './content.types';

export const contentApi = {
    async getContacts(): Promise<SiteContactDto[]> {
        const { data } = await apiClient.get<SiteContactDto[]>('/api/contacts');
        return data;
    },

    async getArticles(directionSlug?: string): Promise<ArticleListItemDto[]> {
        const params = directionSlug ? { directionSlug } : undefined;
        const { data } = await apiClient.get<ArticleListItemDto[]>('/api/articles', { params });
        return data;
    },

    async getArticleBySlug(slug: string): Promise<ArticleDetailsDto> {
        const { data } = await apiClient.get<ArticleDetailsDto>(
            `/api/articles/${encodeURIComponent(slug)}`,
        );
        return data;
    },

    async getFaq(directionSlug?: string): Promise<FaqDto[]> {
        const params = directionSlug ? { directionSlug } : undefined;
        const { data } = await apiClient.get<FaqDto[]>('/api/faq', { params });
        return data;
    },

    async getContentBlocks(): Promise<ContentBlockDto[]> {
        const { data } = await apiClient.get<ContentBlockDto[]>('/api/content-blocks');
        return data;
    },
};