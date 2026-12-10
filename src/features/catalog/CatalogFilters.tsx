import { Sparkles, X } from 'lucide-react';
import { useCategoriesByDirection } from './useCategories';
import { useDirections } from './useDirections';

interface CatalogFiltersProps {
    directionSlug?: string;
    categorySlug?: string;
    featuredOnly: boolean;
    onSelectDirection: (slug?: string) => void;
    onSelectCategory: (slug?: string) => void;
    onToggleFeatured: (value: boolean) => void;
    onReset: () => void;
}

export function CatalogFilters({
                                   directionSlug,
                                   categorySlug,
                                   featuredOnly,
                                   onSelectDirection,
                                   onSelectCategory,
                                   onToggleFeatured,
                                   onReset,
                               }: CatalogFiltersProps) {
    const { data: directions = [] } = useDirections();
    const { data: categories = [], isLoading: categoriesLoading } =
        useCategoriesByDirection(directionSlug);

    const hasActiveFilters = Boolean(directionSlug || categorySlug || featuredOnly);

    return (
        <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-4">
            {/* Направления */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => onSelectDirection(undefined)}
                        className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                            !directionSlug
                                ? 'bg-stone-900 text-white'
                                : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                        }`}
                    >
                        Все направления
                    </button>

                    {directions.map((dir) => (
                        <button
                            key={dir.id}
                            type="button"
                            onClick={() => onSelectDirection(dir.slug)}
                            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                                directionSlug === dir.slug
                                    ? 'bg-amber-700 text-white'
                                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                            }`}
                        >
                            {dir.name}
                        </button>
                    ))}
                </div>

                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => onToggleFeatured(!featuredOnly)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium border transition-colors cursor-pointer ${
                            featuredOnly
                                ? 'bg-amber-50 border-amber-600 text-amber-800'
                                : 'bg-white border-stone-200 text-stone-700 hover:border-stone-300'
                        }`}
                    >
                        <Sparkles className="w-4 h-4" />
                        Только популярные
                    </button>

                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={onReset}
                            className="inline-flex items-center gap-1 text-sm text-stone-500 hover:text-stone-900 cursor-pointer"
                        >
                            <X className="w-4 h-4" />
                            Сбросить
                        </button>
                    )}
                </div>
            </div>

            {/* Категории выбранного направления */}
            {directionSlug && (
                <div className="pt-3 border-t border-stone-100">
                    <div className="text-xs font-medium text-stone-500 uppercase tracking-wider mb-2">
                        Категории
                    </div>

                    {categoriesLoading ? (
                        <div className="text-sm text-stone-500">Загрузка категорий...</div>
                    ) : categories.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={() => onSelectCategory(undefined)}
                                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                                    !categorySlug
                                        ? 'bg-stone-900 text-white'
                                        : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                                }`}
                            >
                                Все категории
                            </button>

                            {categories.map((cat) => (
                                <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() => onSelectCategory(cat.slug)}
                                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                                        categorySlug === cat.slug
                                            ? 'bg-amber-700 text-white'
                                            : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                                    }`}
                                >
                                    {cat.name} ({cat.projectsCount})
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div className="text-sm text-stone-500">В этом направлении пока нет категорий.</div>
                    )}
                </div>
            )}
        </div>
    );
}