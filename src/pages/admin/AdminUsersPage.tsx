import {
    AlertCircle,
    Loader2,
    ShieldCheck,
    UserCheck,
    UserPlus,
    UserX,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { extractApiError } from '../../abstraction/apiClient';
import type { AdminUserDto } from '../../features/admin/users/adminUsers.types';
import {
    useAdminUsers,
    useCreateAdminUser,
    useUpdateAdminUser,
} from '../../features/admin/users/useAdminUsers';
import type { AdminRole } from '../../features/auth/auth.types';
import { useCurrentAdmin } from '../../features/auth/useAuth';

export function AdminUsersPage() {
    const { data: currentAdmin } = useCurrentAdmin();
    const { data: users = [], isLoading, isError } = useAdminUsers(true);
    const createMutation = useCreateAdminUser();
    const updateMutation = useUpdateAdminUser();

    const [email, setEmail] = useState('');
    const [fullName, setFullName] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<AdminRole>('manager');
    const [formError, setFormError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    const handleCreate = async (e: FormEvent) => {
        e.preventDefault();
        setFormError(null);
        setFieldErrors({});

        try {
            await createMutation.mutateAsync({
                email: email.trim(),
                fullName: fullName.trim(),
                password,
                role,
            });
            setEmail('');
            setFullName('');
            setPassword('');
            setRole('manager');
        } catch (error) {
            const parsed = extractApiError(error);
            setFieldErrors(parsed.fieldErrors);
            if (Object.keys(parsed.fieldErrors).length === 0) {
                setFormError(parsed.message);
            }
        }
    };

    const handleToggleActive = (user: AdminUserDto) => {
        updateMutation.mutate({
            id: user.id,
            payload: {
                id: user.id,
                isActive: !user.isActive,
                role: user.role,
            },
        });
    };

    const handleRoleChange = (user: AdminUserDto, nextRole: AdminRole) => {
        updateMutation.mutate({
            id: user.id,
            payload: {
                id: user.id,
                isActive: user.isActive,
                role: nextRole,
            },
        });
    };

    const inputClass = (field: string) =>
        `w-full px-3.5 py-2 rounded-xl border text-sm bg-white focus:outline-none focus:ring-2 ${
            fieldErrors[field]
                ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                : 'border-stone-300 focus:border-amber-700 focus:ring-amber-100'
        }`;

    return (
        <div className="max-w-6xl space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-stone-900">Сотрудники и права доступа</h1>
                <p className="text-sm text-stone-500 mt-1">
                    Создание учётных записей менеджеров, смена ролей и блокировка доступа
                </p>
            </div>

            {/* Форма создания сотрудника */}
            <form
                onSubmit={handleCreate}
                noValidate
                className="bg-white rounded-2xl border border-stone-200 p-6 space-y-4"
            >
                <div className="flex items-center gap-2 font-semibold text-stone-900">
                    <UserPlus className="w-5 h-5 text-amber-700" />
                    Добавить сотрудника
                </div>

                {formError && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        {formError}
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1">ФИО</label>
                        <input
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Мария Иванова"
                            className={inputClass('fullName')}
                        />
                        {fieldErrors.fullName && (
                            <p className="mt-1 text-xs text-red-600">{fieldErrors.fullName}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1">Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="manager2@atelier-uyuta.ru"
                            className={inputClass('email')}
                        />
                        {fieldErrors.email && (
                            <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1">
                            Пароль (мин. 8 симв.)
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className={inputClass('password')}
                        />
                        {fieldErrors.password && (
                            <p className="mt-1 text-xs text-red-600">{fieldErrors.password}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1">Роль</label>
                        <select
                            value={role}
                            onChange={(e) => setRole(e.target.value as AdminRole)}
                            className={inputClass('role')}
                        >
                            <option value="manager">manager</option>
                            <option value="superadmin">superadmin</option>
                        </select>
                    </div>
                </div>

                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={createMutation.isPending}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-700 text-white text-sm font-medium hover:bg-amber-800 disabled:opacity-60 cursor-pointer"
                    >
                        {createMutation.isPending ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <UserPlus className="w-4 h-4" />
                        )}
                        Создать сотрудника
                    </button>
                </div>
            </form>

            {/* Таблица сотрудников */}
            {isError && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    Не удалось загрузить список сотрудников.
                </div>
            )}

            <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
                {isLoading ? (
                    <div className="p-6 text-sm text-stone-500">Загрузка...</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
                            <tr>
                                <th className="px-6 py-3">ID</th>
                                <th className="px-6 py-3">Сотрудник</th>
                                <th className="px-6 py-3">Роль</th>
                                <th className="px-6 py-3">Статус</th>
                                <th className="px-6 py-3 text-right">Управление</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-100">
                            {users.map((user) => {
                                const isSelf = currentAdmin?.id === user.id;
                                return (
                                    <tr key={user.id} className="hover:bg-stone-50/70">
                                        <td className="px-6 py-4 text-stone-500 font-medium">#{user.id}</td>
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-stone-900 flex items-center gap-2">
                                                {user.fullName}
                                                {isSelf && (
                                                    <span className="px-2 py-0.5 rounded bg-stone-200 text-stone-700 text-[11px]">
                              Вы
                            </span>
                                                )}
                                            </div>
                                            <div className="text-xs text-stone-500">{user.email}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <select
                                                disabled={isSelf || updateMutation.isPending}
                                                value={user.role}
                                                onChange={(e) =>
                                                    handleRoleChange(user, e.target.value as AdminRole)
                                                }
                                                className="px-2.5 py-1.5 rounded-lg border border-stone-300 text-xs bg-white disabled:opacity-60"
                                            >
                                                <option value="manager">manager</option>
                                                <option value="superadmin">superadmin</option>
                                            </select>
                                        </td>
                                        <td className="px-6 py-4">
                                            {user.isActive ? (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-medium">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            Активен
                          </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 text-xs font-medium">
                            <UserX className="w-3.5 h-3.5" />
                            Заблокирован
                          </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                type="button"
                                                disabled={isSelf || updateMutation.isPending}
                                                onClick={() => handleToggleActive(user)}
                                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors disabled:opacity-40 cursor-pointer ${
                                                    user.isActive
                                                        ? 'bg-red-50 text-red-700 hover:bg-red-100'
                                                        : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                                }`}
                                            >
                                                {user.isActive ? (
                                                    <>
                                                        <UserX className="w-3.5 h-3.5" />
                                                        Заблокировать
                                                    </>
                                                ) : (
                                                    <>
                                                        <UserCheck className="w-3.5 h-3.5" />
                                                        Активировать
                                                    </>
                                                )}
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}