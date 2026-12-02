/**
 * Статусы каналов связи. Логика чистая, чтобы её можно было проверить без браузера.
 * Ничего не сохраняем: привязка включится, когда появятся бот и SMTP.
 */

export interface ChannelInput {
  /** Открыто ли приложение внутри Telegram (есть initData). */
  inTelegram: boolean;
  /** Запущено ли как установленное PWA. */
  standalone: boolean;
  /** Готовность серверной части: бот и почта. */
  botReady: boolean;
  mailReady: boolean;
  /** Аккаунт уже привязан к боту. */
  telegramLinked?: boolean;
}

export type ChannelState = 'active' | 'available' | 'setup';

export interface ChannelStatus {
  state: ChannelState;
  label: string;
  hint: string;
}

export function telegramStatus(input: ChannelInput): ChannelStatus {
  if (input.telegramLinked) {
    return {
      state: 'active',
      label: '?????????',
      hint: '??????????? ? ??????? ? FinCoin ???????? ? Telegram.',
    };
  }
  if (input.botReady) {
    return {
      state: 'available',
      label: 'Можно привязать',
      hint: 'Бот готов: привязка через код в Telegram.',
    };
  }
  if (input.inTelegram) {
    return {
      state: 'active',
      label: 'Сессия Telegram',
      hint: 'Открыто из Telegram. Данные аккаунта не читаем и не сохраняем.',
    };
  }
  return {
    state: 'setup',
    label: 'Нужен бот',
    hint: 'Напоминания включатся, когда у стенда появится бот и его токен.',
  };
}

export function emailStatus(input: ChannelInput): ChannelStatus {
  if (input.mailReady) {
    return {
      state: 'available',
      label: 'Можно привязать',
      hint: 'Почта настроена: придёт письмо с подтверждением.',
    };
  }
  return {
    state: 'setup',
    label: 'Нужен SMTP',
    hint: 'Письма не отправляются, поэтому адрес не собираем — иначе он будет лежать без дела.',
  };
}

export function pwaStatus(input: ChannelInput): ChannelStatus {
  if (input.standalone) {
    return {
      state: 'active',
      label: 'Установлено',
      hint: 'Приложение открыто как отдельное окно.',
    };
  }
  return {
    state: 'available',
    label: 'Можно установить',
    hint: 'Установите приложение — напоминания смогут приходить как уведомления.',
  };
}
