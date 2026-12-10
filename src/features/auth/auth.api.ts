import { apiClient } from '../../abstraction/apiClient';
import type { AdminProfileDto, LoginCommand, LoginResponseDto } from './auth.types';

export const authApi = {
    async login(payload: LoginCommand): Promise<LoginResponseDto> {
        const { data } = await apiClient.post<LoginResponseDto>('/api/auth/login', payload);
        return data;
    },

    async getMe(): Promise<AdminProfileDto> {
        const { data } = await apiClient.get<AdminProfileDto>('/api/auth/me');
        return data;
    },
};