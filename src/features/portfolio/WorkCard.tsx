import { ArrowRight, Calendar, ImageOff, MapPin } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { WorkListItemDto } from './portfolio.types';

export function formatRuDate(dateStr: string | null): string | null {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) return dateStr;
    return new Intl.DateTimeFormat('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(date);
}

export function WorkCard({ work }: { work: WorkListItemDto }) {
    const [imageBroken, setImageBroken] = useState(false);
    const formattedDate = formatRuDate(work.completedDate);

    return (
        <Link
            to={`/works/${work.slug}`}
            className="group bg-white rounded-2xl border border-stone-200 overflow-hidden hover:border-amber-600 hover:shadow-md transition-all flex flex-col"
        >
            <div className="relative aspect-[4/3] bg-stone-100 overflow-hidden">
                {work.mainImageUrl && !imageBroken ? (
                    <img
                        src={work.mainImageUrl}
                        alt={work.title}
                        onError={() => setImageBroken(true)}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-stone-400 gap-2">
                        <ImageOff className="w-8 h-8" />
                        <span className="text-xs">Нет фото</span>
                    </div>
                )}
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                    <div className="text-xs font-medium text-amber-700 mb-1">{work.directionName}</div>
                    <h3 className="text-lg font-semibold text-stone-900 group-hover:text-amber-700 transition-colors">
                        {work.title}
                    </h3>

                    <div className="mt-2.5 space-y-1 text-xs text-stone-500">
                        {work.location && (
                            <div className="inline-flex items-center gap-1.5 mr-4">
                                <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                                {work.location}
                            </div>
                        )}
                        {formattedDate && (
                            <div className="inline-flex items-center gap-1.5">
                                <Calendar className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                                {formattedDate}
                            </div>
                        )}
                    </div>
                </div>

                <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                    <span className="text-xs text-stone-500">Реализованный проект</span>
                    <span className="inline-flex items-center gap-1 text-sm font-medium text-amber-700">
            Смотреть
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </span>
                </div>
            </div>
        </Link>
    );
}