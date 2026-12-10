import { apiClient } from '../../../abstraction/apiClient';
import type {
    AdminUserDto,
    CreateAdminUserCommand,
    UpdateAdminUserStatusCommand,
} from './adminUsers.types';

export const adminUsersApi = {
    async getUsers(): Promise<AdminUserDto[]> {
        const { data } = await apiClient.get<AdminUserDto[]>('/api/admin/users');
        return data;
    },

    async createUser(payload: CreateAdminUserCommand): Promise<{ id: number }> {
        const { data } = await apiClient.post<{ id: number }>('/api/admin/users', payload);
        return data;
    },

    async updateUser(id: number, payload: UpdateAdminUserStatusCommand): Promise<void> {
        await apiClient.patch(`/api/admin/users/${id}`, payload);
    },
};