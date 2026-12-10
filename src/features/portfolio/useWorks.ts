import { useQuery } from '@tanstack/react-query';
import { portfolioApi } from './portfolio.api';

export function useWorks(directionSlug?: string) {
    return useQuery({
        queryKey: ['works', directionSlug ?? ''],
        queryFn: () => portfolioApi.getWorks(directionSlug),
        staleTime: 60 * 1000,
    });
}

export function useWorkBySlug(slug?: string) {
    return useQuery({
        queryKey: ['work', slug],
        queryFn: () => portfolioApi.getWorkBySlug(slug!),
        enabled: Boolean(slug),
    });
}