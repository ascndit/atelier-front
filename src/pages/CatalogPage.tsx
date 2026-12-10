import { AlertCircle, Layers } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { CatalogFilters } from '../features/catalog/CatalogFilters';
import { ProjectCard } from '../features/catalog/ProjectCard';
import { useProjects } from '../features/catalog/useProjects';

export function CatalogPage() {
    const [searchParams, setSearchParams] = useSearchParams();

    const directionSlug = searchParams.get('directionSlug') || undefined;
    const categorySlug = searchParams.get('categorySlug') || undefined;
    const featuredOnly = searchParams.get('featuredOnly') === 'true';

    const { data: projects, isLoading, isError } = useProjects({
        directionSlug,
        categorySlug,
        featuredOnly,
    });

    const updateParams = (updates: {
        directionSlug?: string;
        categorySlug?: string;
        featuredOnly?: boolean;
    }) => {
        const next = new URLSearchParams();
        if (updates.directionSlug) next.set('directionSlug', updates.directionSlug);
        if (updates.categorySlug) next.set('categorySlug', updates.categorySlug);
        if (updates.featuredOnly) next.set('featuredOnly', 'true');
        setSearchParams(next);
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-stone-900 tracking-tight">Каталог проектов</h1>
                <p className="text-stone-600 mt-1">
                    Типовые решения с расчётом под ваши размеры, материалы и фурнитуру.
                </p>
            </div>

            <CatalogFilters
                directionSlug={directionSlug}
                categorySlug={categorySlug}
                featuredOnly={featuredOnly}
                onSelectDirection={(slug) =>
                    updateParams({ directionSlug: slug, categorySlug: undefined, featuredOnly })
                }
                onSelectCategory={(slug) =>
                    updateParams({ directionSlug, categorySlug: slug, featuredOnly })
                }
                onToggleFeatured={(value) =>
                    updateParams({ directionSlug, categorySlug, featuredOnly: value })
                }
                onReset={() => setSearchParams({})}
            />

            {isLoading && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map((i) => (
                        <div
                            key={i}
                            className="h-80 rounded-2xl bg-stone-200/70 animate-pulse border border-stone-200"
                        />
                    ))}
                </div>
            )}

            {isError && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-2 text-red-700 text-sm">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    Не удалось загрузить проекты каталога. Проверьте, запущен ли API.
                </div>
            )}

            {projects && projects.length === 0 && (
                <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center space-y-2">
                    <Layers className="w-10 h-10 text-stone-400 mx-auto" />
                    <div className="font-medium text-stone-900">По выбранным фильтрам проектов нет</div>
                    <p className="text-sm text-stone-500">
                        Попробуйте выбрать другую категорию или сбросить фильтры.
                    </p>
                </div>
            )}

            {projects && projects.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {projects.map((project) => (
                        <ProjectCard key={project.id} project={project} />
                    ))}
                </div>
            )}
        </div>
    );
}