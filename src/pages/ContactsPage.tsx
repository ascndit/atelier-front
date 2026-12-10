import { AlertCircle, Clock, ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import { useContacts } from '../features/content/useContacts';

export function ContactsPage() {
    const { data: contacts, isLoading, isError } = useContacts();

    return (
        <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-stone-900 tracking-tight">Контакты и офисы</h1>
                <p className="text-stone-600 mt-1">
                    Приходите в наш шоурум, чтобы посмотреть образцы фасадов, фурнитуры и профилей.
                </p>
            </div>

            {isLoading && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[1, 2].map((i) => (
                        <div key={i} className="h-64 rounded-2xl bg-stone-200/70 animate-pulse" />
                    ))}
                </div>
            )}

            {isError && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-2 text-red-700 text-sm">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    Не удалось загрузить контактную информацию.
                </div>
            )}

            {contacts && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {contacts.map((office) => (
                        <div
                            key={office.id}
                            className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 space-y-5"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <h2 className="text-xl font-semibold text-stone-900">{office.title}</h2>
                                {office.isPrimary && (
                                    <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-medium shrink-0">
                    Основной офис
                  </span>
                                )}
                            </div>

                            <div className="space-y-3 text-sm text-stone-700">
                                <div className="flex items-start gap-3">
                                    <MapPin className="w-4 h-4 text-amber-700 mt-0.5 shrink-0" />
                                    <span>{office.address}</span>
                                </div>

                                <div className="flex items-center gap-3">
                                    <Phone className="w-4 h-4 text-amber-700 shrink-0" />
                                    <a
                                        href={`tel:${office.phone}`}
                                        className="font-medium text-stone-900 hover:text-amber-700"
                                    >
                                        {office.phone}
                                    </a>
                                </div>

                                {office.email && (
                                    <div className="flex items-center gap-3">
                                        <Mail className="w-4 h-4 text-amber-700 shrink-0" />
                                        <a href={`mailto:${office.email}`} className="hover:text-amber-700">
                                            {office.email}
                                        </a>
                                    </div>
                                )}

                                {office.workingHours && (
                                    <div className="flex items-center gap-3">
                                        <Clock className="w-4 h-4 text-amber-700 shrink-0" />
                                        <span>{office.workingHours}</span>
                                    </div>
                                )}
                            </div>

                            {Object.keys(office.socialLinks).length > 0 && (
                                <div className="pt-4 border-t border-stone-100 flex flex-wrap gap-2">
                                    {Object.entries(office.socialLinks).map(([network, url]) => (
                                        <a
                                            key={network}
                                            href={url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-100 text-stone-700 text-xs font-medium uppercase hover:bg-amber-700 hover:text-white transition-colors"
                                        >
                                            {network}
                                            <ExternalLink className="w-3.5 h-3.5" />
                                        </a>
                                    ))}
                                </div>
                            )}

                            {office.latitude !== null && office.longitude !== null && (
                                <div className="text-xs text-stone-400">
                                    Координаты: {office.latitude}, {office.longitude}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}