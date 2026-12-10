export interface RequestStatusDto {
    id: number;
    code: string;
    name: string;
}

export interface AdminCallbackRequestDto {
    id: number;
    customerName: string;
    phone: string;
    email: string | null;
    comment: string | null;
    adminNote: string | null;
    sourcePage: string | null;
    statusCode: string;
    statusName: string;
    directionId: number | null;
    directionName: string | null;
    projectId: number | null;
    projectTitle: string | null;
    assignedAdminId: number | null;
    assignedAdminName: string | null;
    createdAt: string;
}

export interface AdminRequestsFilter {
    statusCode?: string;
    directionId?: number;
    assignedAdminId?: number;
}
export interface UpdateCallbackRequestCommand {
    statusCode: string;
    assignedAdminId: number | null;
    adminNote: string | null;
}