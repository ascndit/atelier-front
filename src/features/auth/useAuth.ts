import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { tokenStorage } from '../../abstraction/tokenStorage';
import { authApi } from './auth.api';
import type { LoginCommand } from './auth.types';

export const AUTH_ME_QUERY_KEY = ['auth', 'me'] as const;

export function useCurrentAdmin() {
    const hasToken = Boolean(tokenStorage.get());

    return useQuery({
        queryKey: AUTH_ME_QUERY_KEY,
        queryFn: authApi.getMe,
        enabled: hasToken,
        retry: false,
        staleTime: 5 * 60 * 1000,
    });
}

export function useLogin() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: LoginCommand) => authApi.login(payload),
        onSuccess: (data) => {
            tokenStorage.set(data.accessToken);
            queryClient.setQueryData(AUTH_ME_QUERY_KEY, data.admin);
        },
    });
}

export function useLogout() {
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    return () => {
        tokenStorage.clear();
        queryClient.removeQueries({ queryKey: ['auth'] });
        queryClient.removeQueries({ queryKey: ['admin'] });
        navigate('/admin/login', { replace: true });
    };
}