import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ArrowTopRightOnSquareIcon,
  Squares2X2Icon,
  UserIcon,
  UserCircleIcon,
  HeartIcon,
  WalletIcon,
  ShieldCheckIcon,
  PlusIcon,
  BriefcaseIcon,
  ChartBarIcon,
  BeakerIcon,
  PuzzlePieceIcon,
  MapIcon,
  PlayCircleIcon,
  XMarkIcon,
  CheckIcon,
  LinkIcon,
} from '@heroicons/react/24/outline';
import ProfileMenu from './ProfileMenu';
import ThemeToggle from './ThemeToggle';
import { useStore } from '../store/useStore';

interface TabConfig {
  to: string;
  label: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  accent: string;
  soft: string;
  end: boolean;
}

const STUDENT_TABS: TabConfig[] = [
  { to: '/', label: 'Обзор', icon: Squares2X2Icon, accent: '#233e76', soft: '#e6ebf5', end: true },
  { to: '/twin', label: 'Двойник', icon: UserIcon, accent: '#275e9f', soft: '#e7eef8', end: false },
  { to: '/matcher', label: 'Матч', icon: HeartIcon, accent: '#0198af', soft: '#e2f3f6', end: false },
  { to: '/wallet', label: 'Кошелёк', icon: WalletIcon, accent: '#b07d0a', soft: '#fdf3dc', end: false },
  { to: '/ethics', label: 'Этика', icon: ShieldCheckIcon, accent: '#256569', soft: '#e4f0f0', end: false },
  { to: '/profile', label: 'Профиль', icon: UserCircleIcon, accent: '#275e9f', soft: '#e7eef8', end: false },
  { to: '/integrations', label: 'Интеграции', icon: LinkIcon, accent: '#256569', soft: '#e4f0f0', end: false },
  { to: '/diagnostics', label: 'Диагностика', icon: ChartBarIcon, accent: '#0198af', soft: '#e2f3f6', end: false },
  { to: '/trajectory', label: 'Траектория', icon: MapIcon, accent: '#233e76', soft: '#e6ebf5', end: false },
  { to: '/decomposer', label: 'Декомпозиция', icon: PuzzlePieceIcon, accent: '#275e9f', soft: '#e7eef8', end: false },
  { to: '/patents', label: 'Патенты', icon: BeakerIcon, accent: '#b07d0a', soft: '#fdf3dc', end: false },
  { to: '/demo', label: 'Защита', icon: PlayCircleIcon, accent: '#256569', soft: '#e4f0f0', end: false },
];

const PARTNER_TABS: TabConfig[] = [
  { to: '/', label: 'Обзор', icon: Squares2X2Icon, accent: '#233e76', soft: '#e6ebf5', end: true },
  { to: '/partner/tasks', label: 'Мои задачи', icon: BriefcaseIcon, accent: '#275e9f', soft: '#e7eef8', end: false },
  { to: '/decomposer', label: 'Декомпозиция', icon: PuzzlePieceIcon, accent: '#0198af', soft: '#e2f3f6', end: false },
  { to: '/ethics', label: 'Этика', icon: ShieldCheckIcon, accent: '#256569', soft: '#e4f0f0', end: false },
  { to: '/profile', label: 'Профиль', icon: UserCircleIcon, accent: '#275e9f', soft: '#e7eef8', end: false },
  { to: '/integrations', label: 'Интеграции', icon: LinkIcon, accent: '#256569', soft: '#e4f0f0', end: false },
  { to: '/partner/tasks/new', label: 'Новая задача', icon: PlusIcon, accent: '#0198af', soft: '#e2f3f6', end: false },
  { to: '/diagnostics', label: 'Диагностика', icon: ChartBarIcon, accent: '#0198af', soft: '#e2f3f6', end: false },
  { to: '/trajectory', label: 'Траектория', icon: MapIcon, accent: '#233e76', soft: '#e6ebf5', end: false },
  { to: '/patents', label: 'Патенты', icon: BeakerIcon, accent: '#b07d0a', soft: '#fdf3dc', end: false },
  { to: '/demo', label: 'Защита', icon: PlayCircleIcon, accent: '#256569', soft: '#e4f0f0', end: false },
];

const DEFAULT_PINNED: Record<string, string[]> = {
  student: ['/', '/twin', '/matcher', '/wallet', '/ethics'],
  partner: ['/', '/partner/tasks', '/decomposer', '/ethics', '/demo'],
};

const MAX_TABS = 8;
const STORAGE = 'fintwin-tabs-v1';

const PAGE_TITLES: Record<string, { title: string; hint: string }> = {
  '/': { title: 'Обзор', hint: 'сводка траектории и FinCoin' },
  '/twin': { title: 'Цифровой двойник', hint: 'компетенции и зона роста' },
  '/matcher': { title: 'ИИ-сват', hint: 'задачи партнёров и объяснение матча' },
  '/wallet': { title: 'Кошелёк FinCoin', hint: 'реестр начислений' },
  '/ethics': { title: 'Этика ИИ', hint: 'ценности как правила алгоритма' },
  '/diagnostics': { title: 'Диагностика', hint: 'барьеры, потоки данных, прогноз' },
  '/trajectory': { title: 'Траектория', hint: 'сценарии А, Б, В' },
  '/patents': { title: 'Радар патентов', hint: 'предиктивная наука' },
  '/decomposer': { title: 'Декомпозиция', hint: 'запрос партнёра → учебные кейсы' },
  '/demo': { title: 'Сценарии и защита', hint: 'демо и таймер' },
  '/profile': { title: 'Профиль и настройки', hint: 'данные профиля и доступ' },
  '/integrations': { title: 'Интеграции', hint: 'Telegram, почта и установка приложения' },
  '/partner/tasks': { title: 'Мои задачи', hint: 'задачи партнёра и отклики' },
  '/partner/tasks/new': { title: 'Новая задача', hint: 'публикация запроса индустрии' },
};

/* Монета FinCoin: вектор вместо эмодзи — одинаково выглядит во всех системах. */
const CoinMark: React.FC = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
    <circle cx="6" cy="6" r="5.1" fill="#e5b84b" stroke="#b5842a" strokeWidth="1" />
    <circle cx="6" cy="6" r="2.4" fill="none" stroke="#b5842a" strokeWidth="1" opacity="0.6" />
  </svg>
);

/* Мини-окно терминала: ведёт на отдельный сайт API в новой вкладке. */
const ApiBadge: React.FC<{ className?: string }> = ({ className }) => (
  <a
    href="/developers/"
    target="_blank"
    rel="noopener"
    className={['api-badge shrink-0', className].filter(Boolean).join(' ')}
    aria-label="API для разработчиков: справочник, статус и лимиты"
    title="API, документация и статус"
  >
    <span className="api-badge-bar" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
    <span className="api-badge-label" aria-hidden="true">
      api<span className="api-badge-caret">_</span>
    </span>
  </a>
);

function loadPinned(role: string, catalog: TabConfig[]): string[] {
  try {
    const raw = window.localStorage.getItem(`${STORAGE}:${role}`);
    const saved = raw ? (JSON.parse(raw) as string[]) : null;
    const valid = (saved ?? []).filter((to) => catalog.some((tab) => tab.to === to));
    if (valid.length > 0) return valid.slice(0, MAX_TABS);
  } catch {
    /* приватный режим — работаем на значениях по умолчанию */
  }
  return DEFAULT_PINNED[role] ?? ['/'];
}

const TopBar: React.FC = () => {
  const user = useStore((s) => s.user);
  const balance = useStore((s) => s.finCoinBalance);
  const userRole = useStore((s) => s.userRole);
  const account = useStore((s) => s.account);
  const location = useLocation();

  const isPartner = userRole === 'partner';
  const catalog = isPartner ? PARTNER_TABS : STUDENT_TABS;

  const [plusOpen, setPlusOpen] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const plusRef = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState<string[]>(() => loadPinned(userRole, catalog));

  useEffect(() => {
    try {
      window.localStorage.setItem(`${STORAGE}:${userRole}`, JSON.stringify(pinned));
    } catch {
      /* без localStorage вкладки живут до перезагрузки */
    }
  }, [pinned, userRole]);

  useEffect(() => {
    if (!plusOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!plusRef.current?.contains(event.target as Node)) setPlusOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPlusOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [plusOpen]);

  useEffect(() => setPlusOpen(false), [location.pathname]);

  const tabs = useMemo(
    () => pinned.map((to) => catalog.find((tab) => tab.to === to)).filter(Boolean) as TabConfig[],
    [pinned, catalog],
  );

  const addTab = (to: string) => {
    setPinned((current) => {
      if (current.includes(to)) return current;
      if (current.length >= MAX_TABS) return current;
      return [...current, to];
    });
  };

  const removeTab = (to: string) => {
    setPinned((current) => (current.length > 1 ? current.filter((item) => item !== to) : current));
  };

  const initials = user.displayName
    .split(' ')
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('');

  const firstName = user.displayName.split(' ')[0] ?? user.displayName;

  const page =
    location.pathname === '/' && isPartner
      ? { title: 'Обзор партнёра', hint: 'задачи, отклики и спрос на компетенции' }
      : PAGE_TITLES[location.pathname] ??
        (location.pathname.startsWith('/partner/tasks/')
          ? { title: 'Задача партнёра', hint: 'редактирование и требования' }
          : { title: 'Консоль', hint: 'ФинТвин' });
  const activeTab = catalog.find((tab) => tab.to === location.pathname);

  return (
    <>
      {/* Мобильная шапка: компактная, как в Telegram Mini App */}
      <header className="sticky top-0 z-20 bg-white/90 pt-[env(safe-area-inset-top)] backdrop-blur lg:hidden">
        <div
          className="h-[2px] w-full"
          style={{ background: 'linear-gradient(90deg, #233e76 0%, #0198af 100%)' }}
          aria-hidden="true"
        />
        <div className="border-b border-slate-200/70 px-4 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <ProfileMenu
              align="left"
              placement="down"
              label="Меню профиля"
              triggerClassName="flex min-w-0 items-center gap-2.5 rounded-xl py-0.5 pr-1 text-left"
            >
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                style={{ background: 'var(--brand)' }}
                aria-hidden="true"
              >
                {initials}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-[color:var(--ink)]">
                  {firstName}
                </span>
                <span className="block truncate text-[10px] text-[color:var(--ink-muted)]">
                  {isPartner
                    ? account.organization || 'Партнёр организации'
                    : `${user.course} курс · Финансовый университет`}
                </span>
              </span>
            </ProfileMenu>

            <div className="flex shrink-0 items-center gap-1.5">
              {userRole !== 'partner' && (
                <Link
                  to="/wallet"
                  className="tnum flex items-center gap-1 rounded-full px-2.5 py-1 text-sm font-semibold"
                  style={{ background: 'var(--gold-soft)', color: 'var(--gold-ink, #8a6209)' }}
                  aria-label={`Баланс ${balance} FinCoin`}
                >
                  <CoinMark />
                  {balance}
                  <span className="text-[10px] font-medium">FC</span>
                </Link>
              )}
              <ThemeToggle />
              <ApiBadge />
            </div>
          </div>
        </div>
      </header>

      {/* Десктоп: полоса вкладок как в браузере + панель страницы */}
      <header className="console-dark sticky top-0 z-20 hidden lg:block">
        <div
          className="h-[3px] w-full"
          style={{ background: 'linear-gradient(90deg, #233e76 0%, #0198af 100%)' }}
          aria-hidden="true"
        />
        <div
          className={[
            'flex items-end gap-1 border-b border-slate-200 px-3 pt-2 transition-colors',
            dragOver ? 'bg-[color:var(--brand-soft)]' : 'bg-[#e9edf3]',
          ].join(' ')}
          data-tab-drop
          onDragOver={(event) => {
            if (!event.dataTransfer.types.includes('text/x-fintwin-route')) return;
            event.preventDefault();
            event.dataTransfer.dropEffect = 'copy';
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(event) => {
            const to = event.dataTransfer.getData('text/x-fintwin-route');
            setDragOver(false);
            if (!to || !catalog.some((tab) => tab.to === to)) return;
            event.preventDefault();
            addTab(to);
          }}
        >
          <div className="flex min-w-0 flex-1 items-end gap-1 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <div key={tab.to} className="relative shrink-0">
                  <NavLink
                    to={tab.to}
                    end={tab.end}
                    className={({ isActive }) =>
                      [
                        'group relative flex h-9 max-w-[176px] min-w-0 items-center gap-2 rounded-t-[10px] border border-b-0 py-0 pl-3 pr-8 text-xs transition-colors',
                        isActive
                          ? 'border-slate-200 bg-white font-semibold text-[color:var(--ink)]'
                          : 'border-transparent bg-slate-200/60 text-slate-500 hover:bg-slate-200 hover:text-slate-700',
                      ].join(' ')
                    }
                    style={({ isActive }) => (isActive ? { boxShadow: '0 1px 0 #fff' } : undefined)}
                  >
                    {({ isActive }) => (
                      <>
                        <span
                          className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] transition-colors"
                          style={
                            isActive
                              ? { background: tab.soft, color: tab.accent }
                              : { background: 'rgba(255,255,255,0.8)', color: '#94a3b8' }
                          }
                          aria-hidden="true"
                        >
                          <Icon className="h-3 w-3" />
                        </span>
                        <span className="truncate">{tab.label}</span>
                        {isActive && (
                          <span
                            className="absolute left-3 right-8 top-0 h-[2px] rounded-b"
                            style={{ background: tab.accent }}
                            aria-hidden="true"
                          />
                        )}
                      </>
                    )}
                  </NavLink>
                  {tabs.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeTab(tab.to)}
                      aria-label={`Убрать вкладку «${tab.label}»`}
                      title="Убрать вкладку"
                      className="absolute right-1 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-700"
                    >
                      <XMarkIcon className="h-3 w-3" aria-hidden="true" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {dragOver && (
            <span className="mb-2 shrink-0 rounded-lg border border-dashed border-[color:var(--brand)] px-2 py-1 text-[10px] font-medium text-[color:var(--brand)]">
              ?????????, ????? ?????????
            </span>
          )}

          <div className="relative shrink-0 self-center pb-1.5" ref={plusRef}>
            <button
              type="button"
              onClick={() => setPlusOpen((value) => !value)}
              aria-expanded={plusOpen}
              aria-haspopup="menu"
              aria-label="Добавить вкладку"
              title="Добавить вкладку"
              className="flex h-7 w-7 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-200 hover:text-[color:var(--ink)]"
            >
              <PlusIcon className="h-4 w-4" aria-hidden="true" />
            </button>

            {plusOpen && (
              <div
                role="menu"
                className="absolute right-0 top-full z-40 mt-1 w-64 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
              >
                <p className="px-2 pb-1 pt-1 text-[10px] text-slate-400">
                  Вкладки · до {MAX_TABS}
                </p>
                {catalog.map((tab) => {
                  const Icon = tab.icon;
                  const isPinned = pinned.includes(tab.to);
                  return (
                    <Link
                      key={tab.to}
                      to={tab.to}
                      role="menuitem"
                      onClick={() => addTab(tab.to)}
                      className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-xs font-medium text-[color:var(--ink)] transition-colors hover:bg-slate-100"
                    >
                      <Icon className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                      <span className="flex-1 truncate">{tab.label}</span>
                      {isPinned && (
                        <CheckIcon
                          className="h-3.5 w-3.5 shrink-0"
                          style={{ color: 'var(--brand-ink, var(--brand))' }}
                          aria-hidden="true"
                        />
                      )}
                    </Link>
                  );
                })}
                {pinned.length >= MAX_TABS && (
                  <p className="px-2 pb-1 pt-1 text-[10px] text-slate-400">
                    Лимит вкладок: закройте одну, чтобы добавить новую.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex h-12 items-center gap-3 border-b border-slate-200 bg-white px-6">
          <span
            className="h-2 w-2 rounded-full"
            style={{ background: activeTab?.accent ?? 'var(--brand)' }}
            aria-hidden="true"
          />
          <span className="text-sm font-semibold text-[color:var(--ink)]">{page.title}</span>
          <span className="hidden text-[11px] text-slate-400 xl:inline">{page.hint}</span>

          <div className="ml-auto flex items-center gap-2">
            <span
              className="hidden rounded-full border border-slate-200 px-2 py-0.5 text-[10px] text-slate-500 2xl:inline-flex"
              title="Все содержимое демонстрационное"
            >
              демо-данные
            </span>

            <button
              type="button"
              onClick={() =>
                window.location.assign(userRole === 'student' ? '/demo-login/partner/' : '/demo-login/')
              }
              className="min-h-[30px] rounded-full border border-slate-300 px-2.5 text-[11px] font-medium text-slate-600 transition-colors hover:border-[color:var(--brand)] hover:text-[color:var(--brand)]"
              title="Партнёр — отдельный демо-аккаунт"
              aria-label="Переключить демо-профиль"
            >
              {userRole === 'student' ? 'Партнёр' : 'Студент'}
            </button>

            {userRole !== 'partner' && (
              <Link
                to="/wallet"
                className="tnum flex min-h-[30px] items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold"
                style={{ background: 'var(--gold-soft)', color: 'var(--gold-ink, #8a6209)' }}
              >
                <CoinMark />
                {balance}
                <span className="text-[9px] font-medium opacity-80">FC</span>
              </Link>
            )}

            <Link
              to="/"
              className="hidden min-h-[30px] items-center gap-1 rounded-md px-2 text-[11px] font-medium text-slate-500 transition-colors hover:text-[color:var(--ink)] xl:flex"
              title="Открыть публичный сайт"
            >
              На сайт
              <ArrowTopRightOnSquareIcon className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            <ThemeToggle />
            <ApiBadge className="hidden sm:inline-flex" />

            <ProfileMenu
              align="right"
              placement="down"
              label="Меню профиля"
              triggerClassName="flex h-8 w-8 items-center justify-center rounded-full text-[10px] font-bold text-white transition-transform hover:scale-[1.05]"
            >
              <span
                className="flex h-8 w-8 items-center justify-center rounded-full"
                style={{ background: 'linear-gradient(135deg, #233e76, #0198af)' }}
                aria-hidden="true"
              >
                {initials}
              </span>
            </ProfileMenu>
          </div>
        </div>
      </header>
    </>
  );
};

export default TopBar;
