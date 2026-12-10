import { apiClient } from '../../abstraction/apiClient';
import type { CreateCallbackRequestDto, CreatedCallbackRequestDto } from './requests.types';

export const requestsApi = {
    async create(payload: CreateCallbackRequestDto): Promise<CreatedCallbackRequestDto> {
        const { data } = await apiClient.post<CreatedCallbackRequestDto>('/api/requests', payload);
        return data;
    },
};