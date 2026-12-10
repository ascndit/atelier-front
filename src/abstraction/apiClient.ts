import axios, { AxiosError } from 'axios';
import type { ApiMessageResponse, ValidationProblemDetails } from './apiTypes';
import { tokenStorage } from './tokenStorage';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5225';

export const apiClient = axios.create({
    baseURL,
    headers: {
        'Content-Type': 'application/json',
    },
});

apiClient.interceptors.request.use((config) => {
    const token = tokenStorage.get();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (
            error instanceof AxiosError &&
            error.response?.status === 401 &&
            !error.config?.url?.includes('/api/auth/login')
        ) {
            tokenStorage.clear();
        }
        return Promise.reject(error);
    },
);

export function extractApiError(error: unknown): {
    message: string;
    fieldErrors: Record<string, string>;
} {
    if (error instanceof AxiosError && error.response?.data) {
        const data = error.response.data as ValidationProblemDetails & ApiMessageResponse;
        const fieldErrors: Record<string, string> = {};

        if (data.errors) {
            for (const [key, messages] of Object.entries(data.errors)) {
                if (messages.length > 0) {
                    const camelKey = key.charAt(0).toLowerCase() + key.slice(1);
                    fieldErrors[camelKey] = messages[0];
                }
            }
        }

        return {
            message: data.detail || data.message || data.title || 'Ошибка при обращении к серверу.',
            fieldErrors,
        };
    }

    return {
        message: 'Не удалось связаться с сервером. Проверьте, запущен ли API.',
        fieldErrors: {},
    };
}