import { ArrowRight, Clock, ImageOff, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { ProjectListItemDto } from './catalog.types';

export function formatPrice(price: number | null): string {
    if (price === null) return 'По запросу';
    return `от ${new Intl.NumberFormat('ru-RU').format(price)} ₽`;
}

export function ProjectCard({ project }: { project: ProjectListItemDto }) {
    const [imageBroken, setImageBroken] = useState(false);

    return (
        <Link
            to={`/projects/${project.slug}`}
            className="group bg-white rounded-2xl border border-stone-200 overflow-hidden hover:border-amber-600 hover:shadow-md transition-all flex flex-col"
        >
            <div className="relative aspect-[4/3] bg-stone-100 overflow-hidden">
                {project.mainImageUrl && !imageBroken ? (
                    <img
                        src={project.mainImageUrl}
                        alt={project.title}
                        onError={() => setImageBroken(true)}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-stone-400 gap-2">
                        <ImageOff className="w-8 h-8" />
                        <span className="text-xs">Нет фото</span>
                    </div>
                )}

                {project.isFeatured && (
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-700 text-white text-xs font-medium shadow-sm">
            <Sparkles className="w-3 h-3" />
            Хит
          </span>
                )}
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                    <div className="text-xs font-medium text-amber-700 mb-1">
                        {project.directionName} · {project.categoryName}
                    </div>
                    <h3 className="text-lg font-semibold text-stone-900 group-hover:text-amber-700 transition-colors">
                        {project.title}
                    </h3>
                    {project.shortDescription && (
                        <p className="text-sm text-stone-600 mt-1.5 line-clamp-2">
                            {project.shortDescription}
                        </p>
                    )}
                </div>

                <div className="pt-3 border-t border-stone-100 flex items-end justify-between gap-2">
                    <div>
                        <div className="text-base font-bold text-stone-900">
                            {formatPrice(project.priceFrom)}
                        </div>
                        {project.productionDays !== null && (
                            <div className="inline-flex items-center gap-1 text-xs text-stone-500 mt-0.5">
                                <Clock className="w-3.5 h-3.5" />
                                от {project.productionDays} дн.
                            </div>
                        )}
                    </div>

                    <span className="inline-flex items-center gap-1 text-sm font-medium text-amber-700">
            Подробнее
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </span>
                </div>
            </div>
        </Link>
    );
}