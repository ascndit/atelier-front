import {
    ExternalLink,
    FileText,
    FolderKanban,
    Images,
    Inbox,
    LayoutDashboard,
    LogOut,
    Users,
} from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useCurrentAdmin, useLogout } from '../features/auth/useAuth';

export function AdminLayout() {
    const { data: admin } = useCurrentAdmin();
    const logout = useLogout();

    const navLinkClass = ({ isActive }: { isActive: boolean }) =>
        `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
            isActive
                ? 'bg-amber-700 text-white'
                : 'text-stone-300 hover:bg-stone-800 hover:text-white'
        }`;

    return (
        <div className="min-h-screen flex bg-stone-100 text-stone-900">
            {/* Боковое меню */}
            <aside className="w-64 bg-stone-900 text-stone-200 flex flex-col shrink-0">
                <div className="p-5 border-b border-stone-800">
                    <Link to="/admin" className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-lg bg-amber-700 text-white font-bold flex items-center justify-center">
                            АУ
                        </div>
                        <div className="leading-tight">
                            <div className="font-semibold text-white">Ателье уюта</div>
                            <div className="text-[11px] text-stone-400">Панель управления</div>
                        </div>
                    </Link>
                </div>

                <nav className="flex-1 p-3 space-y-1">
                    <NavLink to="/admin" end className={navLinkClass}>
                        <LayoutDashboard className="w-4 h-4" />
                        Обзор
                    </NavLink>
                    <NavLink to="/admin/requests" className={navLinkClass}>
                        <Inbox className="w-4 h-4" />
                        Заявки
                    </NavLink>
                    <NavLink to="/admin/catalog" className={navLinkClass}>
                        <FolderKanban className="w-4 h-4" />
                        Каталог
                    </NavLink>
                    <NavLink to="/admin/portfolio" className={navLinkClass}>
                        <Images className="w-4 h-4" />
                        Портфолио
                    </NavLink>
                    <NavLink to="/admin/content" className={navLinkClass}>
                        <FileText className="w-4 h-4" />
                        Контент и FAQ
                    </NavLink>

                    {admin?.role === 'superadmin' && (
                        <NavLink to="/admin/users" className={navLinkClass}>
                            <Users className="w-4 h-4" />
                            Сотрудники
                        </NavLink>
                    )}
                </nav>

                <div className="p-4 border-t border-stone-800 space-y-3">
                    <Link
                        to="/"
                        className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-stone-400 hover:text-white hover:bg-stone-800 transition-colors"
                    >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Открыть сайт
                    </Link>

                    {admin && (
                        <div className="px-3 py-2.5 rounded-xl bg-stone-800/80 space-y-1">
                            <div className="text-sm font-medium text-white truncate">{admin.fullName}</div>
                            <div className="text-xs text-stone-400 truncate">{admin.email}</div>
                            <span className="inline-block mt-1 px-2 py-0.5 rounded bg-amber-700/30 text-amber-300 text-[11px] font-medium uppercase">
                {admin.role}
              </span>
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={logout}
                        className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-stone-800 text-stone-200 text-sm font-medium hover:bg-red-700 hover:text-white transition-colors cursor-pointer"
                    >
                        <LogOut className="w-4 h-4" />
                        Выйти
                    </button>
                </div>
            </aside>

            {/* Рабочая область */}
            <main className="flex-1 min-w-0 p-6 lg:p-8 overflow-x-auto">
                <Outlet />
            </main>
        </div>
    );
}