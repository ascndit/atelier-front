export type AdminRole = 'superadmin' | 'manager';

export interface AdminProfileDto {
    id: number;
    email: string;
    fullName: string;
    role: AdminRole;
}

export interface LoginCommand {
    email: string;
    password: string;
}

export interface LoginResponseDto {
    accessToken: string;
    expiresAt: string;
    admin: AdminProfileDto;
}