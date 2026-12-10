import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProjectCard } from '../features/catalog/ProjectCard';
import { useDirections } from '../features/catalog/useDirections';
import { useProjects } from '../features/catalog/useProjects';
import { useContentBlocks } from '../features/content/useContentBlocks';
import { WorkCard } from '../features/portfolio/WorkCard';
import { useWorks } from '../features/portfolio/useWorks';

export function HomePage() {
    const { data: blocks = [] } = useContentBlocks();
    const { data: directions = [] } = useDirections();
    const { data: featuredProjects = [] } = useProjects({ featuredOnly: true });
    const { data: works = [] } = useWorks();

    const heroBlock =
        blocks.find((b) => (b.blockKey ?? b.key ?? '').toLowerCase().includes('hero')) ?? blocks[0];
    const infoBlocks = blocks.filter((b) => b.id !== heroBlock?.id);

    return (
        <div className="space-y-16">
            {/* Hero-секция из content_blocks */}
            <section className="bg-stone-900 text-white">
                <div className="max-w-7xl mx-auto px-4 py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
                    <div className="space-y-5">
            <span className="inline-block px-3 py-1 rounded-full bg-amber-700/20 border border-amber-500/40 text-amber-300 text-xs font-medium uppercase tracking-wider">
              Собственное производство
            </span>
                        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
                            {heroBlock?.title || 'Мебель, конструкции и двери по индивидуальным размерам'}
                        </h1>
                        <p className="text-stone-300 text-base sm:text-lg leading-relaxed max-w-xl whitespace-pre-line">
                            {heroBlock?.content ||
                                'Проектируем, изготавливаем и монтируем корпусную мебель, алюминиевые и ПВХ-конструкции с гарантией по договору.'}
                        </p>
                        <div className="flex flex-wrap gap-3 pt-2">
                            <Link
                                to="/catalog"
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-700 text-white font-medium hover:bg-amber-600 transition-colors"
                            >
                                Перейти в каталог
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                            <Link
                                to="/works"
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-stone-800 text-stone-100 font-medium hover:bg-stone-700 transition-colors"
                            >
                                Смотреть портфолио
                            </Link>
                        </div>
                    </div>

                    {infoBlocks.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {infoBlocks.slice(0, 4).map((block) => (
                                <div
                                    key={block.id}
                                    className="bg-stone-800/80 border border-stone-700/80 rounded-2xl p-5 space-y-2"
                                >
                                    {block.title && (
                                        <div className="font-semibold text-amber-400 text-sm">{block.title}</div>
                                    )}
                                    <p className="text-xs text-stone-300 leading-relaxed line-clamp-4">
                                        {block.content}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Направления */}
            {directions.length > 0 && (
                <section className="max-w-7xl mx-auto px-4 space-y-6">
                    <div className="flex items-end justify-between gap-4">
                        <div>
                            <h2 className="text-2xl font-bold text-stone-900">Направления работы</h2>
                            <p className="text-sm text-stone-600 mt-1">
                                Выберите категорию для перехода к типовым проектам
                            </p>
                        </div>
                        <Link
                            to="/catalog"
                            className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-amber-700 hover:underline"
                        >
                            Весь каталог
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {directions.map((dir) => (
                            <Link
                                key={dir.id}
                                to={`/catalog?directionSlug=${dir.slug}`}
                                className="group bg-white rounded-2xl border border-stone-200 p-6 hover:border-amber-600 hover:shadow-md transition-all flex flex-col justify-between"
                            >
                                <div>
                                    <div className="text-xs font-medium text-amber-700 uppercase tracking-wider mb-1">
                                        Категорий: {dir.categoriesCount}
                                    </div>
                                    <h3 className="text-lg font-semibold text-stone-900 group-hover:text-amber-700 transition-colors">
                                        {dir.name}
                                    </h3>
                                    {dir.description && (
                                        <p className="text-sm text-stone-600 mt-2 line-clamp-3">{dir.description}</p>
                                    )}
                                </div>

                                <div className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-amber-700">
                                    Смотреть проекты
                                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {/* Популярные проекты */}
            {featuredProjects.length > 0 && (
                <section className="max-w-7xl mx-auto px-4 space-y-6">
                    <div className="flex items-end justify-between gap-4">
                        <div>
                            <h2 className="text-2xl font-bold text-stone-900">Популярные проекты</h2>
                            <p className="text-sm text-stone-600 mt-1">
                                Востребованные модели каталога с расчётом стоимости
                            </p>
                        </div>
                        <Link
                            to="/catalog?featuredOnly=true"
                            className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-amber-700 hover:underline"
                        >
                            Все хиты
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {featuredProjects.slice(0, 6).map((project) => (
                            <ProjectCard key={project.id} project={project} />
                        ))}
                    </div>
                </section>
            )}

            {/* Последние выполненные работы */}
            {works.length > 0 && (
                <section className="max-w-7xl mx-auto px-4 space-y-6">
                    <div className="flex items-end justify-between gap-4">
                        <div>
                            <h2 className="text-2xl font-bold text-stone-900">Выполненные работы</h2>
                            <p className="text-sm text-stone-600 mt-1">
                                Реальные объекты, сданные заказчикам
                            </p>
                        </div>
                        <Link
                            to="/works"
                            className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-amber-700 hover:underline"
                        >
                            Всё портфолио
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {works.slice(0, 3).map((work) => (
                            <WorkCard key={work.id} work={work} />
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}