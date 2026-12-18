export type Locale = "ar" | "fr" | "en" | "de";
export type I18nText = Record<Locale, string>;

export interface Destination { id: string; slug: string; name: I18nText; summary: I18nText; region: string; image: string; fromPrice: number; status?: string }
export interface Tour { id: string; slug: string; title: I18nText; summary: I18nText; destination: string; duration: string; groupSize: string; price: number; image: string }
export interface Review { id: string; name: string; country: string; rating: number; text: string; verified: boolean }
export interface Profile { fullName: string; title: I18nText; heroLead: I18nText; about: I18nText; years: number; email: string; phone: string; whatsapp: string }
