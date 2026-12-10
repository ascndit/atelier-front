import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminPortfolioApi } from './adminPortfolio.api';
import type { SaveWorkCommand } from './adminPortfolio.types';

export function useSaveWork() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, payload }: { id?: number; payload: SaveWorkCommand }) => {
            if (id) {
                await adminPortfolioApi.updateWork(id, payload);
            } else {
                await adminPortfolioApi.createWork(payload);
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['works'] });
            queryClient.invalidateQueries({ queryKey: ['work'] });
        },
    });
}

export function useDeleteWork() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: number) => adminPortfolioApi.deleteWork(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['works'] });
            queryClient.invalidateQueries({ queryKey: ['work'] });
        },
    });
}