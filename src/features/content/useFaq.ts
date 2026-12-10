import { useQuery } from '@tanstack/react-query';
import { contentApi } from './content.api';

export function useFaq(directionSlug?: string) {
    return useQuery({
        queryKey: ['faq', directionSlug ?? ''],
        queryFn: () => contentApi.getFaq(directionSlug),
        staleTime: 5 * 60 * 1000,
    });
}