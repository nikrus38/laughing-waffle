import { describe, expect, it } from 'vitest';
import { emailStatus, pwaStatus, telegramStatus, type ChannelInput } from '../../src/domain/integrations';

const base: ChannelInput = {
  inTelegram: false,
  standalone: false,
  botReady: false,
  mailReady: false,
};

describe('Integration channel statuses', () => {
  it('в браузере Telegram требует бота', () => {
    expect(telegramStatus(base).label).toBe('Нужен бот');
    expect(telegramStatus(base).state).toBe('setup');
  });

  it('внутри Telegram показывает активную сессию', () => {
    const status = telegramStatus({ ...base, inTelegram: true });
    expect(status.state).toBe('active');
    expect(status.label).toBe('Сессия Telegram');
  });

  it('с готовым ботом предлагает привязку', () => {
    expect(telegramStatus({ ...base, botReady: true }).label).toBe('Можно привязать');
  });

  it('почта без SMTP честно выключена', () => {
    const status = emailStatus(base);
    expect(status.state).toBe('setup');
    expect(status.hint).toContain('не собираем');
  });

  it('почта с SMTP готова к привязке', () => {
    expect(emailStatus({ ...base, mailReady: true }).state).toBe('available');
  });

  it('PWA различает установленное приложение', () => {
    expect(pwaStatus(base).state).toBe('available');
    expect(pwaStatus({ ...base, standalone: true }).state).toBe('active');
  });
});