import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminUsersApi } from './adminUsers.api';
import type {
    CreateAdminUserCommand,
    UpdateAdminUserStatusCommand,
} from './adminUsers.types';

export function useAdminUsers(enabled = true) {
    return useQuery({
        queryKey: ['admin', 'users'],
        queryFn: adminUsersApi.getUsers,
        enabled,
    });
}

export function useCreateAdminUser() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: CreateAdminUserCommand) => adminUsersApi.createUser(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
        },
    });
}

export function useUpdateAdminUser() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, payload }: { id: number; payload: UpdateAdminUserStatusCommand }) =>
            adminUsersApi.updateUser(id, payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
        },
    });
}