import { AlertCircle, Loader2, Plus, Save, Trash2, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { extractApiError } from '../../../abstraction/apiClient';
import { slugify } from '../../../abstraction/slugify';
import type { DirectionDto } from '../../catalog/catalog.types';
import type {
    ArticleDetailsDto,
    ContentBlockDto,
    FaqDto,
    SiteContactDto,
} from '../../content/content.types';
import { useArticleBySlug } from '../../content/useArticles';
import {
    useSaveArticle,
    useSaveContact,
    useSaveContentBlock,
    useSaveFaq,
} from './useAdminContent';

/* ========================= 1. Статья ========================= */

export function ArticleFormModal({
                                     directions,
                                     editingSlug,
                                     onClose,
                                 }: {
    directions: DirectionDto[];
    editingSlug?: string;
    onClose: () => void;
}) {
    const { data: article, isLoading } = useArticleBySlug(editingSlug);

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-xs p-4"
            onClick={onClose}
        >
            <div
                className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-white rounded-2xl border border-stone-200 shadow-xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between shrink-0">
                    <h2 className="font-semibold text-stone-900">
                        {editingSlug ? 'Редактирование статьи' : 'Новая статья блога'}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-stone-400 hover:bg-stone-100 cursor-pointer"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {editingSlug && isLoading ? (
                    <div className="p-12 flex items-center justify-center gap-2 text-sm text-stone-500">
                        <Loader2 className="w-5 h-5 animate-spin text-amber-700" />
                        Загрузка статьи...
                    </div>
                ) : (
                    <ArticleFormInner
                        directions={directions}
                        initialArticle={editingSlug ? article : undefined}
                        onClose={onClose}
                    />
                )}
            </div>
        </div>
    );
}

function ArticleFormInner({
                              directions,
                              initialArticle,
                              onClose,
                          }: {
    directions: DirectionDto[];
    initialArticle?: ArticleDetailsDto;
    onClose: () => void;
}) {
    const saveMutation = useSaveArticle();
    const initialDirection = directions.find(
        (d) => d.slug === initialArticle?.directionSlug || d.name === initialArticle?.directionName,
    );

    const [directionId, setDirectionId] = useState(initialDirection ? String(initialDirection.id) : '');
    const [title, setTitle] = useState(initialArticle?.title ?? '');
    const [slug, setSlug] = useState(initialArticle?.slug ?? '');
    const [slugTouched, setSlugTouched] = useState(Boolean(initialArticle));
    const [excerpt, setExcerpt] = useState(initialArticle?.excerpt ?? '');
    const [content, setContent] = useState(initialArticle?.content ?? '');
    const [coverImageUrl, setCoverImageUrl] = useState(initialArticle?.coverImageUrl ?? '');
    const [isPublished, setIsPublished] = useState(true);
    const [formError, setFormError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    const handleTitleChange = (value: string) => {
        setTitle(value);
        if (!slugTouched) setSlug(slugify(value));
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setFormError(null);
        setFieldErrors({});
        try {
            await saveMutation.mutateAsync({
                id: initialArticle?.id,
                payload: {
                    directionId: directionId ? Number(directionId) : null,
                    title: title.trim(),
                    slug: slug.trim(),
                    excerpt: excerpt.trim() || null,
                    content: content.trim(),
                    coverImageUrl: coverImageUrl.trim() || null,
                    isPublished,
                },
            });
            onClose();
        } catch (error) {
            const parsed = extractApiError(error);
            setFieldErrors(parsed.fieldErrors);
            if (Object.keys(parsed.fieldErrors).length === 0) setFormError(parsed.message);
        }
    };

    return (
        <form onSubmit={handleSubmit} noValidate className="p-6 overflow-y-auto space-y-4">
            {formError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {formError}
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Заголовок *</label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => handleTitleChange(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-amber-700"
                    />
                    {fieldErrors.title && <p className="mt-1 text-xs text-red-600">{fieldErrors.title}</p>}
                </div>

                <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">URL Slug *</label>
                    <input
                        type="text"
                        value={slug}
                        onChange={(e) => {
                            setSlugTouched(true);
                            setSlug(e.target.value);
                        }}
                        className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm font-mono focus:outline-none focus:border-amber-700"
                    />
                    {fieldErrors.slug && <p className="mt-1 text-xs text-red-600">{fieldErrors.slug}</p>}
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Направление</label>
                    <select
                        value={directionId}
                        onChange={(e) => setDirectionId(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm bg-white focus:outline-none focus:border-amber-700"
                    >
                        <option value="">Общая статья</option>
                        {directions.map((d) => (
                            <option key={d.id} value={d.id}>
                                {d.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">URL обложки</label>
                    <input
                        type="text"
                        value={coverImageUrl}
                        onChange={(e) => setCoverImageUrl(e.target.value)}
                        placeholder="https://..."
                        className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-amber-700"
                    />
                </div>
            </div>

            <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Краткий анонс</label>
                <input
                    type="text"
                    value={excerpt}
                    onChange={(e) => setExcerpt(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-amber-700"
                />
            </div>

            <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Текст статьи *</label>
                <textarea
                    rows={7}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-amber-700"
                />
                {fieldErrors.content && <p className="mt-1 text-xs text-red-600">{fieldErrors.content}</p>}
            </div>

            <label className="inline-flex items-center gap-2 text-sm text-stone-700 cursor-pointer">
                <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                    className="rounded border-stone-300 text-amber-700"
                />
                Опубликовано
            </label>

            <div className="flex justify-end gap-3 pt-3 border-t border-stone-100">
                <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 text-sm font-medium hover:bg-stone-50 cursor-pointer"
                >
                    Отмена
                </button>
                <button
                    type="submit"
                    disabled={saveMutation.isPending}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-amber-700 text-white text-sm font-medium hover:bg-amber-800 disabled:opacity-60 cursor-pointer"
                >
                    {saveMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Сохранить
                </button>
            </div>
        </form>
    );
}

/* ========================= 2. FAQ ========================= */

export function FaqFormModal({
                                 directions,
                                 faq,
                                 onClose,
                             }: {
    directions: DirectionDto[];
    faq?: FaqDto;
    onClose: () => void;
}) {
    const saveMutation = useSaveFaq();
    const [directionId, setDirectionId] = useState(faq?.directionId ? String(faq.directionId) : '');
    const [question, setQuestion] = useState(faq?.question ?? '');
    const [answer, setAnswer] = useState(faq?.answer ?? '');
    const [sortOrder, setSortOrder] = useState(String(faq?.sortOrder ?? 0));
    const [isActive, setIsActive] = useState(true);
    const [formError, setFormError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setFormError(null);
        setFieldErrors({});
        try {
            await saveMutation.mutateAsync({
                id: faq?.id,
                payload: {
                    directionId: directionId ? Number(directionId) : null,
                    question: question.trim(),
                    answer: answer.trim(),
                    sortOrder: Number(sortOrder) || 0,
                    isActive,
                },
            });
            onClose();
        } catch (error) {
            const parsed = extractApiError(error);
            setFieldErrors(parsed.fieldErrors);
            if (Object.keys(parsed.fieldErrors).length === 0) setFormError(parsed.message);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-xs p-4"
            onClick={onClose}
        >
            <div
                className="w-full max-w-lg bg-white rounded-2xl border border-stone-200 shadow-xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
                    <h2 className="font-semibold text-stone-900">
                        {faq ? 'Редактирование вопроса FAQ' : 'Новый вопрос FAQ'}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-stone-400 hover:bg-stone-100 cursor-pointer"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
                    {formError && (
                        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            {formError}
                        </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="sm:col-span-2">
                            <label className="block text-xs font-medium text-stone-700 mb-1">Направление</label>
                            <select
                                value={directionId}
                                onChange={(e) => setDirectionId(e.target.value)}
                                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm bg-white focus:outline-none focus:border-amber-700"
                            >
                                <option value="">Общий вопрос</option>
                                {directions.map((d) => (
                                    <option key={d.id} value={d.id}>
                                        {d.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-stone-700 mb-1">Порядок</label>
                            <input
                                type="number"
                                value={sortOrder}
                                onChange={(e) => setSortOrder(e.target.value)}
                                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-amber-700"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1">Вопрос *</label>
                        <input
                            type="text"
                            value={question}
                            onChange={(e) => setQuestion(e.target.value)}
                            className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-amber-700"
                        />
                        {fieldErrors.question && (
                            <p className="mt-1 text-xs text-red-600">{fieldErrors.question}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1">Ответ *</label>
                        <textarea
                            rows={4}
                            value={answer}
                            onChange={(e) => setAnswer(e.target.value)}
                            className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-amber-700"
                        />
                        {fieldErrors.answer && <p className="mt-1 text-xs text-red-600">{fieldErrors.answer}</p>}
                    </div>

                    <label className="inline-flex items-center gap-2 text-sm text-stone-700 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={isActive}
                            onChange={(e) => setIsActive(e.target.checked)}
                            className="rounded border-stone-300 text-amber-700"
                        />
                        Отображать на сайте
                    </label>

                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 text-sm font-medium hover:bg-stone-50 cursor-pointer"
                        >
                            Отмена
                        </button>
                        <button
                            type="submit"
                            disabled={saveMutation.isPending}
                            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-amber-700 text-white text-sm font-medium hover:bg-amber-800 disabled:opacity-60 cursor-pointer"
                        >
                            {saveMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                            Сохранить
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

/* ========================= 3. Блок контента ========================= */

export function ContentBlockFormModal({
                                          block,
                                          onClose,
                                      }: {
    block?: ContentBlockDto;
    onClose: () => void;
}) {
    const saveMutation = useSaveContentBlock();
    const [blockKey, setBlockKey] = useState(block?.blockKey ?? block?.key ?? '');
    const [title, setTitle] = useState(block?.title ?? '');
    const [content, setContent] = useState(block?.content ?? '');
    const [imageUrl, setImageUrl] = useState(block?.imageUrl ?? '');
    const [sortOrder, setSortOrder] = useState(String(block?.sortOrder ?? 0));
    const [formError, setFormError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setFormError(null);
        setFieldErrors({});
        try {
            await saveMutation.mutateAsync({
                id: block?.id,
                payload: {
                    blockKey: blockKey.trim(),
                    title: title.trim() || null,
                    content: content.trim(),
                    imageUrl: imageUrl.trim() || null,
                    sortOrder: Number(sortOrder) || 0,
                },
            });
            onClose();
        } catch (error) {
            const parsed = extractApiError(error);
            setFieldErrors(parsed.fieldErrors);
            if (Object.keys(parsed.fieldErrors).length === 0) setFormError(parsed.message);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-xs p-4"
            onClick={onClose}
        >
            <div
                className="w-full max-w-lg bg-white rounded-2xl border border-stone-200 shadow-xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
                    <h2 className="font-semibold text-stone-900">
                        {block ? 'Редактирование блока' : 'Новый блок главной'}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-stone-400 hover:bg-stone-100 cursor-pointer"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
                    {formError && (
                        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            {formError}
                        </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="sm:col-span-2">
                            <label className="block text-xs font-medium text-stone-700 mb-1">Ключ блока *</label>
                            <input
                                type="text"
                                value={blockKey}
                                onChange={(e) => setBlockKey(e.target.value)}
                                placeholder="home_hero"
                                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm font-mono focus:outline-none focus:border-amber-700"
                            />
                            {fieldErrors.blockKey && (
                                <p className="mt-1 text-xs text-red-600">{fieldErrors.blockKey}</p>
                            )}
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-stone-700 mb-1">Порядок</label>
                            <input
                                type="number"
                                value={sortOrder}
                                onChange={(e) => setSortOrder(e.target.value)}
                                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-amber-700"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1">Заголовок</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-amber-700"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1">Текст блока *</label>
                        <textarea
                            rows={4}
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-amber-700"
                        />
                        {fieldErrors.content && (
                            <p className="mt-1 text-xs text-red-600">{fieldErrors.content}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1">URL изображения</label>
                        <input
                            type="text"
                            value={imageUrl}
                            onChange={(e) => setImageUrl(e.target.value)}
                            className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-amber-700"
                        />
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 text-sm font-medium hover:bg-stone-50 cursor-pointer"
                        >
                            Отмена
                        </button>
                        <button
                            type="submit"
                            disabled={saveMutation.isPending}
                            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-amber-700 text-white text-sm font-medium hover:bg-amber-800 disabled:opacity-60 cursor-pointer"
                        >
                            {saveMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                            Сохранить
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

/* ========================= 4. Контакты офиса ========================= */

export function ContactFormModal({
                                     contact,
                                     onClose,
                                 }: {
    contact?: SiteContactDto;
    onClose: () => void;
}) {
    const saveMutation = useSaveContact();
    const [title, setTitle] = useState(contact?.title ?? '');
    const [phone, setPhone] = useState(contact?.phone ?? '');
    const [email, setEmail] = useState(contact?.email ?? '');
    const [address, setAddress] = useState(contact?.address ?? '');
    const [workingHours, setWorkingHours] = useState(contact?.workingHours ?? '');
    const [latitude, setLatitude] = useState(
        contact?.latitude != null ? String(contact.latitude) : '',
    );
    const [longitude, setLongitude] = useState(
        contact?.longitude != null ? String(contact.longitude) : '',
    );
    const [isPrimary, setIsPrimary] = useState(contact?.isPrimary ?? false);
    const [socialEntries, setSocialEntries] = useState<{ key: string; url: string }[]>(
        Object.entries(contact?.socialLinks ?? {}).map(([key, url]) => ({ key, url })),
    );
    const [formError, setFormError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setFormError(null);
        setFieldErrors({});

        const socialLinks: Record<string, string> = {};
        for (const entry of socialEntries) {
            if (entry.key.trim() && entry.url.trim()) {
                socialLinks[entry.key.trim()] = entry.url.trim();
            }
        }

        try {
            await saveMutation.mutateAsync({
                id: contact?.id,
                payload: {
                    title: title.trim(),
                    phone: phone.trim(),
                    email: email.trim() || null,
                    address: address.trim(),
                    workingHours: workingHours.trim() || null,
                    latitude: latitude.trim() ? Number(latitude) : null,
                    longitude: longitude.trim() ? Number(longitude) : null,
                    socialLinks,
                    isPrimary,
                },
            });
            onClose();
        } catch (error) {
            const parsed = extractApiError(error);
            setFieldErrors(parsed.fieldErrors);
            if (Object.keys(parsed.fieldErrors).length === 0) setFormError(parsed.message);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-xs p-4"
            onClick={onClose}
        >
            <div
                className="w-full max-w-xl max-h-[90vh] flex flex-col bg-white rounded-2xl border border-stone-200 shadow-xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between shrink-0">
                    <h2 className="font-semibold text-stone-900">
                        {contact ? `Редактирование: ${contact.title}` : 'Новый офис / шоурум'}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-stone-400 hover:bg-stone-100 cursor-pointer"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} noValidate className="p-6 overflow-y-auto space-y-4">
                    {formError && (
                        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            {formError}
                        </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-stone-700 mb-1">Название *</label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Главный шоурум"
                                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-amber-700"
                            />
                            {fieldErrors.title && <p className="mt-1 text-xs text-red-600">{fieldErrors.title}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-stone-700 mb-1">Телефон *</label>
                            <input
                                type="text"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="+7 (383) 000-00-00"
                                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-amber-700"
                            />
                            {fieldErrors.phone && <p className="mt-1 text-xs text-red-600">{fieldErrors.phone}</p>}
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1">Адрес *</label>
                        <input
                            type="text"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-amber-700"
                        />
                        {fieldErrors.address && (
                            <p className="mt-1 text-xs text-red-600">{fieldErrors.address}</p>
                        )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-stone-700 mb-1">Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-amber-700"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-stone-700 mb-1">Часы работы</label>
                            <input
                                type="text"
                                value={workingHours}
                                onChange={(e) => setWorkingHours(e.target.value)}
                                placeholder="Пн–Сб 10:00–19:00"
                                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-amber-700"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-stone-700 mb-1">Широта</label>
                            <input
                                type="number"
                                step="any"
                                value={latitude}
                                onChange={(e) => setLatitude(e.target.value)}
                                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-amber-700"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-stone-700 mb-1">Долгота</label>
                            <input
                                type="number"
                                step="any"
                                value={longitude}
                                onChange={(e) => setLongitude(e.target.value)}
                                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-amber-700"
                            />
                        </div>
                    </div>

                    <label className="inline-flex items-center gap-2 text-sm text-stone-700 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={isPrimary}
                            onChange={(e) => setIsPrimary(e.target.checked)}
                            className="rounded border-stone-300 text-amber-700"
                        />
                        Основной офис (отображается в шапке и подвале)
                    </label>

                    {/* Соцсети */}
                    <div className="pt-3 border-t border-stone-100 space-y-2">
                        <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Соцсети и мессенджеры
              </span>
                            <button
                                type="button"
                                onClick={() => setSocialEntries((prev) => [...prev, { key: '', url: '' }])}
                                className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 hover:underline cursor-pointer"
                            >
                                <Plus className="w-3.5 h-3.5" />
                                Добавить ссылку
                            </button>
                        </div>

                        {socialEntries.map((item, idx) => (
                            <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                                <input
                                    type="text"
                                    value={item.key}
                                    onChange={(e) =>
                                        setSocialEntries((prev) =>
                                            prev.map((row, i) => (i === idx ? { ...row, key: e.target.value } : row)),
                                        )
                                    }
                                    placeholder="telegram"
                                    className="col-span-4 px-3 py-1.5 rounded-lg border border-stone-300 text-xs focus:outline-none focus:border-amber-700"
                                />
                                <input
                                    type="text"
                                    value={item.url}
                                    onChange={(e) =>
                                        setSocialEntries((prev) =>
                                            prev.map((row, i) => (i === idx ? { ...row, url: e.target.value } : row)),
                                        )
                                    }
                                    placeholder="https://t.me/..."
                                    className="col-span-7 px-3 py-1.5 rounded-lg border border-stone-300 text-xs focus:outline-none focus:border-amber-700"
                                />
                                <button
                                    type="button"
                                    onClick={() => setSocialEntries((prev) => prev.filter((_, i) => i !== idx))}
                                    className="col-span-1 p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                    </div>

                    <div className="flex justify-end gap-3 pt-3 border-t border-stone-100">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 text-sm font-medium hover:bg-stone-50 cursor-pointer"
                        >
                            Отмена
                        </button>
                        <button
                            type="submit"
                            disabled={saveMutation.isPending}
                            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-amber-700 text-white text-sm font-medium hover:bg-amber-800 disabled:opacity-60 cursor-pointer"
                        >
                            {saveMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                            Сохранить
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}