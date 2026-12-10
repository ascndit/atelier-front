import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminRequestsApi } from './adminRequests.api';
import type {
    AdminRequestsFilter,
    UpdateCallbackRequestCommand,
} from './adminRequests.types';

export function useRequestStatuses() {
    return useQuery({
        queryKey: ['admin', 'request-statuses'],
        queryFn: adminRequestsApi.getStatuses,
        staleTime: 10 * 60 * 1000,
    });
}

export function useAdminRequests(filter: AdminRequestsFilter = {}) {
    return useQuery({
        queryKey: [
            'admin',
            'requests',
            filter.statusCode ?? '',
            filter.directionId ?? '',
            filter.assignedAdminId ?? '',
        ],
        queryFn: () => adminRequestsApi.getRequests(filter),
    });
}

export function useUpdateAdminRequest() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, payload }: { id: number; payload: UpdateCallbackRequestCommand }) =>
            adminRequestsApi.updateRequest(id, payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'requests'] });
        },
    });
}