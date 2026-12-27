import type { Locale, LocalizedText } from '#lib/types/domain';
import { enDict } from './en';
import { idDict } from './id';

export function getDict(locale: Locale) {
	return locale === 'en' ? enDict : idDict;
}

export function loc(text: LocalizedText, locale: Locale): string {
	return locale === 'en' ? text.en : text.id;
}
