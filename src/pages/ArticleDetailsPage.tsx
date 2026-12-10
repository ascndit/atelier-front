import { AlertCircle, ArrowLeft, Calendar, User } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useArticleBySlug } from '../features/content/useArticles';
import { formatRuDate } from '../features/portfolio/WorkCard';

export function ArticleDetailsPage() {
    const { slug } = useParams<{ slug: string }>();
    const { data: article, isLoading, isError } = useArticleBySlug(slug);
    const [imageBroken, setImageBroken] = useState(false);

    if (isLoading) {
        return (
            <div className="max-w-3xl mx-auto px-4 py-10 space-y-4">
                <div className="h-8 w-3/4 bg-stone-200 rounded animate-pulse" />
                <div className="h-64 bg-stone-200 rounded-2xl animate-pulse" />
                <div className="h-40 bg-stone-200 rounded-xl animate-pulse" />
            </div>
        );
    }

    if (isError || !article) {
        return (
            <div className="max-w-3xl mx-auto px-4 py-12 space-y-4">
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-2 text-red-700 text-sm">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    Статья не найдена.
                </div>
                <Link
                    to="/articles"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-700 hover:underline"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Все статьи
                </Link>
            </div>
        );
    }

    const published = formatRuDate(article.publishedAt);

    return (
        <article className="max-w-3xl mx-auto px-4 py-10 space-y-6">
            <Link
                to="/articles"
                className="inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-amber-700"
            >
                <ArrowLeft className="w-4 h-4" />
                Назад к статьям
            </Link>

            <header className="space-y-3">
                {article.directionName && (
                    <div className="text-xs font-medium text-amber-700 uppercase tracking-wider">
                        {article.directionName}
                    </div>
                )}
                <h1 className="text-3xl sm:text-4xl font-bold text-stone-900 tracking-tight">
                    {article.title}
                </h1>
                <div className="flex flex-wrap items-center gap-4 text-sm text-stone-500">
                    {published && (
                        <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
                            {published}
            </span>
                    )}
                    {article.authorName && (
                        <span className="inline-flex items-center gap-1.5">
              <User className="w-4 h-4" />
                            {article.authorName}
            </span>
                    )}
                </div>
            </header>

            {article.coverImageUrl && !imageBroken && (
                <div className="aspect-[16/9] rounded-2xl overflow-hidden bg-stone-100 border border-stone-200">
                    <img
                        src={article.coverImageUrl}
                        alt={article.title}
                        onError={() => setImageBroken(true)}
                        className="w-full h-full object-cover"
                    />
                </div>
            )}

            <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8">
                {article.excerpt && (
                    <p className="text-base font-medium text-stone-700 pb-5 mb-5 border-b border-stone-100">
                        {article.excerpt}
                    </p>
                )}
                <div className="text-stone-700 leading-relaxed whitespace-pre-line">{article.content}</div>
            </div>
        </article>
    );
}