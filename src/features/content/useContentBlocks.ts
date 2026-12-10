import { useQuery } from '@tanstack/react-query';
import { contentApi } from './content.api';

export function useContentBlocks() {
    return useQuery({
        queryKey: ['content-blocks'],
        queryFn: contentApi.getContentBlocks,
        staleTime: 5 * 60 * 1000,
    });
}