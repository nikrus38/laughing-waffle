import type { ComponentType, SVGProps } from 'react';
import {
  AcademicCapIcon,
  BookOpenIcon,
  ChartBarIcon,
  CpuChipIcon,
  ExclamationTriangleIcon,
  RocketLaunchIcon,
} from '@heroicons/react/24/outline';
import { FinCoinAction } from '../../domain/types';

export const ACTION_NAMES: Record<FinCoinAction, string> = {
  ai_training_data: 'Данные для обучения ИИ',
  data_challenge: 'Решение Data Challenge',
  mentoring: 'Наставничество',
  anomaly_report: 'Отчёт об аномалии',
  market_value: 'Рыночная ценность',
  knowledge_export: 'Экспорт знаний',
};

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

/**
 * Иконки действий — контурные, в одной оптической массе с остальной консолью.
 * Эмодзи здесь не используются: они рисуются по-разному в каждой ОС и выглядят
 * как случайный набор картинок, а не как система обозначений.
 */
export const ACTION_ICONS: Record<FinCoinAction, IconComponent> = {
  ai_training_data: CpuChipIcon,
  data_challenge: ChartBarIcon,
  mentoring: AcademicCapIcon,
  anomaly_report: ExclamationTriangleIcon,
  market_value: RocketLaunchIcon,
  knowledge_export: BookOpenIcon,
};

/** Пара «фон плитки + цвет глифа» на каждое действие. */
export const ACTION_TONES: Record<FinCoinAction, { bg: string; fg: string }> = {
  ai_training_data: { bg: 'var(--mint-soft)', fg: '#017a8c' },
  data_challenge: { bg: 'var(--brand-soft)', fg: 'var(--brand)' },
  mentoring: { bg: 'var(--violet-soft)', fg: 'var(--violet)' },
  anomaly_report: { bg: 'var(--gold-soft)', fg: '#8a6209' },
  market_value: { bg: 'var(--mint-soft)', fg: '#0b6b62' },
  knowledge_export: { bg: '#efe9d9', fg: '#7a5a08' },
};
