export interface CreateCallbackRequestDto {
    customerName: string;
    phone: string;
    email?: string | null;
    comment?: string | null;
    directionId?: number | null;
    projectId?: number | null;
    sourcePage?: string | null;
}

export interface CreatedCallbackRequestDto {
    id: number;
    customerName: string;
    phone: string;
    statusCode: string;
    statusName: string;
    createdAt: string;
}