import { Loader2, ShieldAlert } from 'lucide-react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import type { AdminRole } from '../features/auth/auth.types';
import { useCurrentAdmin } from '../features/auth/useAuth';
import { tokenStorage } from './tokenStorage';

interface ProtectedRouteProps {
    allowedRoles?: AdminRole[];
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
    const location = useLocation();
    const hasToken = Boolean(tokenStorage.get());
    const { data: admin, isLoading, isError } = useCurrentAdmin();

    if (!hasToken) {
        return <Navigate to="/admin/login" state={{ from: location }} replace />;
    }

    if (isLoading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-stone-50 text-stone-600 gap-3">
                <Loader2 className="w-7 h-7 animate-spin text-amber-700" />
                <span className="text-sm">Проверка сессии...</span>
            </div>
        );
    }

    if (isError || !admin) {
        return <Navigate to="/admin/login" state={{ from: location }} replace />;
    }

    if (allowedRoles && !allowedRoles.includes(admin.role)) {
        return (
            <div className="max-w-lg mx-auto my-16 bg-white rounded-2xl border border-stone-200 p-8 text-center space-y-4">
                <ShieldAlert className="w-10 h-10 text-red-600 mx-auto" />
                <h1 className="text-xl font-bold text-stone-900">Недостаточно прав</h1>
                <p className="text-sm text-stone-600">
                    Этот раздел доступен только пользователям с ролью{' '}
                    <span className="font-semibold">{allowedRoles.join(', ')}</span>.
                </p>
                <Link
                    to="/admin"
                    className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-stone-900 text-white text-sm font-medium hover:bg-amber-700 transition-colors"
                >
                    Вернуться в панель
                </Link>
            </div>
        );
    }

    return <Outlet />;
}