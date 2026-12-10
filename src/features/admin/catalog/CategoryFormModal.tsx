import { AlertCircle, Loader2, Save, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { extractApiError } from '../../../abstraction/apiClient';
import { slugify } from '../../../abstraction/slugify';
import type { CategoryDto, DirectionDto } from '../../catalog/catalog.types';
import { useSaveCategory } from './useAdminCatalog';

interface CategoryFormModalProps {
    directions: DirectionDto[];
    defaultDirectionId?: number;
    category?: CategoryDto;
    onClose: () => void;
}

export function CategoryFormModal({
                                      directions,
                                      defaultDirectionId,
                                      category,
                                      onClose,
                                  }: CategoryFormModalProps) {
    const saveMutation = useSaveCategory();

    const [directionId, setDirectionId] = useState<string>(
        String(category?.directionId ?? defaultDirectionId ?? directions[0]?.id ?? ''),
    );
    const [name, setName] = useState(category?.name ?? '');
    const [slug, setSlug] = useState(category?.slug ?? '');
    const [slugTouched, setSlugTouched] = useState(Boolean(category));
    const [description, setDescription] = useState(category?.description ?? '');
    const [imageUrl, setImageUrl] = useState(category?.imageUrl ?? '');
    const [sortOrder, setSortOrder] = useState('0');
    const [isActive, setIsActive] = useState(true);
    const [formError, setFormError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    const handleNameChange = (value: string) => {
        setName(value);
        if (!slugTouched) {
            setSlug(slugify(value));
        }
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setFormError(null);
        setFieldErrors({});

        try {
            await saveMutation.mutateAsync({
                id: category?.id,
                payload: {
                    directionId: Number(directionId),
                    name: name.trim(),
                    slug: slug.trim(),
                    description: description.trim() || null,
                    imageUrl: imageUrl.trim() || null,
                    sortOrder: Number(sortOrder) || 0,
                    isActive,
                },
            });
            onClose();
        } catch (error) {
            const parsed = extractApiError(error);
            setFieldErrors(parsed.fieldErrors);
            if (Object.keys(parsed.fieldErrors).length === 0) {
                setFormError(parsed.message);
            }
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
                        {category ? `Редактирование: ${category.name}` : 'Новая категория'}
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

                    <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1">Направление *</label>
                        <select
                            value={directionId}
                            onChange={(e) => setDirectionId(e.target.value)}
                            className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm bg-white focus:outline-none focus:border-amber-700"
                        >
                            {directions.map((d) => (
                                <option key={d.id} value={d.id}>
                                    {d.name}
                                </option>
                            ))}
                        </select>
                        {fieldErrors.directionId && (
                            <p className="mt-1 text-xs text-red-600">{fieldErrors.directionId}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1">Название *</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => handleNameChange(e.target.value)}
                            placeholder="Кухни"
                            className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-amber-700"
                        />
                        {fieldErrors.name && <p className="mt-1 text-xs text-red-600">{fieldErrors.name}</p>}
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
                            placeholder="kuhni"
                            className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm font-mono focus:outline-none focus:border-amber-700"
                        />
                        {fieldErrors.slug && <p className="mt-1 text-xs text-red-600">{fieldErrors.slug}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1">Описание</label>
                        <textarea
                            rows={2}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-amber-700"
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="sm:col-span-2">
                            <label className="block text-xs font-medium text-stone-700 mb-1">URL изображения</label>
                            <input
                                type="text"
                                value={imageUrl}
                                onChange={(e) => setImageUrl(e.target.value)}
                                placeholder="https://..."
                                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-amber-700"
                            />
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

                    <label className="inline-flex items-center gap-2 text-sm text-stone-700 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={isActive}
                            onChange={(e) => setIsActive(e.target.checked)}
                            className="rounded border-stone-300 text-amber-700 focus:ring-amber-600"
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
                            {saveMutation.isPending ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <Save className="w-4 h-4" />
                            )}
                            Сохранить
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}