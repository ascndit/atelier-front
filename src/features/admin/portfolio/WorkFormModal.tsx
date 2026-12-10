import { AlertCircle, Loader2, Plus, Save, Star, Trash2, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { extractApiError } from '../../../abstraction/apiClient';
import { slugify } from '../../../abstraction/slugify';
import type { DirectionDto, ProjectListItemDto } from '../../catalog/catalog.types';
import { useProjects } from '../../catalog/useProjects';
import type { WorkDetailsDto } from '../../portfolio/portfolio.types';
import { useWorkBySlug } from '../../portfolio/useWorks';
import type { WorkImageInput } from './adminPortfolio.types';
import { useSaveWork } from './useAdminPortfolio';

interface WorkFormModalProps {
    directions: DirectionDto[];
    editingSlug?: string;
    onClose: () => void;
}

export function WorkFormModal({ directions, editingSlug, onClose }: WorkFormModalProps) {
    const { data: workDetails, isLoading } = useWorkBySlug(editingSlug);
    const { data: projects = [] } = useProjects();

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-xs p-4"
            onClick={onClose}
        >
            <div
                className="w-full max-w-3xl max-h-[90vh] flex flex-col bg-white rounded-2xl border border-stone-200 shadow-xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between shrink-0">
                    <h2 className="font-semibold text-stone-900">
                        {editingSlug ? 'Редактирование работы' : 'Новая выполненная работа'}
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
                        Загрузка данных работы...
                    </div>
                ) : (
                    <WorkFormInner
                        directions={directions}
                        projects={projects}
                        initialWork={editingSlug ? workDetails : undefined}
                        onClose={onClose}
                    />
                )}
            </div>
        </div>
    );
}

interface WorkFormInnerProps {
    directions: DirectionDto[];
    projects: ProjectListItemDto[];
    initialWork?: WorkDetailsDto;
    onClose: () => void;
}

function WorkFormInner({ directions, projects, initialWork, onClose }: WorkFormInnerProps) {
    const saveMutation = useSaveWork();

    const initialDirectionId =
        directions.find((d) => d.slug === initialWork?.directionSlug)?.id ?? directions[0]?.id ?? '';

    const [directionId, setDirectionId] = useState<string>(String(initialDirectionId));
    const [projectId, setProjectId] = useState<string>(
        initialWork?.projectId ? String(initialWork.projectId) : '',
    );
    const [title, setTitle] = useState(initialWork?.title ?? '');
    const [slug, setSlug] = useState(initialWork?.slug ?? '');
    const [slugTouched, setSlugTouched] = useState(Boolean(initialWork));
    const [location, setLocation] = useState(initialWork?.location ?? '');
    const [completedDate, setCompletedDate] = useState(
        initialWork?.completedDate ? initialWork.completedDate.slice(0, 10) : '',
    );
    const [description, setDescription] = useState(initialWork?.description ?? '');
    const [clientReview, setClientReview] = useState(initialWork?.clientReview ?? '');
    const [isActive, setIsActive] = useState(true);
    const [images, setImages] = useState<WorkImageInput[]>(
        initialWork?.images.map((img, i) => ({
            imageUrl: img.imageUrl,
            altText: img.altText,
            isMain: img.isMain,
            sortOrder: img.sortOrder ?? i,
        })) ?? [],
    );

    const [formError, setFormError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    const handleTitleChange = (value: string) => {
        setTitle(value);
        if (!slugTouched) {
            setSlug(slugify(value));
        }
    };

    const addImage = () => {
        setImages((prev) => [
            ...prev,
            { imageUrl: '', altText: null, isMain: prev.length === 0, sortOrder: prev.length },
        ]);
    };

    const setMainImage = (index: number) => {
        setImages((prev) => prev.map((img, i) => ({ ...img, isMain: i === index })));
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setFormError(null);
        setFieldErrors({});

        const cleanedImages = images
            .filter((img) => img.imageUrl.trim().length > 0)
            .map((img, idx) => ({
                imageUrl: img.imageUrl.trim(),
                altText: img.altText?.trim() || null,
                isMain: img.isMain,
                sortOrder: idx,
            }));

        if (cleanedImages.length > 0 && !cleanedImages.some((i) => i.isMain)) {
            cleanedImages[0].isMain = true;
        }

        try {
            await saveMutation.mutateAsync({
                id: initialWork?.id,
                payload: {
                    directionId: Number(directionId),
                    projectId: projectId ? Number(projectId) : null,
                    title: title.trim(),
                    slug: slug.trim(),
                    description: description.trim() || null,
                    clientReview: clientReview.trim() || null,
                    location: location.trim() || null,
                    completedDate: completedDate || null,
                    isActive,
                    images: cleanedImages,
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
        <form onSubmit={handleSubmit} noValidate className="p-6 overflow-y-auto space-y-4">
            {formError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {formError}
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                </div>

                <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                        Базовый проект из каталога
                    </label>
                    <select
                        value={projectId}
                        onChange={(e) => setProjectId(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm bg-white focus:outline-none focus:border-amber-700"
                    >
                        <option value="">Без привязки</option>
                        {projects.map((p) => (
                            <option key={p.id} value={p.id}>
                                {p.title} ({p.directionName})
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Название работы *</label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => handleTitleChange(e.target.value)}
                        placeholder="Кухня в ЖК Флотилия"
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
                        placeholder="kuhnya-zhk-flotiliya"
                        className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm font-mono focus:outline-none focus:border-amber-700"
                    />
                    {fieldErrors.slug && <p className="mt-1 text-xs text-red-600">{fieldErrors.slug}</p>}
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Объект / адрес</label>
                    <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="Новосибирск, ул. Сибревкома"
                        className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-amber-700"
                    />
                </div>

                <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Дата сдачи</label>
                    <input
                        type="date"
                        value={completedDate}
                        onChange={(e) => setCompletedDate(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-amber-700"
                    />
                </div>
            </div>

            <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Описание выполненной работы</label>
                <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-amber-700"
                />
            </div>

            <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Отзыв заказчика</label>
                <textarea
                    rows={2}
                    value={clientReview}
                    onChange={(e) => setClientReview(e.target.value)}
                    placeholder="Всё установили в срок, зазоры идеальные..."
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-amber-700"
                />
            </div>

            <label className="inline-flex items-center gap-2 text-sm text-stone-700 cursor-pointer">
                <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="rounded border-stone-300 text-amber-700 focus:ring-amber-600"
                />
                Опубликовано на сайте
            </label>

            {/* Галерея */}
            <div className="pt-3 border-t border-stone-100 space-y-3">
                <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Фотографии объекта ({images.length})
          </span>
                    <button
                        type="button"
                        onClick={addImage}
                        className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 hover:underline cursor-pointer"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        Добавить фото
                    </button>
                </div>

                {images.map((img, idx) => (
                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                        <input
                            type="text"
                            value={img.imageUrl}
                            onChange={(e) =>
                                setImages((prev) =>
                                    prev.map((item, i) => (i === idx ? { ...item, imageUrl: e.target.value } : item)),
                                )
                            }
                            placeholder="URL фото (https://...)"
                            className="sm:col-span-6 px-3 py-1.5 rounded-lg border border-stone-300 text-xs focus:outline-none focus:border-amber-700"
                        />
                        <input
                            type="text"
                            value={img.altText ?? ''}
                            onChange={(e) =>
                                setImages((prev) =>
                                    prev.map((item, i) => (i === idx ? { ...item, altText: e.target.value } : item)),
                                )
                            }
                            placeholder="Подпись"
                            className="sm:col-span-4 px-3 py-1.5 rounded-lg border border-stone-300 text-xs focus:outline-none focus:border-amber-700"
                        />
                        <div className="sm:col-span-2 flex items-center justify-end gap-1">
                            <button
                                type="button"
                                title="Сделать главным"
                                onClick={() => setMainImage(idx)}
                                className={`p-1.5 rounded-lg cursor-pointer ${
                                    img.isMain ? 'bg-amber-100 text-amber-700' : 'text-stone-400 hover:bg-stone-100'
                                }`}
                            >
                                <Star className="w-4 h-4 fill-current" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                                className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-stone-100">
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
                    Сохранить работу
                </button>
            </div>
        </form>
    );
}