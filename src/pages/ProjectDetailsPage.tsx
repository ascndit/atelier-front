import { AlertCircle, ArrowLeft, Clock, ImageOff, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { formatPrice } from '../features/catalog/ProjectCard';
import { useProjectBySlug } from '../features/catalog/useProjects';

export function ProjectDetailsPage() {
    const { slug } = useParams<{ slug: string }>();
    const { data: project, isLoading, isError } = useProjectBySlug(slug);
    const [activeImageUrl, setActiveImageUrl] = useState<string | null>(null);
    const [brokenUrls, setBrokenUrls] = useState<Record<string, boolean>>({});

    useEffect(() => {
        if (project?.images.length) {
            setActiveImageUrl(project.images[0].imageUrl);
        } else {
            setActiveImageUrl(null);
        }
    }, [project]);

    if (isLoading) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-10 space-y-6">
                <div className="h-6 w-48 bg-stone-200 rounded animate-pulse" />
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="aspect-[4/3] bg-stone-200 rounded-2xl animate-pulse" />
                    <div className="h-80 bg-stone-200 rounded-2xl animate-pulse" />
                </div>
            </div>
        );
    }

    if (isError || !project) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-12 space-y-4">
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-2 text-red-700 text-sm">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    Проект не найден или был снят с публикации.
                </div>
                <Link
                    to="/catalog"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-700 hover:underline"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Вернуться в каталог
                </Link>
            </div>
        );
    }

    const currentImage = activeImageUrl ?? project.images[0]?.imageUrl ?? null;

    return (
        <div className="max-w-7xl mx-auto px-4 py-10 space-y-10">
            {/* Хлебные крошки */}
            <nav className="flex flex-wrap items-center gap-2 text-sm text-stone-500">
                <Link to="/catalog" className="hover:text-amber-700">
                    Каталог
                </Link>
                <span>/</span>
                <Link
                    to={`/catalog?directionSlug=${project.directionSlug}`}
                    className="hover:text-amber-700"
                >
                    {project.directionName}
                </Link>
                <span>/</span>
                <Link
                    to={`/catalog?directionSlug=${project.directionSlug}&categorySlug=${project.categorySlug}`}
                    className="hover:text-amber-700"
                >
                    {project.categoryName}
                </Link>
                <span>/</span>
                <span className="text-stone-900 font-medium">{project.title}</span>
            </nav>

            {/* Верхний блок: галерея + параметры */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                {/* Галерея */}
                <div className="space-y-3">
                    <div className="relative aspect-[4/3] rounded-2xl bg-stone-100 border border-stone-200 overflow-hidden">
                        {currentImage && !brokenUrls[currentImage] ? (
                            <img
                                src={currentImage}
                                alt={project.title}
                                onError={() =>
                                    setBrokenUrls((prev) => ({ ...prev, [currentImage]: true }))
                                }
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-stone-400 gap-2">
                                <ImageOff className="w-10 h-10" />
                                <span className="text-sm">Изображение недоступно</span>
                            </div>
                        )}

                        {project.isFeatured && (
                            <span className="absolute top-4 left-4 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-700 text-white text-xs font-medium">
                <Sparkles className="w-3.5 h-3.5" />
                Популярный проект
              </span>
                        )}
                    </div>

                    {project.images.length > 1 && (
                        <div className="grid grid-cols-4 gap-3">
                            {project.images.map((img) => {
                                const isSelected = img.imageUrl === currentImage;
                                return (
                                    <button
                                        key={img.id}
                                        type="button"
                                        onClick={() => setActiveImageUrl(img.imageUrl)}
                                        className={`aspect-[4/3] rounded-xl overflow-hidden border-2 bg-stone-100 cursor-pointer transition-all ${
                                            isSelected ? 'border-amber-700' : 'border-transparent hover:border-stone-300'
                                        }`}
                                    >
                                        {!brokenUrls[img.imageUrl] ? (
                                            <img
                                                src={img.imageUrl}
                                                alt={img.altText || project.title}
                                                onError={() =>
                                                    setBrokenUrls((prev) => ({ ...prev, [img.imageUrl]: true }))
                                                }
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-stone-400">
                                                <ImageOff className="w-5 h-5" />
                                            </div>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Информация и заказ */}
                <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 space-y-6">
                    <div>
                        <div className="text-xs font-medium text-amber-700 uppercase tracking-wider mb-1">
                            {project.directionName} · {project.categoryName}
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
                            {project.title}
                        </h1>
                        {project.shortDescription && (
                            <p className="text-stone-600 mt-3 leading-relaxed">{project.shortDescription}</p>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-6 py-4 border-y border-stone-100">
                        <div>
                            <div className="text-xs text-stone-500">Ориентировочная стоимость</div>
                            <div className="text-2xl font-bold text-stone-900">
                                {formatPrice(project.priceFrom)}
                            </div>
                        </div>

                        {project.productionDays !== null && (
                            <div>
                                <div className="text-xs text-stone-500">Срок изготовления</div>
                                <div className="inline-flex items-center gap-1.5 text-lg font-semibold text-stone-800">
                                    <Clock className="w-5 h-5 text-amber-700" />
                                    от {project.productionDays} дней
                                </div>
                            </div>
                        )}
                    </div>

                    {project.description && (
                        <div className="space-y-2">
                            <h2 className="text-sm font-semibold text-stone-900 uppercase tracking-wider">
                                Описание
                            </h2>
                            <p className="text-sm text-stone-600 leading-relaxed whitespace-pre-line">
                                {project.description}
                            </p>
                        </div>
                    )}

                    {/* На Этапе 4 заменим эту кнопку на реальную форму заявки с projectId */}
                    <div className="pt-2">
                        <Link
                            to={`/contacts?projectId=${project.id}`}
                            className="w-full inline-flex items-center justify-center px-6 py-3 rounded-xl bg-amber-700 text-white font-medium hover:bg-amber-800 transition-colors"
                        >
                            Рассчитать этот проект под мои размеры
                        </Link>
                    </div>
                </div>
            </div>

            {/* Характеристики */}
            {project.characteristics.length > 0 && (
                <section className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 space-y-4">
                    <h2 className="text-xl font-semibold text-stone-900">Характеристики</h2>
                    <div className="divide-y divide-stone-100">
                        {project.characteristics.map((char, idx) => (
                            <div
                                key={`${char.name}-${idx}`}
                                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-sm"
                            >
                                <span className="text-stone-500">{char.name}</span>
                                <span className="font-medium text-stone-900">
                  {char.value}
                                    {char.unit ? ` ${char.unit}` : ''}
                </span>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}