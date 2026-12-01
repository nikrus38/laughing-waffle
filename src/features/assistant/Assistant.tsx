import React, { useEffect, useRef, useState } from 'react';
import { PaperAirplaneIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { api } from '../../shared/api/client';
import { useStore } from '../../shared/store/useStore';

type ChatMode = 'rules' | 'ai';

interface ChatMessage {
  id: number;
  role: 'user' | 'assistant';
  text: string;
  ts: number;
}

const SUGGESTIONS = [
  'Как получить FinCoin?',
  'Как работает подбор задач?',
  'Что в этике ИИ?',
  'Как опубликовать задачу?',
];

const Assistant: React.FC = () => {
  const user = useStore((s) => s.user);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<ChatMode>('rules');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    api
      .get<{ messages: ChatMessage[] }>('/api/assistant/')
      .then((payload) => {
        if (!cancelled) setMessages(payload.messages);
      })
      .catch(() => setError('История не загрузилась. Можно писать — ответы сохранятся.'));
    window.setTimeout(() => inputRef.current?.focus(), 120);
    return () => {
      cancelled = true;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, open, loading]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const send = async (value: string) => {
    const clean = value.trim();
    if (!clean || loading) return;

    setText('');
    setLoading(true);
    setError(null);
    try {
      const payload = await api.post<{ messages: ChatMessage[] }>('/api/assistant/', {
        text: clean,
        mode,
      });
      setMessages((current) => [...current, ...payload.messages]);
    } catch {
      setError('Ответ не пришёл. Проверьте соединение и попробуйте снова.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Открыть чат с Котом Фиником"
          className="fixed bottom-[calc(86px+env(safe-area-inset-bottom))] right-4 z-10 flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-[0_14px_30px_-10px_rgba(11,31,58,0.55)] ring-1 ring-slate-200 transition-transform hover:scale-105 lg:bottom-6 lg:right-6"
        >
          <span
            className="absolute inset-0 rounded-full"
            style={{ boxShadow: '0 0 0 6px rgba(1,152,175,0.12)' }}
            aria-hidden="true"
          />
          <img
            src="/static/web/brand/finik.svg"
            alt=""
            className="h-11 w-11 rounded-full object-contain"
          />
          <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3 rounded-full border-2 border-white bg-[color:var(--mint)]" />
        </button>
      )}

      {open && (
        <section
          className="fixed inset-x-3 bottom-[calc(80px+env(safe-area-inset-bottom))] z-40 flex h-[68vh] max-h-[calc(100vh-150px)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_60px_-24px_rgba(11,31,58,0.55)] lg:inset-x-auto lg:bottom-6 lg:right-6 lg:h-[560px] lg:max-h-[calc(100vh-48px)] lg:w-[380px]"
          aria-label="Чат с Котом Фиником"
        >
          <header className="flex items-center gap-2.5 border-b border-slate-100 bg-[#f7f9fc] px-3 py-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white ring-1 ring-slate-200">
              <img src="/static/web/brand/finik.svg" alt="" className="h-7 w-7" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[color:var(--ink)]">Кот Финик</p>
              <p className="text-[10px] text-slate-500">помощник по платформе</p>
            </div>

            <div className="flex rounded-lg border border-slate-200 bg-white p-0.5" role="group" aria-label="Режим ответов">
              {(
                [
                  ['rules', 'Простой'],
                  ['ai', 'ИИ'],
                ] as Array<[ChatMode, string]>
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setMode(value)}
                  aria-pressed={mode === value}
                  className={[
                    'min-h-[26px] rounded-md px-2 text-[10px] font-medium transition-colors',
                    mode === value
                      ? 'bg-[color:var(--brand)] text-white'
                      : 'text-slate-500 hover:text-[color:var(--ink)]',
                  ].join(' ')}
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Закрыть чат"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            >
              <XMarkIcon className="h-4 w-4" aria-hidden="true" />
            </button>
          </header>

          <div ref={listRef} className="flex-1 space-y-2.5 overflow-y-auto px-3 py-3">
            {messages.length === 0 && (
              <>
                <div className="rounded-xl bg-[#f4f7fb] px-3 py-2 text-[11.5px] leading-snug text-slate-600">
                  Здравствуйте, {user.displayName.split(' ')[0]}! Я Кот Финик. Помогаю с консолью:
                  FinCoin, подбор задач, этика, профиль и кабинет партнёра. Учебные задачи не решаю.
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTIONS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => void send(item)}
                      className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[10.5px] text-slate-600 transition-colors hover:border-[color:var(--brand)] hover:text-[color:var(--brand)]"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </>
            )}

            {messages.map((message) => (
              <div
                key={message.id}
                className={message.role === 'user' ? 'flex justify-end' : 'flex justify-start'}
              >
                <p
                  className={[
                    'max-w-[85%] whitespace-pre-line rounded-xl px-3 py-2 text-[11.5px] leading-snug',
                    message.role === 'user'
                      ? 'text-white'
                      : 'bg-[#f4f7fb] text-slate-700',
                  ].join(' ')}
                  style={message.role === 'user' ? { background: 'var(--brand)' } : undefined}
                >
                  {message.text}
                </p>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <span className="rounded-xl bg-[#f4f7fb] px-3 py-2 text-[11.5px] text-slate-400">
                  Финик печатает…
                </span>
              </div>
            )}

            {error && <p className="text-[10.5px] text-[color:var(--danger)]">{error}</p>}
          </div>

          <div className="border-t border-slate-100 p-2.5">
            <form
              className="flex items-center gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                void send(text);
              }}
            >
              <input
                ref={inputRef}
                value={text}
                onChange={(event) => setText(event.target.value)}
                maxLength={1000}
                placeholder={mode === 'ai' ? 'Опишите ситуацию…' : 'Спросите про платформу…'}
                aria-label="Сообщение Коту Финику"
                className="min-h-[40px] w-full rounded-xl border border-slate-300 px-3 text-xs text-[color:var(--ink)] outline-none focus:border-[color:var(--brand)] focus:ring-2 focus:ring-[color:var(--brand)]/15"
              />
              <button
                type="submit"
                disabled={!text.trim() || loading}
                aria-label="Отправить"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white transition-opacity disabled:opacity-40"
                style={{ background: 'var(--brand)' }}
              >
                <PaperAirplaneIcon className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
            <p className="mt-1.5 text-[9.5px] leading-snug text-slate-400">
              {mode === 'ai'
                ? 'ИИ-режим сохраняет контекст диалога; модель подключим отдельно.'
                : 'Простой режим отвечает по фразам. Не понял — попросит сформулировать иначе.'}
            </p>
          </div>
        </section>
      )}
    </>
  );
};

export default Assistant;
