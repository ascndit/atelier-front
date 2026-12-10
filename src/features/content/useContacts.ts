import { useQuery } from '@tanstack/react-query';
import { contentApi } from './content.api';

export function useContacts() {
    return useQuery({
        queryKey: ['contacts'],
        queryFn: contentApi.getContacts,
        staleTime: 5 * 60 * 1000,
    });
}