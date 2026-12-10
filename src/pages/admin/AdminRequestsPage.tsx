import {
    AlertCircle,
    Loader2,
    Mail,
    Pencil,
    Phone,
    Save,
    UserCheck,
    X,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { extractApiError } from '../../abstraction/apiClient';
import type { AdminCallbackRequestDto } from '../../features/admin/requests/adminRequests.types';
import {
    useAdminRequests,
    useRequestStatuses,
    useUpdateAdminRequest,
} from '../../features/admin/requests/useAdminRequests';
import { useAdminUsers } from '../../features/admin/users/useAdminUsers';
import { useCurrentAdmin } from '../../features/auth/useAuth';
import { useDirections } from '../../features/catalog/useDirections';

const STATUS_BADGE_STYLES: Record<string, string> = {
    new: 'bg-amber-100 text-amber-800',
    in_progress: 'bg-sky-100 text-sky-800',
    completed: 'bg-emerald-100 text-emerald-800',
    cancelled: 'bg-stone-200 text-stone-700',
};

function formatDateTime(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    return new Intl.DateTimeFormat('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
}

export function AdminRequestsPage() {
    const { data: currentAdmin } = useCurrentAdmin();
    const isSuperadmin = currentAdmin?.role === 'superadmin';

    const [statusFilter, setStatusFilter] = useState('');
    const [directionFilter, setDirectionFilter] = useState('');
    const [onlyMine, setOnlyMine] = useState(false);

    const { data: statuses = [] } = useRequestStatuses();
    const { data: directions = [] } = useDirections();
    const { data: users = [] } = useAdminUsers(isSuperadmin);
    const { data: requests = [], isLoading, isError } = useAdminRequests({
        statusCode: statusFilter || undefined,
        directionId: directionFilter ? Number(directionFilter) : undefined,
        assignedAdminId: onlyMine && currentAdmin ? currentAdmin.id : undefined,
    });

    const updateMutation = useUpdateAdminRequest();

    // Состояние модалки редактирования
    const [editing, setEditing] = useState<AdminCallbackRequestDto | null>(null);
    const [editStatus, setEditStatus] = useState('');
    const [editAssignedId, setEditAssignedId] = useState('');
    const [editNote, setEditNote] = useState('');
    const [editError, setEditError] = useState<string | null>(null);

    const openEditModal = (req: AdminCallbackRequestDto) => {
        setEditing(req);
        setEditStatus(req.statusCode);
        setEditAssignedId(req.assignedAdminId ? String(req.assignedAdminId) : '');
        setEditNote(req.adminNote ?? '');
        setEditError(null);
    };

    const handleSave = async (e: FormEvent) => {
        e.preventDefault();
        if (!editing) return;
        setEditError(null);

        try {
            await updateMutation.mutateAsync({
                id: editing.id,
                payload: {
                    statusCode: editStatus,
                    assignedAdminId: editAssignedId ? Number(editAssignedId) : null,
                    adminNote: editNote.trim() || null,
                },
            });
            setEditing(null);
        } catch (error) {
            const parsed = extractApiError(error);
            const firstFieldErr = Object.values(parsed.fieldErrors)[0];
            setEditError(firstFieldErr || parsed.message);
        }
    };

    const activeUsers = users.filter((u) => u.isActive);

    return (
        <div className="max-w-7xl space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-stone-900">Заявки клиентов</h1>
                <p className="text-sm text-stone-500 mt-1">
                    Обработка обращений с сайта, смена статусов и назначение ответственных менеджеров
                </p>
            </div>

            {/* Панель фильтров */}
            <div className="bg-white rounded-2xl border border-stone-200 p-4 flex flex-wrap items-center gap-3">
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-stone-300 text-sm bg-white focus:outline-none focus:border-amber-700"
                >
                    <option value="">Все статусы</option>
                    {statuses.map((s) => (
                        <option key={s.id} value={s.code}>
                            {s.name}
                        </option>
                    ))}
                </select>

                <select
                    value={directionFilter}
                    onChange={(e) => setDirectionFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-stone-300 text-sm bg-white focus:outline-none focus:border-amber-700"
                >
                    <option value="">Все направления</option>
                    {directions.map((d) => (
                        <option key={d.id} value={d.id}>
                            {d.name}
                        </option>
                    ))}
                </select>

                <button
                    type="button"
                    onClick={() => setOnlyMine((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
                        onlyMine
                            ? 'bg-amber-50 border-amber-600 text-amber-800'
                            : 'bg-white border-stone-300 text-stone-700 hover:bg-stone-50'
                    }`}
                >
                    <UserCheck className="w-4 h-4" />
                    Только мои
                </button>

                {(statusFilter || directionFilter || onlyMine) && (
                    <button
                        type="button"
                        onClick={() => {
                            setStatusFilter('');
                            setDirectionFilter('');
                            setOnlyMine(false);
                        }}
                        className="text-sm text-stone-500 hover:text-stone-900 cursor-pointer ml-auto"
                    >
                        Сбросить фильтры
                    </button>
                )}
            </div>

            {isError && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    Не удалось загрузить заявки.
                </div>
            )}

            {/* Таблица заявок */}
            <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
                {isLoading ? (
                    <div className="p-8 text-sm text-stone-500">Загрузка заявок...</div>
                ) : requests.length === 0 ? (
                    <div className="p-8 text-sm text-stone-500 text-center">
                        По заданным фильтрам заявок нет.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
                            <tr>
                                <th className="px-4 py-3">№ / Дата</th>
                                <th className="px-4 py-3">Клиент</th>
                                <th className="px-4 py-3">Интерес / Комментарий</th>
                                <th className="px-4 py-3">Статус</th>
                                <th className="px-4 py-3">Менеджер / Заметка</th>
                                <th className="px-4 py-3 text-right">Действие</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-100">
                            {requests.map((req) => (
                                <tr key={req.id} className="hover:bg-stone-50/70 align-top">
                                    <td className="px-4 py-3.5 whitespace-nowrap">
                                        <div className="font-semibold text-stone-900">#{req.id}</div>
                                        <div className="text-xs text-stone-400 mt-0.5">
                                            {formatDateTime(req.createdAt)}
                                        </div>
                                    </td>

                                    <td className="px-4 py-3.5">
                                        <div className="font-medium text-stone-900">{req.customerName}</div>
                                        <a
                                            href={`tel:${req.phone}`}
                                            className="inline-flex items-center gap-1 text-xs text-amber-700 hover:underline mt-0.5"
                                        >
                                            <Phone className="w-3 h-3" />
                                            {req.phone}
                                        </a>
                                        {req.email && (
                                            <div className="flex items-center gap-1 text-xs text-stone-500 mt-0.5">
                                                <Mail className="w-3 h-3" />
                                                {req.email}
                                            </div>
                                        )}
                                    </td>

                                    <td className="px-4 py-3.5 max-w-xs">
                                        <div className="font-medium text-stone-800">
                                            {req.projectTitle || req.directionName || 'Общая заявка'}
                                        </div>
                                        {req.comment && (
                                            <p className="text-xs text-stone-600 mt-1 line-clamp-2">{req.comment}</p>
                                        )}
                                        {req.sourcePage && (
                                            <div className="text-[11px] text-stone-400 mt-1 truncate">
                                                Источник: {req.sourcePage}
                                            </div>
                                        )}
                                    </td>

                                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                          className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${
                              STATUS_BADGE_STYLES[req.statusCode] ?? 'bg-stone-100 text-stone-700'
                          }`}
                      >
                        {req.statusName}
                      </span>
                                    </td>

                                    <td className="px-4 py-3.5 max-w-xs">
                                        <div className="text-xs font-medium text-stone-800">
                                            {req.assignedAdminName || (
                                                <span className="text-stone-400 font-normal">Не назначен</span>
                                            )}
                                        </div>
                                        {req.adminNote && (
                                            <p className="text-xs text-stone-500 mt-1 line-clamp-2">{req.adminNote}</p>
                                        )}
                                    </td>

                                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                                        <button
                                            type="button"
                                            onClick={() => openEditModal(req)}
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-900 text-white text-xs font-medium hover:bg-amber-700 transition-colors cursor-pointer"
                                        >
                                            <Pencil className="w-3.5 h-3.5" />
                                            Обработать
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Модальное окно обработки заявки */}
            {editing && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-xs p-4"
                    onClick={() => setEditing(null)}
                >
                    <div
                        className="w-full max-w-lg bg-white rounded-2xl border border-stone-200 shadow-xl overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
                            <div>
                                <h2 className="font-semibold text-stone-900">Заявка #{editing.id}</h2>
                                <p className="text-xs text-stone-500">
                                    {editing.customerName} · {editing.phone}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setEditing(null)}
                                className="p-1.5 rounded-lg text-stone-400 hover:bg-stone-100 hover:text-stone-700 cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSave} className="p-6 space-y-4">
                            {editing.comment && (
                                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-700">
                                    <div className="font-medium text-stone-500 mb-1">Комментарий клиента:</div>
                                    {editing.comment}
                                </div>
                            )}

                            {editError && (
                                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                                    <AlertCircle className="w-4 h-4 shrink-0" />
                                    {editError}
                                </div>
                            )}

                            <div>
                                <label className="block text-xs font-medium text-stone-700 mb-1">Статус</label>
                                <select
                                    value={editStatus}
                                    onChange={(e) => setEditStatus(e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm bg-white focus:outline-none focus:border-amber-700"
                                >
                                    {statuses.map((s) => (
                                        <option key={s.id} value={s.code}>
                                            {s.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-stone-700 mb-1">
                                    Ответственный менеджер
                                </label>
                                <select
                                    value={editAssignedId}
                                    onChange={(e) => setEditAssignedId(e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm bg-white focus:outline-none focus:border-amber-700"
                                >
                                    <option value="">Не назначен</option>
                                    {isSuperadmin
                                        ? activeUsers.map((u) => (
                                            <option key={u.id} value={u.id}>
                                                {u.fullName} ({u.role})
                                            </option>
                                        ))
                                        : currentAdmin && (
                                        <>
                                            <option value={currentAdmin.id}>
                                                {currentAdmin.fullName} (вы)
                                            </option>
                                            {editing.assignedAdminId &&
                                                editing.assignedAdminId !== currentAdmin.id && (
                                                    <option value={editing.assignedAdminId}>
                                                        {editing.assignedAdminName || `ID ${editing.assignedAdminId}`}
                                                    </option>
                                                )}
                                        </>
                                    )}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-stone-700 mb-1">
                                    Внутренняя заметка (видна только сотрудникам)
                                </label>
                                <textarea
                                    rows={3}
                                    value={editNote}
                                    onChange={(e) => setEditNote(e.target.value)}
                                    placeholder="Договорились о замере на субботу, подготовить образцы ЛДСП..."
                                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-amber-700"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setEditing(null)}
                                    className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 text-sm font-medium hover:bg-stone-50 cursor-pointer"
                                >
                                    Отмена
                                </button>
                                <button
                                    type="submit"
                                    disabled={updateMutation.isPending}
                                    className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-amber-700 text-white text-sm font-medium hover:bg-amber-800 disabled:opacity-60 cursor-pointer"
                                >
                                    {updateMutation.isPending ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <Save className="w-4 h-4" />
                                    )}
                                    Сохранить
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}