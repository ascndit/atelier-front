import { X } from 'lucide-react';
import { useEffect } from 'react';
import { CallbackRequestForm } from './CallbackRequestForm';

interface CallbackRequestModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    subtitle?: string;
    projectId?: number;
    projectTitle?: string;
}

export function CallbackRequestModal({
                                         isOpen,
                                         onClose,
                                         title = 'Вызвать замерщика',
                                         subtitle = 'Оставьте контакты — перезвоним, ответим на вопросы и согласуем время замера.',
                                         projectId,
                                         projectTitle,
                                     }: CallbackRequestModalProps) {
    useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-xs p-4"
            onClick={onClose}
        >
            <div
                className="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-stone-200 overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="px-6 py-4 border-b border-stone-100 flex items-start justify-between gap-4">
                    <div>
                        <h2 className="text-lg font-semibold text-stone-900">{title}</h2>
                        <p className="text-xs text-stone-500 mt-0.5">{subtitle}</p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
                        aria-label="Закрыть"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6">
                    <CallbackRequestForm
                        projectId={projectId}
                        projectTitle={projectTitle}
                        onClose={onClose}
                    />
                </div>
            </div>
        </div>
    );
}