import type { AdminRole } from '../../auth/auth.types';

export interface AdminUserDto {
    id: number;
    email: string;
    fullName: string;
    role: AdminRole;
    isActive: boolean;
    createdAt: string;
}

export interface CreateAdminUserCommand {
    email: string;
    password: string;
    fullName: string;
    role: AdminRole;
}

export interface UpdateAdminUserStatusCommand {
    id: number;
    isActive: boolean;
    role: AdminRole;
}