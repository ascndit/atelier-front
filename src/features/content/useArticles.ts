import { useQuery } from '@tanstack/react-query';
import { contentApi } from './content.api';

export function useArticles(directionSlug?: string) {
    return useQuery({
        queryKey: ['articles', directionSlug ?? ''],
        queryFn: () => contentApi.getArticles(directionSlug),
        staleTime: 60 * 1000,
    });
}

export function useArticleBySlug(slug?: string) {
    return useQuery({
        queryKey: ['article', slug],
        queryFn: () => contentApi.getArticleBySlug(slug!),
        enabled: Boolean(slug),
    });
}