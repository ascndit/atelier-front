import { AlertCircle, ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { extractApiError } from '../../abstraction/apiClient';
import { WorkFormModal } from '../../features/admin/portfolio/WorkFormModal';
import { useDeleteWork } from '../../features/admin/portfolio/useAdminPortfolio';
import { useDirections } from '../../features/catalog/useDirections';
import { formatRuDate } from '../../features/portfolio/WorkCard';
import { useWorks } from '../../features/portfolio/useWorks';

export function AdminPortfolioPage() {
    const [directionSlug, setDirectionSlug] = useState('');
    const [actionError, setActionError] = useState<string | null>(null);
    const [modal, setModal] = useState<{ open: boolean; slug?: string }>({ open: false });

    const { data: directions = [] } = useDirections();
    const { data: works = [], isLoading } = useWorks(directionSlug || undefined);
    const deleteWork = useDeleteWork();

    const handleDelete = async (id: number, title: string) => {
        if (!window.confirm(`Удалить работу «${title}» из портфолио?`)) return;
        setActionError(null);
        try {
            await deleteWork.mutateAsync(id);
        } catch (error) {
            setActionError(extractApiError(error).message);
        }
    };

    return (
        <div className="max-w-7xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-stone-900">Портфолио работ</h1>
                    <p className="text-sm text-stone-500 mt-1">
                        Добавление реализованных заказов, фотографий с объектов и отзывов клиентов
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setModal({ open: true })}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-700 text-white text-sm font-medium hover:bg-amber-800 transition-colors cursor-pointer"
                >
                    <Plus className="w-4 h-4" />
                    Добавить работу
                </button>
            </div>

            {/* Фильтр по направлениям */}
            <div className="flex flex-wrap gap-2">
                <button
                    type="button"
                    onClick={() => setDirectionSlug('')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                        !directionSlug
                            ? 'bg-stone-900 text-white'
                            : 'bg-white border border-stone-200 text-stone-700'
                    }`}
                >
                    Все направления
                </button>
                {directions.map((d) => (
                    <button
                        key={d.id}
                        type="button"
                        onClick={() => setDirectionSlug(d.slug)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                            directionSlug === d.slug
                                ? 'bg-amber-700 text-white'
                                : 'bg-white border border-stone-200 text-stone-700'
                        }`}
                    >
                        {d.name}
                    </button>
                ))}
            </div>

            {actionError && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {actionError}
                </div>
            )}

            <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
                {isLoading ? (
                    <div className="p-6 text-sm text-stone-500">Загрузка портфолио...</div>
                ) : works.length === 0 ? (
                    <div className="p-8 text-center text-sm text-stone-500">Работ пока нет.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
                            <tr>
                                <th className="px-5 py-3">Работа</th>
                                <th className="px-5 py-3">Направление</th>
                                <th className="px-5 py-3">Объект / Дата сдачи</th>
                                <th className="px-5 py-3 text-right">Действия</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-100">
                            {works.map((work) => (
                                <tr key={work.id} className="hover:bg-stone-50/70">
                                    <td className="px-5 py-3.5">
                                        <div className="font-medium text-stone-900">{work.title}</div>
                                        <div className="text-xs text-stone-400 font-mono">/{work.slug}</div>
                                    </td>
                                    <td className="px-5 py-3.5 text-stone-700">{work.directionName}</td>
                                    <td className="px-5 py-3.5 text-stone-600">
                                        <div>{work.location || '—'}</div>
                                        {work.completedDate && (
                                            <div className="text-xs text-stone-400">
                                                {formatRuDate(work.completedDate)}
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                                        <div className="inline-flex items-center gap-1.5">
                                            <Link
                                                to={`/works/${work.slug}`}
                                                target="_blank"
                                                className="p-2 rounded-lg text-stone-400 hover:text-stone-900 hover:bg-stone-100"
                                                title="Открыть на сайте"
                                            >
                                                <ExternalLink className="w-4 h-4" />
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() => setModal({ open: true, slug: work.slug })}
                                                className="p-2 rounded-lg text-stone-600 hover:text-amber-700 hover:bg-amber-50 cursor-pointer"
                                                title="Редактировать"
                                            >
                                                <Pencil className="w-4 h-4" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(work.id, work.title)}
                                                className="p-2 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                                                title="Удалить"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {modal.open && (
                <WorkFormModal
                    directions={directions}
                    editingSlug={modal.slug}
                    onClose={() => setModal({ open: false })}
                />
            )}
        </div>
    );
}