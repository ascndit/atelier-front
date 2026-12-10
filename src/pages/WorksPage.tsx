import { AlertCircle, Camera } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useDirections } from '../features/catalog/useDirections';
import { WorkCard } from '../features/portfolio/WorkCard';
import { useWorks } from '../features/portfolio/useWorks';

export function WorksPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const directionSlug = searchParams.get('directionSlug') || undefined;

    const { data: directions = [] } = useDirections();
    const { data: works, isLoading, isError } = useWorks(directionSlug);

    const selectDirection = (slug?: string) => {
        if (slug) {
            setSearchParams({ directionSlug: slug });
        } else {
            setSearchParams({});
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-stone-900 tracking-tight">Портфолио работ</h1>
                <p className="text-stone-600 mt-1">
                    Реализованные заказы наших клиентов с фотографиями и отзывами.
                </p>
            </div>

            {/* Фильтр по направлениям */}
            <div className="flex flex-wrap gap-2">
                <button
                    type="button"
                    onClick={() => selectDirection(undefined)}
                    className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                        !directionSlug
                            ? 'bg-stone-900 text-white'
                            : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
                    }`}
                >
                    Все работы
                </button>
                {directions.map((dir) => (
                    <button
                        key={dir.id}
                        type="button"
                        onClick={() => selectDirection(dir.slug)}
                        className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                            directionSlug === dir.slug
                                ? 'bg-amber-700 text-white'
                                : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
                        }`}
                    >
                        {dir.name}
                    </button>
                ))}
            </div>

            {isLoading && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-80 rounded-2xl bg-stone-200/70 animate-pulse" />
                    ))}
                </div>
            )}

            {isError && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-2 text-red-700 text-sm">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    Не удалось загрузить портфолио.
                </div>
            )}

            {works && works.length === 0 && (
                <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center space-y-2">
                    <Camera className="w-10 h-10 text-stone-400 mx-auto" />
                    <div className="font-medium text-stone-900">В этом направлении пока нет работ</div>
                </div>
            )}

            {works && works.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {works.map((work) => (
                        <WorkCard key={work.id} work={work} />
                    ))}
                </div>
            )}
        </div>
    );
}