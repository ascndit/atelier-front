import { AlertCircle, ArrowRight, BookOpen, Calendar, ImageOff } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDirections } from '../features/catalog/useDirections';
import { useArticles } from '../features/content/useArticles';
import { formatRuDate } from '../features/portfolio/WorkCard';

export function ArticlesPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const directionSlug = searchParams.get('directionSlug') || undefined;
    const [brokenUrls, setBrokenUrls] = useState<Record<number, boolean>>({});

    const { data: directions = [] } = useDirections();
    const { data: articles, isLoading, isError } = useArticles(directionSlug);

    return (
        <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-stone-900 tracking-tight">Полезные статьи</h1>
                <p className="text-stone-600 mt-1">
                    Советы по выбору материалов, уходу за мебелью и подготовке к замерам.
                </p>
            </div>

            <div className="flex flex-wrap gap-2">
                <button
                    type="button"
                    onClick={() => setSearchParams({})}
                    className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                        !directionSlug
                            ? 'bg-stone-900 text-white'
                            : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
                    }`}
                >
                    Все темы
                </button>
                {directions.map((dir) => (
                    <button
                        key={dir.id}
                        type="button"
                        onClick={() => setSearchParams({ directionSlug: dir.slug })}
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
                    Не удалось загрузить статьи.
                </div>
            )}

            {articles && articles.length === 0 && (
                <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center space-y-2">
                    <BookOpen className="w-10 h-10 text-stone-400 mx-auto" />
                    <div className="font-medium text-stone-900">Статей по выбранной теме пока нет</div>
                </div>
            )}

            {articles && articles.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {articles.map((article) => {
                        const published = formatRuDate(article.publishedAt);
                        return (
                            <Link
                                key={article.id}
                                to={`/articles/${article.slug}`}
                                className="group bg-white rounded-2xl border border-stone-200 overflow-hidden hover:border-amber-600 hover:shadow-md transition-all flex flex-col"
                            >
                                <div className="aspect-[16/10] bg-stone-100 overflow-hidden">
                                    {article.coverImageUrl && !brokenUrls[article.id] ? (
                                        <img
                                            src={article.coverImageUrl}
                                            alt={article.title}
                                            onError={() => setBrokenUrls((p) => ({ ...p, [article.id]: true }))}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-stone-400">
                                            <ImageOff className="w-8 h-8" />
                                        </div>
                                    )}
                                </div>

                                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                                    <div>
                                        <div className="flex items-center justify-between gap-2 text-xs mb-2">
                                            {article.directionName && (
                                                <span className="font-medium text-amber-700">{article.directionName}</span>
                                            )}
                                            {published && (
                                                <span className="inline-flex items-center gap-1 text-stone-400">
                          <Calendar className="w-3.5 h-3.5" />
                                                    {published}
                        </span>
                                            )}
                                        </div>
                                        <h2 className="text-lg font-semibold text-stone-900 group-hover:text-amber-700 transition-colors">
                                            {article.title}
                                        </h2>
                                        {article.excerpt && (
                                            <p className="text-sm text-stone-600 mt-2 line-clamp-3">{article.excerpt}</p>
                                        )}
                                    </div>

                                    <span className="inline-flex items-center gap-1 text-sm font-medium text-amber-700">
                    Читать статью
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            )}
        </div>
    );
}