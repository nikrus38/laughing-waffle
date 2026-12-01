import React, { useMemo } from 'react';
import {
  ChatBubbleLeftRightIcon,
  EnvelopeIcon,
  DevicePhoneMobileIcon,
  CheckCircleIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import { emailStatus, pwaStatus, telegramStatus, type ChannelStatus } from '../../domain/integrations';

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
      // Включаются, когда на стенде появятся бот и SMTP.
      botReady: false,
      mailReady: false,
    };

    return {
      telegram: telegramStatus(input),
      email: emailStatus(input),
      pwa: pwaStatus(input),
    };
  }, []);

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

              <a
                href={channel.href}
                className="mt-2 inline-flex min-h-[36px] items-center text-[11px] font-medium text-slate-500 underline-offset-4 transition-colors hover:text-[color:var(--brand)] hover:underline"
              >
                {channel.action}
              </a>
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
          Привязка появится, когда на стенде будут токен бота и SMTP. До этого адрес почты не
          сохраняем и данные Telegram не читаем — собирать контакты, по которым ничего не
          отправляется, нечестно.
        </p>
      </section>
    </div>
  );
};

export default Integrations;
