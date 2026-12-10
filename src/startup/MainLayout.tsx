import { Clock, MapPin, Menu, Phone, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useDirections } from '../features/catalog/useDirections';
import { useContacts } from '../features/content/useContacts';
import { CallbackRequestModal } from '../features/requests/CallbackRequestModal';

export function MainLayout() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [requestModalOpen, setRequestModalOpen] = useState(false);
    const { data: directions = [] } = useDirections();
    const { data: contacts = [] } = useContacts();

    const primaryContact = contacts.find((c) => c.isPrimary) ?? contacts[0];

    const navLinkClass = ({ isActive }: { isActive: boolean }) =>
        `text-sm font-medium transition-colors ${
            isActive ? 'text-amber-700' : 'text-stone-700 hover:text-amber-700'
        }`;

    return (
        <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900">
            {/* Верхняя информационная полоса с реальными контактами */}
            {primaryContact && (
                <div className="bg-stone-900 text-stone-300 text-xs py-2 px-4">
                    <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-4">
                            <span className="inline-flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-amber-500" />
                                {primaryContact.address}
                            </span>
                            {primaryContact.workingHours && (
                                <span className="hidden sm:inline-flex items-center gap-1.5">
                                    <Clock className="w-3.5 h-3.5 text-amber-500" />
                                    {primaryContact.workingHours}
                                </span>
                            )}
                        </div>
                        <a
                            href={`tel:${primaryContact.phone}`}
                            className="inline-flex items-center gap-1.5 font-medium text-white hover:text-amber-400 transition-colors"
                        >
                            <Phone className="w-3.5 h-3.5 text-amber-500" />
                            {primaryContact.phone}
                        </a>
                    </div>
                </div>
            )}

            {/* Основная шапка */}
            <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-stone-200">
                <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-6">
                    <Link to="/" className="flex items-center gap-2.5 shrink-0">
                        <div className="w-9 h-9 rounded-lg bg-amber-700 text-white font-bold flex items-center justify-center text-lg">
                            АУ
                        </div>
                        <div className="leading-tight">
                            <div className="font-semibold text-stone-900 tracking-tight">Ателье уюта</div>
                            <div className="text-[11px] text-stone-500">Мебель и конструкции на заказ</div>
                        </div>
                    </Link>

                    <nav className="hidden lg:flex items-center gap-6">
                        <NavLink to="/" end className={navLinkClass}>
                            Главная
                        </NavLink>
                        <NavLink to="/catalog" className={navLinkClass}>
                            Каталог
                        </NavLink>
                        {directions.map((dir) => (
                            <NavLink
                                key={dir.id}
                                to={`/catalog?directionSlug=${dir.slug}`}
                                className="text-sm text-stone-600 hover:text-amber-700 transition-colors"
                            >
                                {dir.name}
                            </NavLink>
                        ))}
                        <NavLink to="/works" className={navLinkClass}>
                            Портфолио
                        </NavLink>
                        <NavLink to="/articles" className={navLinkClass}>
                            Блог
                        </NavLink>
                        <NavLink to="/faq" className={navLinkClass}>
                            FAQ
                        </NavLink>
                        <NavLink to="/contacts" className={navLinkClass}>
                            Контакты
                        </NavLink>
                    </nav>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setRequestModalOpen(true)}
                            className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-lg bg-amber-700 text-white text-sm font-medium hover:bg-amber-800 transition-colors cursor-pointer"
                        >
                            Вызвать замерщика
                        </button>
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen((v) => !v)}
                            className="lg:hidden p-2 rounded-lg text-stone-700 hover:bg-stone-100"
                            aria-label="Меню"
                        >
                            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                        </button>
                    </div>
                </div>

                {/* Мобильное меню */}
                {mobileMenuOpen && (
                    <div className="lg:hidden border-t border-stone-200 bg-white px-4 py-4 space-y-2">
                        <Link
                            to="/catalog"
                            onClick={() => setMobileMenuOpen(false)}
                            className="block py-1.5 text-sm font-medium text-stone-800"
                        >
                            Весь каталог
                        </Link>
                        {directions.map((dir) => (
                            <Link
                                key={dir.id}
                                to={`/catalog?directionSlug=${dir.slug}`}
                                onClick={() => setMobileMenuOpen(false)}
                                className="block py-1 pl-3 text-sm text-stone-600"
                            >
                                {dir.name}
                            </Link>
                        ))}
                        <Link
                            to="/works"
                            onClick={() => setMobileMenuOpen(false)}
                            className="block py-1.5 text-sm font-medium text-stone-800"
                        >
                            Портфолио
                        </Link>
                        <Link
                            to="/articles"
                            onClick={() => setMobileMenuOpen(false)}
                            className="block py-1.5 text-sm font-medium text-stone-800"
                        >
                            Блог
                        </Link>
                        <Link
                            to="/faq"
                            onClick={() => setMobileMenuOpen(false)}
                            className="block py-1.5 text-sm font-medium text-stone-800"
                        >
                            FAQ
                        </Link>
                        <Link
                            to="/contacts"
                            onClick={() => setMobileMenuOpen(false)}
                            className="block py-1.5 text-sm font-medium text-stone-800"
                        >
                            Контакты
                        </Link>
                        <button
                            type="button"
                            onClick={() => {
                                setMobileMenuOpen(false);
                                setRequestModalOpen(true);
                            }}
                            className="w-full mt-2 px-4 py-2.5 rounded-lg bg-amber-700 text-white text-sm font-medium text-center cursor-pointer"
                        >
                            Вызвать замерщика
                        </button>
                    </div>
                )}
            </header>

            {/* Контент страницы */}
            <main className="flex-1">
                <Outlet />
            </main>

            {/* Подвал с реальными данными из /api/directions и /api/contacts */}
            <footer className="bg-stone-900 text-stone-400 border-t border-stone-800 mt-16">
                <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div>
                        <div className="text-white font-semibold text-lg mb-2">Ателье уюта</div>
                        <p className="text-sm leading-relaxed">
                            Индивидуальное изготовление корпусной мебели, алюминиевых и пластиковых конструкций,
                            а также межкомнатных и входных дверей.
                        </p>
                        <Link
                            to="/admin"
                            className="inline-block mt-4 text-xs text-stone-500 hover:text-stone-300 transition-colors"
                        >
                            Панель администратора →
                        </Link>
                    </div>

                    <div>
                        <div className="text-white font-medium text-sm uppercase tracking-wider mb-3">
                            Направления
                        </div>
                        <ul className="space-y-2 text-sm">
                            {directions.map((dir) => (
                                <li key={dir.id}>
                                    <Link
                                        to={`/catalog?directionSlug=${dir.slug}`}
                                        className="hover:text-white transition-colors"
                                    >
                                        {dir.name} ({dir.categoriesCount})
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <div className="text-white font-medium text-sm uppercase tracking-wider mb-3">
                            Контакты
                        </div>
                        {primaryContact ? (
                            <div className="space-y-2 text-sm">
                                <div className="text-white font-medium">{primaryContact.title}</div>
                                <div>{primaryContact.address}</div>
                                <div>
                                    <a href={`tel:${primaryContact.phone}`} className="text-amber-400 hover:underline">
                                        {primaryContact.phone}
                                    </a>
                                </div>
                                {primaryContact.email && <div>{primaryContact.email}</div>}
                                {primaryContact.workingHours && <div>{primaryContact.workingHours}</div>}
                                {Object.keys(primaryContact.socialLinks).length > 0 && (
                                    <div className="flex flex-wrap gap-3 pt-2">
                                        {Object.entries(primaryContact.socialLinks).map(([network, url]) => (
                                            <a
                                                key={network}
                                                href={url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-xs uppercase tracking-wider px-2.5 py-1 rounded bg-stone-800 text-stone-200 hover:bg-amber-700 hover:text-white transition-colors"
                                            >
                                                {network}
                                            </a>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="text-sm">Загрузка контактов...</div>
                        )}
                    </div>
                </div>
            </footer>

            <CallbackRequestModal
                isOpen={requestModalOpen}
                onClose={() => setRequestModalOpen(false)}
            />
        </div>
    );
}