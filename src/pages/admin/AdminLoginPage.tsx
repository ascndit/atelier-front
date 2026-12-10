import { AlertCircle, ArrowLeft, Loader2, Lock } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { extractApiError } from '../../abstraction/apiClient';
import { tokenStorage } from '../../abstraction/tokenStorage';
import { useCurrentAdmin, useLogin } from '../../features/auth/useAuth';

export function AdminLoginPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const hasToken = Boolean(tokenStorage.get());
    const { data: currentAdmin } = useCurrentAdmin();
    const loginMutation = useLogin();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [formError, setFormError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    const redirectTo =
        (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/admin';

    if (hasToken && currentAdmin) {
        return <Navigate to={redirectTo} replace />;
    }

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setFormError(null);
        setFieldErrors({});

        try {
            await loginMutation.mutateAsync({
                email: email.trim(),
                password,
            });
            navigate(redirectTo, { replace: true });
        } catch (error) {
            const parsed = extractApiError(error);
            setFieldErrors(parsed.fieldErrors);
            if (Object.keys(parsed.fieldErrors).length === 0) {
                setFormError(parsed.message);
            }
        }
    };

    return (
        <div className="min-h-screen bg-stone-100 flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-md space-y-6">
                <div className="text-center space-y-2">
                    <div className="w-12 h-12 rounded-2xl bg-amber-700 text-white font-bold text-xl flex items-center justify-center mx-auto shadow-sm">
                        АУ
                    </div>
                    <h1 className="text-2xl font-bold text-stone-900">Вход в панель управления</h1>
                    <p className="text-sm text-stone-500">
                        Авторизуйтесь с учётной записью администратора или менеджера
                    </p>
                </div>

                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-5"
                >
                    {formError && (
                        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            {formError}
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1.5">Email</label>
                        <input
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="admin@atelier-uyuta.ru"
                            className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 ${
                                fieldErrors.email
                                    ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                                    : 'border-stone-300 focus:border-amber-700 focus:ring-amber-100'
                            }`}
                        />
                        {fieldErrors.email && (
                            <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1.5">Пароль</label>
                        <input
                            type="password"
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 ${
                                fieldErrors.password
                                    ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                                    : 'border-stone-300 focus:border-amber-700 focus:ring-amber-100'
                            }`}
                        />
                        {fieldErrors.password && (
                            <p className="mt-1 text-xs text-red-600">{fieldErrors.password}</p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={loginMutation.isPending}
                        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-stone-900 text-white text-sm font-medium hover:bg-amber-700 disabled:opacity-60 transition-colors cursor-pointer"
                    >
                        {loginMutation.isPending ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Вход...
                            </>
                        ) : (
                            <>
                                <Lock className="w-4 h-4" />
                                Войти
                            </>
                        )}
                    </button>
                </form>

                <div className="text-center">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-amber-700 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Вернуться на сайт
                    </Link>
                </div>
            </div>
        </div>
    );
}