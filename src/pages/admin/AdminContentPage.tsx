import {
    AlertCircle,
    BookOpen,
    ExternalLink,
    HelpCircle,
    LayoutTemplate,
    MapPin,
    Pencil,
    Plus,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { extractApiError } from '../../abstraction/apiClient';
import {
    ArticleFormModal,
    ContactFormModal,
    ContentBlockFormModal,
    FaqFormModal,
} from '../../features/admin/content/ContentModals';
import {
    useDeleteArticle,
    useDeleteContact,
    useDeleteContentBlock,
    useDeleteFaq,
} from '../../features/admin/content/useAdminContent';
import { useDirections } from '../../features/catalog/useDirections';
import type { ContentBlockDto, FaqDto, SiteContactDto } from '../../features/content/content.types';
import { useArticles } from '../../features/content/useArticles';
import { useContacts } from '../../features/content/useContacts';
import { useContentBlocks } from '../../features/content/useContentBlocks';
import { useFaq } from '../../features/content/useFaq';
import { formatRuDate } from '../../features/portfolio/WorkCard';

type ContentTab = 'articles' | 'faq' | 'blocks' | 'contacts';

export function AdminContentPage() {
    const [activeTab, setActiveTab] = useState<ContentTab>('articles');
    const [actionError, setActionError] = useState<string | null>(null);

    const { data: directions = [] } = useDirections();
    const { data: articles = [], isLoading: articlesLoading } = useArticles();
    const { data: faqs = [], isLoading: faqsLoading } = useFaq();
    const { data: blocks = [], isLoading: blocksLoading } = useContentBlocks();
    const { data: contacts = [], isLoading: contactsLoading } = useContacts();

    const deleteArticle = useDeleteArticle();
    const deleteFaq = useDeleteFaq();
    const deleteBlock = useDeleteContentBlock();
    const deleteContact = useDeleteContact();

    const [articleModal, setArticleModal] = useState<{ open: boolean; slug?: string }>({ open: false });
    const [faqModal, setFaqModal] = useState<{ open: boolean; item?: FaqDto }>({ open: false });
    const [blockModal, setBlockModal] = useState<{ open: boolean; item?: ContentBlockDto }>({
        open: false,
    });
    const [contactModal, setContactModal] = useState<{ open: boolean; item?: SiteContactDto }>({
        open: false,
    });

    const handleDelete = async (label: string, fn: () => Promise<unknown>) => {
        if (!window.confirm(`Удалить «${label}»?`)) return;
        setActionError(null);
        try {
            await fn();
        } catch (error) {
            setActionError(extractApiError(error).message);
        }
    };

    const tabClass = (tab: ContentTab) =>
        `inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
            activeTab === tab
                ? 'bg-stone-900 text-white'
                : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
        }`;

    return (
        <div className="max-w-7xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-stone-900">Контент, FAQ и контакты</h1>
                    <p className="text-sm text-stone-500 mt-1">
                        Редактирование статей блога, ответов FAQ, текстовых блоков главной и офисов
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => {
                        if (activeTab === 'articles') setArticleModal({ open: true });
                        if (activeTab === 'faq') setFaqModal({ open: true });
                        if (activeTab === 'blocks') setBlockModal({ open: true });
                        if (activeTab === 'contacts') setContactModal({ open: true });
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-700 text-white text-sm font-medium hover:bg-amber-800 transition-colors cursor-pointer"
                >
                    <Plus className="w-4 h-4" />
                    {activeTab === 'articles' && 'Добавить статью'}
                    {activeTab === 'faq' && 'Добавить вопрос'}
                    {activeTab === 'blocks' && 'Добавить блок'}
                    {activeTab === 'contacts' && 'Добавить офис'}
                </button>
            </div>

            {/* Вкладки */}
            <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => setActiveTab('articles')} className={tabClass('articles')}>
                    <BookOpen className="w-4 h-4" />
                    Статьи ({articles.length})
                </button>
                <button type="button" onClick={() => setActiveTab('faq')} className={tabClass('faq')}>
                    <HelpCircle className="w-4 h-4" />
                    FAQ ({faqs.length})
                </button>
                <button type="button" onClick={() => setActiveTab('blocks')} className={tabClass('blocks')}>
                    <LayoutTemplate className="w-4 h-4" />
                    Блоки главной ({blocks.length})
                </button>
                <button type="button" onClick={() => setActiveTab('contacts')} className={tabClass('contacts')}>
                    <MapPin className="w-4 h-4" />
                    Контакты ({contacts.length})
                </button>
            </div>

            {actionError && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {actionError}
                </div>
            )}

            {/* 1. Статьи */}
            {activeTab === 'articles' && (
                <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
                    {articlesLoading ? (
                        <div className="p-6 text-sm text-stone-500">Загрузка статей...</div>
                    ) : articles.length === 0 ? (
                        <div className="p-8 text-center text-sm text-stone-500">Статей пока нет.</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
                                <tr>
                                    <th className="px-5 py-3">Статья</th>
                                    <th className="px-5 py-3">Направление</th>
                                    <th className="px-5 py-3">Опубликована</th>
                                    <th className="px-5 py-3 text-right">Действия</th>
                                </tr>
                                </thead>
                                <tbody className="divide-y divide-stone-100">
                                {articles.map((art) => (
                                    <tr key={art.id} className="hover:bg-stone-50/70">
                                        <td className="px-5 py-3.5">
                                            <div className="font-medium text-stone-900">{art.title}</div>
                                            <div className="text-xs text-stone-400 font-mono">/{art.slug}</div>
                                        </td>
                                        <td className="px-5 py-3.5 text-stone-600">{art.directionName || 'Общая'}</td>
                                        <td className="px-5 py-3.5 text-stone-500">
                                            {formatRuDate(art.publishedAt) || '—'}
                                        </td>
                                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                                            <div className="inline-flex items-center gap-1.5">
                                                <Link
                                                    to={`/articles/${art.slug}`}
                                                    target="_blank"
                                                    className="p-2 rounded-lg text-stone-400 hover:text-stone-900 hover:bg-stone-100"
                                                >
                                                    <ExternalLink className="w-4 h-4" />
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => setArticleModal({ open: true, slug: art.slug })}
                                                    className="p-2 rounded-lg text-stone-600 hover:text-amber-700 hover:bg-amber-50 cursor-pointer"
                                                >
                                                    <Pencil className="w-4 h-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDelete(art.title, () => deleteArticle.mutateAsync(art.id))
                                                    }
                                                    className="p-2 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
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

            {/* 2. FAQ */}
            {activeTab === 'faq' && (
                <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
                    {faqsLoading ? (
                        <div className="p-6 text-sm text-stone-500">Загрузка FAQ...</div>
                    ) : faqs.length === 0 ? (
                        <div className="p-8 text-center text-sm text-stone-500">Вопросов пока нет.</div>
                    ) : (
                        <div className="divide-y divide-stone-100">
                            {faqs.map((item) => (
                                <div
                                    key={item.id}
                                    className="p-5 flex items-start justify-between gap-4 hover:bg-stone-50/70"
                                >
                                    <div className="space-y-1">
                                        {item.directionName && (
                                            <div className="text-xs font-medium text-amber-700">{item.directionName}</div>
                                        )}
                                        <div className="font-medium text-stone-900">{item.question}</div>
                                        <p className="text-sm text-stone-600 line-clamp-2">{item.answer}</p>
                                    </div>
                                    <div className="inline-flex items-center gap-1.5 shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => setFaqModal({ open: true, item })}
                                            className="p-2 rounded-lg text-stone-600 hover:text-amber-700 hover:bg-amber-50 cursor-pointer"
                                        >
                                            <Pencil className="w-4 h-4" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleDelete(item.question, () => deleteFaq.mutateAsync(item.id))
                                            }
                                            className="p-2 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* 3. Блоки контента */}
            {activeTab === 'blocks' && (
                <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
                    {blocksLoading ? (
                        <div className="p-6 text-sm text-stone-500">Загрузка блоков...</div>
                    ) : blocks.length === 0 ? (
                        <div className="p-8 text-center text-sm text-stone-500">Блоков пока нет.</div>
                    ) : (
                        <div className="divide-y divide-stone-100">
                            {blocks.map((block) => (
                                <div
                                    key={block.id}
                                    className="p-5 flex items-start justify-between gap-4 hover:bg-stone-50/70"
                                >
                                    <div className="space-y-1">
                                        <div className="inline-flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-stone-100 text-stone-700 font-mono text-xs">
                        {block.blockKey ?? block.key ?? `#${block.id}`}
                      </span>
                                            <span className="text-xs text-stone-400">Порядок: {block.sortOrder}</span>
                                        </div>
                                        {block.title && <div className="font-medium text-stone-900">{block.title}</div>}
                                        <p className="text-sm text-stone-600 line-clamp-2">{block.content}</p>
                                    </div>
                                    <div className="inline-flex items-center gap-1.5 shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => setBlockModal({ open: true, item: block })}
                                            className="p-2 rounded-lg text-stone-600 hover:text-amber-700 hover:bg-amber-50 cursor-pointer"
                                        >
                                            <Pencil className="w-4 h-4" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleDelete(block.title || block.blockKey || `#${block.id}`, () =>
                                                    deleteBlock.mutateAsync(block.id),
                                                )
                                            }
                                            className="p-2 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* 4. Контакты */}
            {activeTab === 'contacts' && (
                <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
                    {contactsLoading ? (
                        <div className="p-6 text-sm text-stone-500">Загрузка контактов...</div>
                    ) : contacts.length === 0 ? (
                        <div className="p-8 text-center text-sm text-stone-500">Офисов пока нет.</div>
                    ) : (
                        <div className="divide-y divide-stone-100">
                            {contacts.map((office) => (
                                <div
                                    key={office.id}
                                    className="p-5 flex items-start justify-between gap-4 hover:bg-stone-50/70"
                                >
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium text-stone-900">{office.title}</span>
                                            {office.isPrimary && (
                                                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-medium">
                          Основной
                        </span>
                                            )}
                                        </div>
                                        <div className="text-sm text-stone-600">{office.address}</div>
                                        <div className="text-xs text-stone-500">
                                            {office.phone}
                                            {office.email ? ` · ${office.email}` : ''}
                                            {office.workingHours ? ` · ${office.workingHours}` : ''}
                                        </div>
                                    </div>
                                    <div className="inline-flex items-center gap-1.5 shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => setContactModal({ open: true, item: office })}
                                            className="p-2 rounded-lg text-stone-600 hover:text-amber-700 hover:bg-amber-50 cursor-pointer"
                                        >
                                            <Pencil className="w-4 h-4" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleDelete(office.title, () => deleteContact.mutateAsync(office.id))
                                            }
                                            className="p-2 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Модалки */}
            {articleModal.open && (
                <ArticleFormModal
                    directions={directions}
                    editingSlug={articleModal.slug}
                    onClose={() => setArticleModal({ open: false })}
                />
            )}
            {faqModal.open && (
                <FaqFormModal
                    directions={directions}
                    faq={faqModal.item}
                    onClose={() => setFaqModal({ open: false })}
                />
            )}
            {blockModal.open && (
                <ContentBlockFormModal
                    block={blockModal.item}
                    onClose={() => setBlockModal({ open: false })}
                />
            )}
            {contactModal.open && (
                <ContactFormModal
                    contact={contactModal.item}
                    onClose={() => setContactModal({ open: false })}
                />
            )}
        </div>
    );
}