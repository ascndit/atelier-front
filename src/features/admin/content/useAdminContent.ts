import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminContentApi } from './adminContent.api';
import type {
    SaveArticleCommand,
    SaveContentBlockCommand,
    SaveFaqCommand,
    SaveSiteContactCommand,
} from './adminContent.types';

export function useSaveArticle() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, payload }: { id?: number; payload: SaveArticleCommand }) => {
            if (id) {
                await adminContentApi.updateArticle(id, payload);
            } else {
                await adminContentApi.createArticle(payload);
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['articles'] });
            queryClient.invalidateQueries({ queryKey: ['article'] });
        },
    });
}

export function useDeleteArticle() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: number) => adminContentApi.deleteArticle(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['articles'] });
            queryClient.invalidateQueries({ queryKey: ['article'] });
        },
    });
}

export function useSaveFaq() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, payload }: { id?: number; payload: SaveFaqCommand }) => {
            if (id) {
                await adminContentApi.updateFaq(id, payload);
            } else {
                await adminContentApi.createFaq(payload);
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['faq'] });
        },
    });
}

export function useDeleteFaq() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: number) => adminContentApi.deleteFaq(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['faq'] });
        },
    });
}

export function useSaveContentBlock() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, payload }: { id?: number; payload: SaveContentBlockCommand }) => {
            if (id) {
                await adminContentApi.updateContentBlock(id, payload);
            } else {
                await adminContentApi.createContentBlock(payload);
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['content-blocks'] });
        },
    });
}

export function useDeleteContentBlock() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: number) => adminContentApi.deleteContentBlock(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['content-blocks'] });
        },
    });
}

export function useSaveContact() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, payload }: { id?: number; payload: SaveSiteContactCommand }) => {
            if (id) {
                await adminContentApi.updateContact(id, payload);
            } else {
                await adminContentApi.createContact(payload);
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['contacts'] });
        },
    });
}

export function useDeleteContact() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: number) => adminContentApi.deleteContact(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['contacts'] });
        },
    });
}