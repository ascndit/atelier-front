import { FolderKanban, Images, Inbox, Sparkles } from 'lucide-react';
import { useAdminRequests } from '../../features/admin/requests/useAdminRequests';
import { useCurrentAdmin } from '../../features/auth/useAuth';
import { useProjects } from '../../features/catalog/useProjects';
import { useWorks } from '../../features/portfolio/useWorks';

export function AdminDashboardPage() {
    const { data: admin } = useCurrentAdmin();
    const { data: requests = [], isLoading: requestsLoading } = useAdminRequests();
    const { data: projects = [] } = useProjects();
    const { data: works = [] } = useWorks();

    const newRequestsCount = requests.filter((r) => r.statusCode === 'new').length;
    const inProgressCount = requests.filter((r) => r.statusCode === 'in_progress').length;

    const stats = [
        {
            label: 'Новые заявки',
            value: newRequestsCount,
            hint: `В работе: ${inProgressCount}`,
            icon: Sparkles,
            accent: 'text-amber-700 bg-amber-100',
        },
        {
            label: 'Всего заявок',
            value: requests.length,
            hint: 'За всё время',
            icon: Inbox,
            accent: 'text-stone-700 bg-stone-200',
        },
        {
            label: 'Проектов в каталоге',
            value: projects.length,
            hint: 'Активных карточек',
            icon: FolderKanban,
            accent: 'text-emerald-700 bg-emerald-100',
        },
        {
            label: 'Работ в портфолио',
            value: works.length,
            hint: 'Опубликовано',
            icon: Images,
            accent: 'text-sky-700 bg-sky-100',
        },
    ];

    return (
        <div className="max-w-6xl space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-stone-900">
                    Добро пожаловать, {admin?.fullName}
                </h1>
                <p className="text-sm text-stone-500 mt-1">
                    Актуальная сводка по заявкам и наполнению каталога из PostgreSQL
                </p>
            </div>

            {/* Сводные карточки */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {stats.map((item) => {
                    const Icon = item.icon;
                    return (
                        <div
                            key={item.label}
                            className="bg-white rounded-2xl border border-stone-200 p-5 flex items-start justify-between gap-3"
                        >
                            <div>
                                <div className="text-xs font-medium text-stone-500">{item.label}</div>
                                <div className="text-3xl font-bold text-stone-900 mt-1">{item.value}</div>
                                <div className="text-xs text-stone-400 mt-1">{item.hint}</div>
                            </div>
                            <div className={`p-2.5 rounded-xl ${item.accent}`}>
                                <Icon className="w-5 h-5" />
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Последние заявки */}
            <section className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
                    <h2 className="font-semibold text-stone-900">Последние поступившие заявки</h2>
                    <span className="text-xs text-stone-500">Показаны 5 последних</span>
                </div>

                {requestsLoading ? (
                    <div className="p-6 text-sm text-stone-500">Загрузка заявок...</div>
                ) : requests.length === 0 ? (
                    <div className="p-6 text-sm text-stone-500">Заявок пока нет.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
                            <tr>
                                <th className="px-6 py-3">№</th>
                                <th className="px-6 py-3">Клиент</th>
                                <th className="px-6 py-3">Телефон</th>
                                <th className="px-6 py-3">Проект / Направление</th>
                                <th className="px-6 py-3">Статус</th>
                                <th className="px-6 py-3">Ответственный</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-100">
                            {requests.slice(0, 5).map((req) => (
                                <tr key={req.id} className="hover:bg-stone-50">
                                    <td className="px-6 py-3.5 font-medium text-stone-500">#{req.id}</td>
                                    <td className="px-6 py-3.5 font-medium text-stone-900">{req.customerName}</td>
                                    <td className="px-6 py-3.5 text-stone-700">{req.phone}</td>
                                    <td className="px-6 py-3.5 text-stone-600">
                                        {req.projectTitle || req.directionName || '—'}
                                    </td>
                                    <td className="px-6 py-3.5">
                      <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                        {req.statusName}
                      </span>
                                    </td>
                                    <td className="px-6 py-3.5 text-stone-600">
                                        {req.assignedAdminName || 'Не назначен'}
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    );
}