import { useQuery } from '@tanstack/react-query';
import { catalogApi } from './catalog.api';

export function useDirections() {
    return useQuery({
        queryKey: ['directions'],
        queryFn: catalogApi.getDirections,
        staleTime: 5 * 60 * 1000,
    });
}