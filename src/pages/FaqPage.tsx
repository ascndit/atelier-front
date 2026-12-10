import { AlertCircle, ChevronDown, HelpCircle } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDirections } from '../features/catalog/useDirections';
import { useFaq } from '../features/content/useFaq';

export function FaqPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const directionSlug = searchParams.get('directionSlug') || undefined;
    const [openId, setOpenId] = useState<number | null>(null);

    const { data: directions = [] } = useDirections();
    const { data: items, isLoading, isError } = useFaq(directionSlug);

    return (
        <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-stone-900 tracking-tight">Частые вопросы</h1>
                <p className="text-stone-600 mt-1">
                    Ответы по срокам производства, замеру, доставке, монтажу и гарантии.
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
                    Все вопросы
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
                <div className="space-y-3">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="h-16 rounded-xl bg-stone-200/70 animate-pulse" />
                    ))}
                </div>
            )}

            {isError && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-2 text-red-700 text-sm">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    Не удалось загрузить список вопросов.
                </div>
            )}

            {items && items.length === 0 && (
                <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center space-y-2">
                    <HelpCircle className="w-10 h-10 text-stone-400 mx-auto" />
                    <div className="font-medium text-stone-900">Вопросов по этому разделу пока нет</div>
                </div>
            )}

            {items && items.length > 0 && (
                <div className="space-y-3">
                    {items.map((item) => {
                        const isOpen = openId === item.id;
                        return (
                            <div
                                key={item.id}
                                className="bg-white rounded-xl border border-stone-200 overflow-hidden"
                            >
                                <button
                                    type="button"
                                    onClick={() => setOpenId(isOpen ? null : item.id)}
                                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-stone-50 transition-colors"
                                >
                                    <div>
                                        {item.directionName && (
                                            <div className="text-xs font-medium text-amber-700 mb-0.5">
                                                {item.directionName}
                                            </div>
                                        )}
                                        <span className="font-medium text-stone-900">{item.question}</span>
                                    </div>
                                    <ChevronDown
                                        className={`w-5 h-5 text-stone-400 shrink-0 transition-transform ${
                                            isOpen ? 'rotate-180 text-amber-700' : ''
                                        }`}
                                    />
                                </button>
                                {isOpen && (
                                    <div className="px-6 pb-5 pt-1 text-sm text-stone-600 leading-relaxed border-t border-stone-100 whitespace-pre-line">
                                        {item.answer}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}