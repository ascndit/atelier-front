import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminCatalogApi } from './adminCatalog.api';
import type {
    SaveCategoryCommand,
    SaveDirectionCommand,
    SaveProjectCommand,
} from './adminCatalog.types';

export function useCharacteristicTypes() {
    return useQuery({
        queryKey: ['admin', 'characteristic-types'],
        queryFn: adminCatalogApi.getCharacteristicTypes,
        retry: false,
        staleTime: 10 * 60 * 1000,
    });
}

export function useSaveDirection() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, payload }: { id?: number; payload: SaveDirectionCommand }) => {
            if (id) {
                await adminCatalogApi.updateDirection(id, payload);
            } else {
                await adminCatalogApi.createDirection(payload);
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['directions'] });
        },
    });
}

export function useDeleteDirection() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: number) => adminCatalogApi.deleteDirection(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['directions'] });
            queryClient.invalidateQueries({ queryKey: ['categories'] });
        },
    });
}

export function useSaveCategory() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, payload }: { id?: number; payload: SaveCategoryCommand }) => {
            if (id) {
                await adminCatalogApi.updateCategory(id, payload);
            } else {
                await adminCatalogApi.createCategory(payload);
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['categories'] });
            queryClient.invalidateQueries({ queryKey: ['directions'] });
        },
    });
}

export function useDeleteCategory() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: number) => adminCatalogApi.deleteCategory(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['categories'] });
            queryClient.invalidateQueries({ queryKey: ['directions'] });
            queryClient.invalidateQueries({ queryKey: ['projects'] });
        },
    });
}

export function useSaveProject() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, payload }: { id?: number; payload: SaveProjectCommand }) => {
            if (id) {
                await adminCatalogApi.updateProject(id, payload);
            } else {
                await adminCatalogApi.createProject(payload);
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['projects'] });
            queryClient.invalidateQueries({ queryKey: ['project'] });
            queryClient.invalidateQueries({ queryKey: ['categories'] });
        },
    });
}

export function useDeleteProject() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: number) => adminCatalogApi.deleteProject(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['projects'] });
            queryClient.invalidateQueries({ queryKey: ['project'] });
            queryClient.invalidateQueries({ queryKey: ['categories'] });
        },
    });
}