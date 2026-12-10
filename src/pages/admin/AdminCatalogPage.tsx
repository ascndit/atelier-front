import {
    AlertCircle,
    ExternalLink,
    FolderKanban,
    Layers,
    Pencil,
    Plus,
    Sparkles,
    Tag,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { extractApiError } from '../../abstraction/apiClient';
import { CategoryFormModal } from '../../features/admin/catalog/CategoryFormModal';
import { DirectionFormModal } from '../../features/admin/catalog/DirectionFormModal';
import { ProjectFormModal } from '../../features/admin/catalog/ProjectFormModal';
import {
    useDeleteCategory,
    useDeleteDirection,
    useDeleteProject,
} from '../../features/admin/catalog/useAdminCatalog';
import { formatPrice } from '../../features/catalog/ProjectCard';
import type { CategoryDto, DirectionDto } from '../../features/catalog/catalog.types';
import { useCategoriesByDirection } from '../../features/catalog/useCategories';
import { useDirections } from '../../features/catalog/useDirections';
import { useProjects } from '../../features/catalog/useProjects';

type CatalogTab = 'projects' | 'directions' | 'categories';

export function AdminCatalogPage() {
    const [activeTab, setActiveTab] = useState<CatalogTab>('projects');
    const [actionError, setActionError] = useState<string | null>(null);

    // Фильтр по направлению для проектов и категорий
    const [selectedDirectionSlug, setSelectedDirectionSlug] = useState<string>('');

    const { data: directions = [], isLoading: directionsLoading } = useDirections();
    const activeDirectionForCategories = selectedDirectionSlug || directions[0]?.slug;
    const { data: categories = [], isLoading: categoriesLoading } = useCategoriesByDirection(
        activeDirectionForCategories,
    );
    const { data: projects = [], isLoading: projectsLoading } = useProjects({
        directionSlug: selectedDirectionSlug || undefined,
    });

    // Мутации удаления
    const deleteDirection = useDeleteDirection();
    const deleteCategory = useDeleteCategory();
    const deleteProject = useDeleteProject();

    // Состояния модалок
    const [directionModal, setDirectionModal] = useState<{ open: boolean; item?: DirectionDto }>({
        open: false,
    });
    const [categoryModal, setCategoryModal] = useState<{ open: boolean; item?: CategoryDto }>({
        open: false,
    });
    const [projectModal, setProjectModal] = useState<{ open: boolean; slug?: string }>({
        open: false,
    });

    const handleDelete = async (label: string, fn: () => Promise<unknown>) => {
        if (!window.confirm(`Удалить «${label}»? Это действие нельзя отменить.`)) return;
        setActionError(null);
        try {
            await fn();
        } catch (error) {
            setActionError(extractApiError(error).message);
        }
    };

    const tabClass = (tab: CatalogTab) =>
        `inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
            activeTab === tab
                ? 'bg-stone-900 text-white'
                : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
        }`;

    const currentDirectionObj = directions.find((d) => d.slug === activeDirectionForCategories);

    return (
        <div className="max-w-7xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-stone-900">Управление каталогом</h1>
                    <p className="text-sm text-stone-500 mt-1">
                        Создание и редактирование направлений, категорий и карточек проектов
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => {
                        if (activeTab === 'projects') setProjectModal({ open: true });
                        if (activeTab === 'directions') setDirectionModal({ open: true });
                        if (activeTab === 'categories') setCategoryModal({ open: true });
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-700 text-white text-sm font-medium hover:bg-amber-800 transition-colors cursor-pointer"
                >
                    <Plus className="w-4 h-4" />
                    {activeTab === 'projects' && 'Добавить проект'}
                    {activeTab === 'directions' && 'Добавить направление'}
                    {activeTab === 'categories' && 'Добавить категорию'}
                </button>
            </div>

            {/* Вкладки */}
            <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => setActiveTab('projects')} className={tabClass('projects')}>
                    <FolderKanban className="w-4 h-4" />
                    Проекты ({projects.length})
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('directions')}
                    className={tabClass('directions')}
                >
                    <Layers className="w-4 h-4" />
                    Направления ({directions.length})
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('categories')}
                    className={tabClass('categories')}
                >
                    <Tag className="w-4 h-4" />
                    Категории
                </button>
            </div>

            {actionError && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {actionError}
                </div>
            )}

            {/* Вкладка: Проекты */}
            {activeTab === 'projects' && (
                <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => setSelectedDirectionSlug('')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                                !selectedDirectionSlug
                                    ? 'bg-amber-700 text-white'
                                    : 'bg-white border border-stone-200 text-stone-700'
                            }`}
                        >
                            Все направления
                        </button>
                        {directions.map((d) => (
                            <button
                                key={d.id}
                                type="button"
                                onClick={() => setSelectedDirectionSlug(d.slug)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                                    selectedDirectionSlug === d.slug
                                        ? 'bg-amber-700 text-white'
                                        : 'bg-white border border-stone-200 text-stone-700'
                                }`}
                            >
                                {d.name}
                            </button>
                        ))}
                    </div>

                    <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
                        {projectsLoading ? (
                            <div className="p-6 text-sm text-stone-500">Загрузка проектов...</div>
                        ) : projects.length === 0 ? (
                            <div className="p-8 text-center text-sm text-stone-500">Проектов пока нет.</div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
                                    <tr>
                                        <th className="px-5 py-3">Проект</th>
                                        <th className="px-5 py-3">Направление / Категория</th>
                                        <th className="px-5 py-3">Цена / Срок</th>
                                        <th className="px-5 py-3 text-right">Действия</th>
                                    </tr>
                                    </thead>
                                    <tbody className="divide-y divide-stone-100">
                                    {projects.map((p) => (
                                        <tr key={p.id} className="hover:bg-stone-50/70">
                                            <td className="px-5 py-3.5">
                                                <div className="font-medium text-stone-900 flex items-center gap-2">
                                                    {p.title}
                                                    {p.isFeatured && (
                                                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px]">
                                <Sparkles className="w-3 h-3" />
                                Хит
                              </span>
                                                    )}
                                                </div>
                                                <div className="text-xs text-stone-400 font-mono">/{p.slug}</div>
                                            </td>
                                            <td className="px-5 py-3.5 text-stone-600">
                                                <div>{p.directionName}</div>
                                                <div className="text-xs text-stone-400">{p.categoryName}</div>
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <div className="font-medium text-stone-900">
                                                    {formatPrice(p.priceFrom)}
                                                </div>
                                                {p.productionDays != null && (
                                                    <div className="text-xs text-stone-400">от {p.productionDays} дн.</div>
                                                )}
                                            </td>
                                            <td className="px-5 py-3.5 text-right whitespace-nowrap">
                                                <div className="inline-flex items-center gap-1.5">
                                                    <Link
                                                        to={`/projects/${p.slug}`}
                                                        target="_blank"
                                                        className="p-2 rounded-lg text-stone-400 hover:text-stone-900 hover:bg-stone-100"
                                                        title="Открыть на сайте"
                                                    >
                                                        <ExternalLink className="w-4 h-4" />
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        onClick={() => setProjectModal({ open: true, slug: p.slug })}
                                                        className="p-2 rounded-lg text-stone-600 hover:text-amber-700 hover:bg-amber-50 cursor-pointer"
                                                        title="Редактировать"
                                                    >
                                                        <Pencil className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleDelete(p.title, () => deleteProject.mutateAsync(p.id))
                                                        }
                                                        className="p-2 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                                                        title="Удалить"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Вкладка: Направления */}
            {activeTab === 'directions' && (
                <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
                    {directionsLoading ? (
                        <div className="p-6 text-sm text-stone-500">Загрузка направлений...</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
                                <tr>
                                    <th className="px-5 py-3">ID</th>
                                    <th className="px-5 py-3">Название</th>
                                    <th className="px-5 py-3">Slug</th>
                                    <th className="px-5 py-3">Категорий</th>
                                    <th className="px-5 py-3 text-right">Действия</th>
                                </tr>
                                </thead>
                                <tbody className="divide-y divide-stone-100">
                                {directions.map((dir) => (
                                    <tr key={dir.id} className="hover:bg-stone-50/70">
                                        <td className="px-5 py-3.5 text-stone-500">#{dir.id}</td>
                                        <td className="px-5 py-3.5">
                                            <div className="font-medium text-stone-900">{dir.name}</div>
                                            {dir.description && (
                                                <div className="text-xs text-stone-500 line-clamp-1 max-w-md">
                                                    {dir.description}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-5 py-3.5 font-mono text-xs text-stone-500">{dir.slug}</td>
                                        <td className="px-5 py-3.5 text-stone-700">{dir.categoriesCount}</td>
                                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                                            <div className="inline-flex items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => setDirectionModal({ open: true, item: dir })}
                                                    className="p-2 rounded-lg text-stone-600 hover:text-amber-700 hover:bg-amber-50 cursor-pointer"
                                                    title="Редактировать"
                                                >
                                                    <Pencil className="w-4 h-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDelete(dir.name, () => deleteDirection.mutateAsync(dir.id))
                                                    }
                                                    className="p-2 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                                                    title="Удалить"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* Вкладка: Категории */}
            {activeTab === 'categories' && (
                <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                        {directions.map((d) => (
                            <button
                                key={d.id}
                                type="button"
                                onClick={() => setSelectedDirectionSlug(d.slug)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                                    activeDirectionForCategories === d.slug
                                        ? 'bg-amber-700 text-white'
                                        : 'bg-white border border-stone-200 text-stone-700'
                                }`}
                            >
                                {d.name} ({d.categoriesCount})
                            </button>
                        ))}
                    </div>

                    <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
                        {categoriesLoading ? (
                            <div className="p-6 text-sm text-stone-500">Загрузка категорий...</div>
                        ) : categories.length === 0 ? (
                            <div className="p-8 text-center text-sm text-stone-500">
                                В выбранном направлении пока нет категорий.
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
                                    <tr>
                                        <th className="px-5 py-3">ID</th>
                                        <th className="px-5 py-3">Название</th>
                                        <th className="px-5 py-3">Slug</th>
                                        <th className="px-5 py-3">Проектов</th>
                                        <th className="px-5 py-3 text-right">Действия</th>
                                    </tr>
                                    </thead>
                                    <tbody className="divide-y divide-stone-100">
                                    {categories.map((cat) => (
                                        <tr key={cat.id} className="hover:bg-stone-50/70">
                                            <td className="px-5 py-3.5 text-stone-500">#{cat.id}</td>
                                            <td className="px-5 py-3.5 font-medium text-stone-900">{cat.name}</td>
                                            <td className="px-5 py-3.5 font-mono text-xs text-stone-500">{cat.slug}</td>
                                            <td className="px-5 py-3.5 text-stone-700">{cat.projectsCount}</td>
                                            <td className="px-5 py-3.5 text-right whitespace-nowrap">
                                                <div className="inline-flex items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => setCategoryModal({ open: true, item: cat })}
                                                        className="p-2 rounded-lg text-stone-600 hover:text-amber-700 hover:bg-amber-50 cursor-pointer"
                                                        title="Редактировать"
                                                    >
                                                        <Pencil className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleDelete(cat.name, () => deleteCategory.mutateAsync(cat.id))
                                                        }
                                                        className="p-2 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                                                        title="Удалить"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Модалки */}
            {directionModal.open && (
                <DirectionFormModal
                    direction={directionModal.item}
                    onClose={() => setDirectionModal({ open: false })}
                />
            )}

            {categoryModal.open && (
                <CategoryFormModal
                    directions={directions}
                    defaultDirectionId={currentDirectionObj?.id}
                    category={categoryModal.item}
                    onClose={() => setCategoryModal({ open: false })}
                />
            )}

            {projectModal.open && (
                <ProjectFormModal
                    directions={directions}
                    editingSlug={projectModal.slug}
                    onClose={() => setProjectModal({ open: false })}
                />
            )}
        </div>
    );
}