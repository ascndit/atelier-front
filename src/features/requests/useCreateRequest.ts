import { useMutation } from '@tanstack/react-query';
import { requestsApi } from './requests.api';
import type { CreateCallbackRequestDto } from './requests.types';

export function useCreateRequest() {
    return useMutation({
        mutationFn: (payload: CreateCallbackRequestDto) => requestsApi.create(payload),
    });
}