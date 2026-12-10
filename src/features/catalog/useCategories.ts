import { useQuery } from '@tanstack/react-query';
import { catalogApi } from './catalog.api';

export function useCategoriesByDirection(directionSlug?: string) {
    return useQuery({
        queryKey: ['categories', directionSlug],
        queryFn: () => catalogApi.getCategoriesByDirection(directionSlug!),
        enabled: Boolean(directionSlug),
        staleTime: 5 * 60 * 1000,
    });
}