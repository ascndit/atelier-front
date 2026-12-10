import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    Calendar,
    ImageOff,
    MapPin,
    Quote,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { formatRuDate } from '../features/portfolio/WorkCard';
import { useWorkBySlug } from '../features/portfolio/useWorks';

export function WorkDetailsPage() {
    const { slug } = useParams<{ slug: string }>();
    const { data: work, isLoading, isError } = useWorkBySlug(slug);
    const [activeImageUrl, setActiveImageUrl] = useState<string | null>(null);
    const [brokenUrls, setBrokenUrls] = useState<Record<string, boolean>>({});

    useEffect(() => {
        if (work?.images.length) {
            setActiveImageUrl(work.images[0].imageUrl);
        } else {
            setActiveImageUrl(null);
        }
    }, [work]);

    if (isLoading) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-10 space-y-6">
                <div className="h-6 w-48 bg-stone-200 rounded animate-pulse" />
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="aspect-[4/3] bg-stone-200 rounded-2xl animate-pulse" />
                    <div className="h-72 bg-stone-200 rounded-2xl animate-pulse" />
                </div>
            </div>
        );
    }

    if (isError || !work) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-12 space-y-4">
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-2 text-red-700 text-sm">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    Работа не найдена.
                </div>
                <Link
                    to="/works"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-700 hover:underline"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Вернуться в портфолио
                </Link>
            </div>
        );
    }

    const currentImage = activeImageUrl ?? work.images[0]?.imageUrl ?? null;
    const formattedDate = formatRuDate(work.completedDate);

    return (
        <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
            <nav className="flex flex-wrap items-center gap-2 text-sm text-stone-500">
                <Link to="/works" className="hover:text-amber-700">
                    Портфолио
                </Link>
                <span>/</span>
                <Link to={`/works?directionSlug=${work.directionSlug}`} className="hover:text-amber-700">
                    {work.directionName}
                </Link>
                <span>/</span>
                <span className="text-stone-900 font-medium">{work.title}</span>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                {/* Галерея */}
                <div className="space-y-3">
                    <div className="aspect-[4/3] rounded-2xl bg-stone-100 border border-stone-200 overflow-hidden">
                        {currentImage && !brokenUrls[currentImage] ? (
                            <img
                                src={currentImage}
                                alt={work.title}
                                onError={() => setBrokenUrls((p) => ({ ...p, [currentImage]: true }))}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-stone-400 gap-2">
                                <ImageOff className="w-10 h-10" />
                                <span className="text-sm">Изображение недоступно</span>
                            </div>
                        )}
                    </div>

                    {work.images.length > 1 && (
                        <div className="grid grid-cols-4 gap-3">
                            {work.images.map((img) => (
                                <button
                                    key={img.id}
                                    type="button"
                                    onClick={() => setActiveImageUrl(img.imageUrl)}
                                    className={`aspect-[4/3] rounded-xl overflow-hidden border-2 bg-stone-100 cursor-pointer ${
                                        img.imageUrl === currentImage
                                            ? 'border-amber-700'
                                            : 'border-transparent hover:border-stone-300'
                                    }`}
                                >
                                    {!brokenUrls[img.imageUrl] ? (
                                        <img
                                            src={img.imageUrl}
                                            alt={img.altText || work.title}
                                            onError={() => setBrokenUrls((p) => ({ ...p, [img.imageUrl]: true }))}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-stone-400">
                                            <ImageOff className="w-5 h-5" />
                                        </div>
                                    )}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Описание, отзыв и ссылка на типовой проект */}
                <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 space-y-6">
                    <div>
                        <div className="text-xs font-medium text-amber-700 uppercase tracking-wider mb-1">
                            {work.directionName}
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
                            {work.title}
                        </h1>

                        <div className="flex flex-wrap gap-4 mt-3 text-sm text-stone-500">
                            {work.location && (
                                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-amber-700" />
                                    {work.location}
                </span>
                            )}
                            {formattedDate && (
                                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-amber-700" />
                                    {formattedDate}
                </span>
                            )}
                        </div>
                    </div>

                    {work.description && (
                        <p className="text-sm text-stone-600 leading-relaxed whitespace-pre-line">
                            {work.description}
                        </p>
                    )}

                    {work.clientReview && (
                        <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-5 space-y-2">
                            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-800">
                                <Quote className="w-4 h-4" />
                                Отзыв заказчика
                            </div>
                            <p className="text-sm text-stone-800 italic leading-relaxed">
                                «{work.clientReview}»
                            </p>
                        </div>
                    )}

                    {work.projectSlug && work.projectTitle && (
                        <div className="pt-4 border-t border-stone-100">
                            <div className="text-xs text-stone-500 mb-2">Выполнено на базе типового проекта</div>
                            <Link
                                to={`/projects/${work.projectSlug}`}
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-stone-900 text-white text-sm font-medium hover:bg-amber-700 transition-colors"
                            >
                                {work.projectTitle}
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}