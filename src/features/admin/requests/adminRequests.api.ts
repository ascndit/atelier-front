import { apiClient } from '../../../abstraction/apiClient';
import type {
    AdminCallbackRequestDto,
    AdminRequestsFilter,
    RequestStatusDto,
    UpdateCallbackRequestCommand,
} from './adminRequests.types';

export const adminRequestsApi = {
    async getStatuses(): Promise<RequestStatusDto[]> {
        const { data } = await apiClient.get<RequestStatusDto[]>('/api/admin/requests/statuses');
        return data;
    },

    async getRequests(filter: AdminRequestsFilter = {}): Promise<AdminCallbackRequestDto[]> {
        const params: Record<string, string | number> = {};
        if (filter.statusCode) params.statusCode = filter.statusCode;
        if (filter.directionId) params.directionId = filter.directionId;
        if (filter.assignedAdminId) params.assignedAdminId = filter.assignedAdminId;

        const { data } = await apiClient.get<AdminCallbackRequestDto[]>('/api/admin/requests', {
            params,
        });
        return data;
    },

    async updateRequest(id: number, payload: UpdateCallbackRequestCommand): Promise<void> {
        await apiClient.patch(`/api/admin/requests/${id}`, payload);
    },
};