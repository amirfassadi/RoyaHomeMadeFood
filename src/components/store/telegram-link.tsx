import {Send} from 'lucide-react';

export function TelegramLink({locale}: {locale: string}) {
  return <a href="https://t.me/r_fingerfood" target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center gap-3 text-sm hover:text-roya-green">
    <Send size={18} aria-hidden="true" className="shrink-0 text-roya-green"/>
    <span>{locale === 'fa' ? 'کانال تلگرام' : 'Telegram channel'}</span>
    <bdi dir="ltr">@r_fingerfood</bdi>
  </a>;
}
