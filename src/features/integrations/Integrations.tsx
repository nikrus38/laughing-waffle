import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ChatBubbleLeftRightIcon,
  EnvelopeIcon,
  DevicePhoneMobileIcon,
  CheckCircleIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import { emailStatus, pwaStatus, telegramStatus, type ChannelStatus } from '../../domain/integrations';
import { api } from '../../shared/api/client';

interface ChannelStatePayload {
  telegram: { configured: boolean; linked: boolean; username: string; linkedAt: string | null };
  email: { configured: boolean; backend: string; from: string; host: string; port: number };
}

interface ConsentPayload {
  accepted: boolean;
  acceptedAt: string | null;
  documentUrl: string;
  documentDate: string;
}

const TONE: Record<ChannelStatus['state'], string> = {
  active: 'bg-[var(--mint-soft)] text-[#056a78]',
  available: 'bg-[color:var(--brand-soft)] text-[color:var(--brand)]',
  setup: 'bg-slate-100 text-slate-500',
};

const STATUS_ICON = {
  active: CheckCircleIcon,
  available: CheckCircleIcon,
  setup: ClockIcon,
};

const Integrations: React.FC = () => {
  const [consent, setConsent] = useState<ConsentPayload & { loading: boolean }>({
    accepted: false,
    acceptedAt: null,
    documentUrl: '/consent/',
    documentDate: '',
    loading: true,
  });
  const [modalOpen, setModalOpen] = useState(false);
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [consentError, setConsentError] = useState<string | null>(null);
  const [channelState, setChannelState] = useState<ChannelStatePayload | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    api
      .get<ConsentPayload>('/api/consent/')
      .then((data) => {
        if (cancelled) return;
        setConsent({ ...data, loading: false });
        if (!data.accepted) setModalOpen(true);
      })
      .catch(() => {
        if (!cancelled) setConsent((current) => ({ ...current, loading: false }));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    api
      .get<ChannelStatePayload>('/api/integrations/')
      .then(setChannelState)
      .catch(() => setChannelState(null));
  }, []);

  const connectTelegram = async () => {
    setBusy('telegram');
    setNotice(null);
    try {
      const data = await api.post<{ url: string }>('/api/integrations/telegram/');
      window.open(data.url, '_blank', 'noopener');
      setNotice('??????? Telegram. ??????? ??????? ? ???? ? ????? ? ??????? ?????????? ???.');
    } catch {
      setNotice('?? ??????? ???????? ??????: ?????????, ??? ????? ???? ????? ?? ???????.');
    } finally {
      setBusy(null);
    }
  };

  const unlinkTelegram = async () => {
    setBusy('telegram');
    try {
      const data = await api.post<ChannelStatePayload['telegram']>('/api/integrations/telegram/unlink/');
      setChannelState((current) => (current ? { ...current, telegram: data } : current));
      setNotice('Telegram ???????. ??????????? ?????? ?? ????????.');
    } catch {
      setNotice('?? ??????? ???????? Telegram.');
    } finally {
      setBusy(null);
    }
  };

  const sendTestEmail = async () => {
    setBusy('email');
    setNotice(null);
    try {
      const data = await api.post<{ to: string }>('/api/integrations/email/test/');
      setNotice(`?????? ?????????? ?? ${data.to}. ????????? ???????? ? ????? ??????.`);
    } catch {
      setNotice('????? ?? ???????????: SMTP ???????? ???????. ??????????? ? ? ????? ???????.');
    } finally {
      setBusy(null);
    }
  };

  const confirmConsent = async () => {
    setSaving(true);
    setConsentError(null);
    try {
      const data = await api.post<ConsentPayload>('/api/consent/', { accepted: true });
      setConsent({ ...data, loading: false });
      setModalOpen(false);
      setChecked(false);
    } catch {
      setConsentError('Не удалось сохранить согласие. Повторите попытку.');
    } finally {
      setSaving(false);
    }
  };

  const { telegram, email, pwa } = useMemo(() => {
    const webApp = (
      window as unknown as { Telegram?: { WebApp?: { initData?: string } } }
    ).Telegram?.WebApp;
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean((navigator as unknown as { standalone?: boolean }).standalone);

    const input = {
      inTelegram: Boolean(webApp?.initData),
      standalone,
      botReady: Boolean(channelState?.telegram.configured),
      mailReady: Boolean(channelState?.email.configured),
      telegramLinked: Boolean(channelState?.telegram.linked),
    };

    return {
      telegram: telegramStatus(input),
      email: emailStatus(input),
      pwa: pwaStatus(input),
    };
  }, [channelState]);

  const channels = [
    {
      id: 'telegram',
      title: 'Telegram',
      icon: ChatBubbleLeftRightIcon,
      status: telegram,
      action: 'Открыть мини-приложение',
      href: '/install/',
    },
    {
      id: 'email',
      title: 'Почта',
      icon: EnvelopeIcon,
      status: email,
      action: 'Как подключим',
      href: '/docs/',
    },
    {
      id: 'pwa',
      title: 'Приложение',
      icon: DevicePhoneMobileIcon,
      status: pwa,
      action: 'Инструкция',
      href: '/install/',
    },
  ];

  return (
    <div>
      <header className="mb-4">
        <h1 className="text-xl font-bold text-[color:var(--ink)] lg:text-2xl">Интеграции</h1>
        <p className="mt-1 max-w-xl text-sm text-[color:var(--ink-muted)]">
          Каналы, через которые ФинТвин сможет напомнить о задаче, отклике или дедлайне.
          Сейчас работает только часть каналов — ниже честные статусы.
        </p>
      </header>

      {notice && (
        <p className="mb-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11.5px] text-slate-600">
          {notice}
        </p>
      )}

      {!consent.loading && consent.accepted && (
        <p className="mb-3 flex flex-wrap items-center gap-1 text-[10.5px] text-slate-500">
          Согласие на обработку данных получено
          {consent.acceptedAt ? ` · ${consent.acceptedAt}` : ''} ·
          <a
            href={consent.documentUrl}
            target="_blank"
            rel="noopener"
            className="font-medium text-slate-600 underline underline-offset-2 hover:text-[color:var(--brand)]"
          >
            документ
          </a>
        </p>
      )}

      {!consent.loading && !consent.accepted && !modalOpen && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[color:var(--gold-soft)] bg-[color:var(--gold-soft)]/50 px-3 py-2 text-[11px] text-[#8a6209]">
          <span>Согласие на обработку данных не подтверждено — каналы не подключатся.</span>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="font-semibold underline underline-offset-2"
          >
            Подтвердить
          </button>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        {channels.map((channel) => {
          const Icon = channel.icon;
          const StatusIcon = STATUS_ICON[channel.status.state];
          return (
            <section key={channel.id} className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-start justify-between gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-50 text-slate-600">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span
                  className={[
                    'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium',
                    TONE[channel.status.state],
                  ].join(' ')}
                >
                  <StatusIcon className="h-3 w-3" aria-hidden="true" />
                  {channel.status.label}
                </span>
              </div>

              <h2 className="mt-3 text-sm font-semibold text-[color:var(--ink)]">{channel.title}</h2>
              <p className="mt-1 min-h-[48px] text-[11.5px] leading-snug text-slate-500">
                {channel.status.hint}
              </p>

              {channel.id === 'telegram' && channelState?.telegram.configured && (
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={connectTelegram}
                    disabled={busy === 'telegram'}
                    className="inline-flex min-h-[44px] items-center rounded-lg bg-[color:var(--brand)] px-3 text-[11px] font-semibold text-white transition-opacity disabled:opacity-60"
                  >
                    {channelState.telegram.linked ? 'Перепривязать' : 'Подключить Telegram'}
                  </button>
                  {channelState.telegram.linked && (
                    <button
                      type="button"
                      onClick={unlinkTelegram}
                      disabled={busy === 'telegram'}
                      className="inline-flex min-h-[44px] items-center text-[11px] font-medium text-slate-500 underline underline-offset-4"
                    >
                      Отвязать
                    </button>
                  )}
                </div>
              )}

              {channel.id === 'telegram' && !channelState?.telegram.configured && (
                <a
                  href={channel.href}
                  className="mt-2 inline-flex min-h-[44px] items-center text-[11px] font-medium text-slate-500 underline-offset-4 transition-colors hover:text-[color:var(--brand)] hover:underline"
                >
                  Как подключить
                </a>
              )}

              {channel.id === 'email' && channelState?.email.configured && (
                <button
                  type="button"
                  onClick={sendTestEmail}
                  disabled={busy === 'email'}
                  className="mt-2 inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 px-3 text-[11px] font-semibold text-slate-600 transition-colors hover:border-[color:var(--brand)] hover:text-[color:var(--brand)] disabled:opacity-60"
                >
                  Отправить тестовое письмо
                </button>
              )}

              {(channel.id === 'pwa' || (channel.id === 'email' && !channelState?.email.configured)) && (
                <a
                  href={channel.href}
                  className="mt-2 inline-flex min-h-[44px] items-center text-[11px] font-medium text-slate-500 underline-offset-4 transition-colors hover:text-[color:var(--brand)] hover:underline"
                >
                  {channel.action}
                </a>
              )}
            </section>
          );
        })}
      </div>

      <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-[color:var(--ink)]">Что будет приходить</h2>
        <p className="mt-1 text-[11px] text-slate-500">
          Напоминания появятся вместе с ботом и почтой. Ниже — согласованный список, чтобы не
          присылать лишнего.
        </p>

        <ul className="mt-3 space-y-2 text-[12px]">
          {[
            ['Студенту', 'задача на вырост без отклика и напоминание пройти микромодуль из зоны роста'],
            ['Партнёру', 'новые отклики на свои задачи одним сообщением в день'],
            ['Всем', 'доступность платформы: только при инциденте, не чаще одного раза'],
          ].map(([who, text]) => (
            <li key={who} className="flex gap-2">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[color:var(--mint)]" aria-hidden="true" />
              <span>
                <strong className="font-semibold text-[color:var(--ink)]">{who}.</strong>{' '}
                <span className="text-slate-600">{text}</span>
              </span>
            </li>
          ))}
        </ul>

        <p className="mt-4 border-t border-slate-100 pt-3 text-[10.5px] leading-snug text-slate-500">
          Telegram привязывается одноразовой ссылкой на бота, письма уходят с адреса
          notifications@finunitwini.duckdns.org. Пароль и токен на клиент не попадают,
          а данные Telegram мы не читаем: сохраняется только id чата для уведомлений.
        </p>
      </section>

      {modalOpen &&
        createPortal(
        <div
          className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-slate-900/40 p-3 sm:items-center"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) setModalOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="consent-title"
            className="my-auto w-full max-w-[460px] rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_24px_60px_-24px_rgba(11,31,58,0.6)]"
          >
            <h2 id="consent-title" className="text-base font-semibold text-[color:var(--ink)]">
              Персональные данные
            </h2>
            <p className="mt-2 text-[12px] leading-snug text-slate-600">
              Чтобы присылать напоминания, платформа хранит только контакт: адрес почты или
              идентификатор чата Telegram. Без согласия каналы не подключаются, остальная
              консоль работает как обычно.
            </p>

            <a
              href={consent.documentUrl}
              target="_blank"
              rel="noopener"
              className="mt-3 inline-flex text-[12px] font-medium text-[color:var(--brand)] underline underline-offset-2"
            >
              Согласие на обработку персональных данных
            </a>

            <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 p-3">
              <input
                type="checkbox"
                checked={checked}
                onChange={(event) => setChecked(event.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0"
                style={{ accentColor: 'var(--brand)' }}
              />
              <span className="text-[11.5px] leading-snug text-slate-600">
                Я прочитал(а) документ и согласен(на) на обработку персональных данных для
                напоминаний. Согласие можно отозвать в любой момент.
              </span>
            </label>

            {consentError && (
              <p className="mt-2 text-[11px] text-[color:var(--danger)]">{consentError}</p>
            )}

            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="min-h-[40px] rounded-xl border border-slate-300 px-4 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50"
              >
                Позже
              </button>
              <button
                type="button"
                onClick={() => void confirmConsent()}
                disabled={!checked || saving}
                className="min-h-[40px] rounded-xl px-4 text-xs font-semibold text-white transition-opacity disabled:opacity-40"
                style={{ background: 'var(--brand)' }}
              >
                {saving ? 'Сохраняем…' : 'Подтвердить'}
              </button>
            </div>

            <p className="mt-3 text-[10px] leading-snug text-slate-400">
              Версия документа {consent.documentDate || ''}. При изменении текста согласие
              запрашивается заново.
            </p>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
};

export default Integrations;
