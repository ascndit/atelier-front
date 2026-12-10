import { AlertCircle, Loader2, Plus, Save, Star, Trash2, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { extractApiError } from '../../../abstraction/apiClient';
import { slugify } from '../../../abstraction/slugify';
import type { DirectionDto, ProjectDetailsDto } from '../../catalog/catalog.types';
import { useCategoriesByDirection } from '../../catalog/useCategories';
import { useProjectBySlug } from '../../catalog/useProjects';
import type {
    CharacteristicTypeDto,
    ProjectCharacteristicInput,
    ProjectImageInput,
} from './adminCatalog.types';
import { useCharacteristicTypes, useSaveProject } from './useAdminCatalog';

interface ProjectFormModalProps {
    directions: DirectionDto[];
    editingSlug?: string;
    onClose: () => void;
}

export function ProjectFormModal({ directions, editingSlug, onClose }: ProjectFormModalProps) {
    const { data: projectDetails, isLoading } = useProjectBySlug(editingSlug);
    const { data: charTypes = [] } = useCharacteristicTypes();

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
                        {editingSlug ? 'Редактирование проекта' : 'Новый проект в каталоге'}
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
                        Загрузка данных проекта...
                    </div>
                ) : (
                    <ProjectFormInner
                        directions={directions}
                        charTypes={charTypes}
                        initialProject={editingSlug ? projectDetails : undefined}
                        onClose={onClose}
                    />
                )}
            </div>
        </div>
    );
}

interface ProjectFormInnerProps {
    directions: DirectionDto[];
    charTypes: CharacteristicTypeDto[];
    initialProject?: ProjectDetailsDto;
    onClose: () => void;
}

function ProjectFormInner({
                              directions,
                              charTypes,
                              initialProject,
                              onClose,
                          }: ProjectFormInnerProps) {
    const saveMutation = useSaveProject();

    const [directionSlug, setDirectionSlug] = useState<string>(
        initialProject?.directionSlug ?? directions[0]?.slug ?? '',
    );
    const { data: categories = [] } = useCategoriesByDirection(directionSlug);

    const matchedCategory = categories.find((c) => c.slug === initialProject?.categorySlug);
    const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
    const effectiveCategoryId =
        selectedCategoryId || String(matchedCategory?.id ?? categories[0]?.id ?? '');

    const [title, setTitle] = useState(initialProject?.title ?? '');
    const [slug, setSlug] = useState(initialProject?.slug ?? '');
    const [slugTouched, setSlugTouched] = useState(Boolean(initialProject));
    const [shortDescription, setShortDescription] = useState(initialProject?.shortDescription ?? '');
    const [description, setDescription] = useState(initialProject?.description ?? '');
    const [priceFrom, setPriceFrom] = useState(
        initialProject?.priceFrom != null ? String(initialProject.priceFrom) : '',
    );
    const [productionDays, setProductionDays] = useState(
        initialProject?.productionDays != null ? String(initialProject.productionDays) : '',
    );
    const [isFeatured, setIsFeatured] = useState(initialProject?.isFeatured ?? false);
    const [isActive, setIsActive] = useState(true);

    const [images, setImages] = useState<ProjectImageInput[]>(
        initialProject?.images.map((img, i) => ({
            imageUrl: img.imageUrl,
            altText: img.altText,
            isMain: img.isMain,
            sortOrder: img.sortOrder ?? i,
        })) ?? [],
    );

    const [characteristics, setCharacteristics] = useState<ProjectCharacteristicInput[]>(
        initialProject?.characteristics
            .map((ch) => {
                const foundType = charTypes.find((t) => t.name === ch.name);
                return foundType
                    ? { characteristicTypeId: foundType.id, value: ch.value }
                    : null;
            })
            .filter((x): x is ProjectCharacteristicInput => x !== null) ?? [],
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

    const addCharacteristic = () => {
        const defaultTypeId = charTypes[0]?.id ?? 1;
        setCharacteristics((prev) => [...prev, { characteristicTypeId: defaultTypeId, value: '' }]);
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

        const cleanedChars = characteristics
            .filter((c) => c.value.trim().length > 0 && c.characteristicTypeId > 0)
            .map((c) => ({
                characteristicTypeId: Number(c.characteristicTypeId),
                value: c.value.trim(),
            }));

        try {
            await saveMutation.mutateAsync({
                id: initialProject?.id,
                payload: {
                    categoryId: Number(effectiveCategoryId),
                    title: title.trim(),
                    slug: slug.trim(),
                    shortDescription: shortDescription.trim() || null,
                    description: description.trim() || null,
                    priceFrom: priceFrom.trim() ? Number(priceFrom) : null,
                    productionDays: productionDays.trim() ? Number(productionDays) : null,
                    isFeatured,
                    isActive,
                    images: cleanedImages,
                    characteristics: cleanedChars,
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
        <form onSubmit={handleSubmit} noValidate className="p-6 overflow-y-auto space-y-5">
            {formError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {formError}
                </div>
            )}

            {/* Направление и категория */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Направление *</label>
                    <select
                        value={directionSlug}
                        onChange={(e) => {
                            setDirectionSlug(e.target.value);
                            setSelectedCategoryId('');
                        }}
                        className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm bg-white focus:outline-none focus:border-amber-700"
                    >
                        {directions.map((d) => (
                            <option key={d.id} value={d.slug}>
                                {d.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Категория *</label>
                    <select
                        value={effectiveCategoryId}
                        onChange={(e) => setSelectedCategoryId(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm bg-white focus:outline-none focus:border-amber-700"
                    >
                        {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.name}
                            </option>
                        ))}
                    </select>
                    {fieldErrors.categoryId && (
                        <p className="mt-1 text-xs text-red-600">{fieldErrors.categoryId}</p>
                    )}
                </div>
            </div>

            {/* Название и Slug */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Название проекта *</label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => handleTitleChange(e.target.value)}
                        placeholder="Кухня Сканди с островом"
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
                        placeholder="kuhnya-skandi-s-ostrovom"
                        className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm font-mono focus:outline-none focus:border-amber-700"
                    />
                    {fieldErrors.slug && <p className="mt-1 text-xs text-red-600">{fieldErrors.slug}</p>}
                </div>
            </div>

            {/* Цена, срок и флаги */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Цена от (₽)</label>
                    <input
                        type="number"
                        min="0"
                        value={priceFrom}
                        onChange={(e) => setPriceFrom(e.target.value)}
                        placeholder="185000"
                        className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-amber-700"
                    />
                </div>

                <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                        Срок изготовления (дней)
                    </label>
                    <input
                        type="number"
                        min="1"
                        value={productionDays}
                        onChange={(e) => setProductionDays(e.target.value)}
                        placeholder="25"
                        className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-amber-700"
                    />
                </div>
            </div>

            <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Краткое описание</label>
                <input
                    type="text"
                    value={shortDescription}
                    onChange={(e) => setShortDescription(e.target.value)}
                    placeholder="Матовые фасады МДФ, фурнитура Blum с доводчиками"
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-amber-700"
                />
            </div>

            <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">Полное описание</label>
                <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:border-amber-700"
                />
            </div>

            <div className="flex flex-wrap gap-6">
                <label className="inline-flex items-center gap-2 text-sm text-stone-700 cursor-pointer">
                    <input
                        type="checkbox"
                        checked={isFeatured}
                        onChange={(e) => setIsFeatured(e.target.checked)}
                        className="rounded border-stone-300 text-amber-700 focus:ring-amber-600"
                    />
                    Показывать в «Популярных» (Хит)
                </label>

                <label className="inline-flex items-center gap-2 text-sm text-stone-700 cursor-pointer">
                    <input
                        type="checkbox"
                        checked={isActive}
                        onChange={(e) => setIsActive(e.target.checked)}
                        className="rounded border-stone-300 text-amber-700 focus:ring-amber-600"
                    />
                    Активен на сайте
                </label>
            </div>

            {/* Изображения */}
            <div className="pt-3 border-t border-stone-100 space-y-3">
                <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Изображения ({images.length})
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
                            placeholder="URL изображения (https://...)"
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
                            placeholder="Подпись (alt)"
                            className="sm:col-span-4 px-3 py-1.5 rounded-lg border border-stone-300 text-xs focus:outline-none focus:border-amber-700"
                        />
                        <div className="sm:col-span-2 flex items-center justify-end gap-1">
                            <button
                                type="button"
                                title="Сделать главным"
                                onClick={() => setMainImage(idx)}
                                className={`p-1.5 rounded-lg cursor-pointer ${
                                    img.isMain
                                        ? 'bg-amber-100 text-amber-700'
                                        : 'text-stone-400 hover:bg-stone-100'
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

            {/* Характеристики */}
            <div className="pt-3 border-t border-stone-100 space-y-3">
                <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Характеристики ({characteristics.length})
          </span>
                    <button
                        type="button"
                        onClick={addCharacteristic}
                        className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 hover:underline cursor-pointer"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        Добавить характеристику
                    </button>
                </div>

                {characteristics.map((ch, idx) => (
                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                        {charTypes.length > 0 ? (
                            <select
                                value={ch.characteristicTypeId}
                                onChange={(e) =>
                                    setCharacteristics((prev) =>
                                        prev.map((item, i) =>
                                            i === idx ? { ...item, characteristicTypeId: Number(e.target.value) } : item,
                                        ),
                                    )
                                }
                                className="sm:col-span-5 px-3 py-1.5 rounded-lg border border-stone-300 text-xs bg-white focus:outline-none focus:border-amber-700"
                            >
                                {charTypes.map((t) => (
                                    <option key={t.id} value={t.id}>
                                        {t.name}
                                        {t.unit ? ` (${t.unit})` : ''}
                                    </option>
                                ))}
                            </select>
                        ) : (
                            <input
                                type="number"
                                min="1"
                                value={ch.characteristicTypeId}
                                onChange={(e) =>
                                    setCharacteristics((prev) =>
                                        prev.map((item, i) =>
                                            i === idx ? { ...item, characteristicTypeId: Number(e.target.value) } : item,
                                        ),
                                    )
                                }
                                placeholder="ID типа характеристики"
                                className="sm:col-span-5 px-3 py-1.5 rounded-lg border border-stone-300 text-xs focus:outline-none focus:border-amber-700"
                            />
                        )}

                        <input
                            type="text"
                            value={ch.value}
                            onChange={(e) =>
                                setCharacteristics((prev) =>
                                    prev.map((item, i) => (i === idx ? { ...item, value: e.target.value } : item)),
                                )
                            }
                            placeholder="Значение (напр. 3200 или МДФ Эмаль)"
                            className="sm:col-span-6 px-3 py-1.5 rounded-lg border border-stone-300 text-xs focus:outline-none focus:border-amber-700"
                        />

                        <div className="sm:col-span-1 flex justify-end">
                            <button
                                type="button"
                                onClick={() => setCharacteristics((prev) => prev.filter((_, i) => i !== idx))}
                                className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Кнопки */}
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
                    Сохранить проект
                </button>
            </div>
        </form>
    );
}