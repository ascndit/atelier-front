import { AlertCircle, CheckCircle2, Loader2, Send } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { extractApiError } from '../../abstraction/apiClient';
import { useDirections } from '../catalog/useDirections';
import type { CreatedCallbackRequestDto } from './requests.types';
import { useCreateRequest } from './useCreateRequest';

interface CallbackRequestFormProps {
    projectId?: number;
    projectTitle?: string;
    defaultDirectionId?: number;
    onClose?: () => void;
}

export function CallbackRequestForm({
                                        projectId,
                                        projectTitle,
                                        defaultDirectionId,
                                        onClose,
                                    }: CallbackRequestFormProps) {
    const location = useLocation();
    const { data: directions = [] } = useDirections();
    const mutation = useCreateRequest();

    const [customerName, setCustomerName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [directionId, setDirectionId] = useState<string>(
        defaultDirectionId ? String(defaultDirectionId) : '',
    );
    const [comment, setComment] = useState('');
    const [createdRequest, setCreatedRequest] = useState<CreatedCallbackRequestDto | null>(null);
    const [formError, setFormError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setFormError(null);
        setFieldErrors({});

        try {
            const result = await mutation.mutateAsync({
                customerName: customerName.trim(),
                phone: phone.trim(),
                email: email.trim() || null,
                comment: comment.trim() || null,
                directionId: projectId ? null : directionId ? Number(directionId) : null,
                projectId: projectId ?? null,
                sourcePage: `${location.pathname}${location.search}`,
            });

            setCreatedRequest(result);
        } catch (error) {
            const parsed = extractApiError(error);
            setFieldErrors(parsed.fieldErrors);
            if (Object.keys(parsed.fieldErrors).length === 0) {
                setFormError(parsed.message);
            }
        }
    };

    const handleReset = () => {
        setCustomerName('');
        setPhone('');
        setEmail('');
        setComment('');
        setCreatedRequest(null);
        setFormError(null);
        setFieldErrors({});
    };

    if (createdRequest) {
        return (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 space-y-4">
                <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                        <h3 className="font-semibold text-emerald-950">
                            Заявка №{createdRequest.id} принята
                        </h3>
                        <p className="text-sm text-emerald-800">
                            Спасибо, {createdRequest.customerName}! Менеджер свяжется с вами по номеру{' '}
                            <span className="font-medium">{createdRequest.phone}</span> в ближайшее рабочее время.
                        </p>
                        <div className="pt-1">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-medium">
                Статус: {createdRequest.statusName}
              </span>
                        </div>
                    </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-1">
                    <button
                        type="button"
                        onClick={handleReset}
                        className="px-4 py-2 rounded-lg bg-white border border-emerald-300 text-emerald-900 text-sm font-medium hover:bg-emerald-100 transition-colors cursor-pointer"
                    >
                        Отправить ещё одну заявку
                    </button>
                    {onClose && (
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-sm font-medium hover:bg-emerald-800 transition-colors cursor-pointer"
                        >
                            Закрыть
                        </button>
                    )}
                </div>
            </div>
        );
    }

    const inputClass = (field: string) =>
        `w-full px-3.5 py-2.5 rounded-xl border text-sm bg-white transition-colors focus:outline-none focus:ring-2 ${
            fieldErrors[field]
                ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                : 'border-stone-300 focus:border-amber-700 focus:ring-amber-100'
        }`;

    return (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {projectTitle && (
                <div className="px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                    Проект к расчёту: <span className="font-semibold">{projectTitle}</span>
                </div>
            )}

            {formError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {formError}
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                        Ваше имя <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Анна Петрова"
                        className={inputClass('customerName')}
                    />
                    {fieldErrors.customerName && (
                        <p className="mt-1 text-xs text-red-600">{fieldErrors.customerName}</p>
                    )}
                </div>

                <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                        Телефон <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+7 (913) 123-45-67"
                        className={inputClass('phone')}
                    />
                    {fieldErrors.phone && <p className="mt-1 text-xs text-red-600">{fieldErrors.phone}</p>}
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">
                        Email (необязательно)
                    </label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@example.com"
                        className={inputClass('email')}
                    />
                    {fieldErrors.email && <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>}
                </div>

                {!projectId && (
                    <div>
                        <label className="block text-xs font-medium text-stone-700 mb-1">
                            Интересующее направление
                        </label>
                        <select
                            value={directionId}
                            onChange={(e) => setDirectionId(e.target.value)}
                            className={inputClass('directionId')}
                        >
                            <option value="">Не выбрано</option>
                            {directions.map((dir) => (
                                <option key={dir.id} value={dir.id}>
                                    {dir.name}
                                </option>
                            ))}
                        </select>
                        {fieldErrors.directionId && (
                            <p className="mt-1 text-xs text-red-600">{fieldErrors.directionId}</p>
                        )}
                    </div>
                )}
            </div>

            <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                    Комментарий (размеры, удобное время замера)
                </label>
                <textarea
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Например: нужен замер кухни 3.2 м в субботу утром"
                    className={inputClass('comment')}
                />
                {fieldErrors.comment && <p className="mt-1 text-xs text-red-600">{fieldErrors.comment}</p>}
            </div>

            <button
                type="submit"
                disabled={mutation.isPending}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-700 text-white text-sm font-medium hover:bg-amber-800 disabled:opacity-60 transition-colors cursor-pointer"
            >
                {mutation.isPending ? (
                    <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Отправка...
                    </>
                ) : (
                    <>
                        <Send className="w-4 h-4" />
                        Отправить заявку
                    </>
                )}
            </button>
        </form>
    );
}