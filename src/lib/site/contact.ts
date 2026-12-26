const DEFAULT_PHONE = '+995504441004';
const DEFAULT_PHONE_DISPLAY = '+995 504 44 10 04';
const DEFAULT_WHATSAPP = '995504441004';
const DEFAULT_WHATSAPP_DISPLAY = '+995 504 44 10 04';

export const contact = {
  phone: process.env.NEXT_PUBLIC_SHOP_PHONE || DEFAULT_PHONE,
  phoneDisplay: process.env.NEXT_PUBLIC_SHOP_PHONE || DEFAULT_PHONE_DISPLAY,
  whatsapp: process.env.NEXT_PUBLIC_SHOP_WHATSAPP || DEFAULT_WHATSAPP,
  whatsappDisplay: process.env.NEXT_PUBLIC_SHOP_WHATSAPP || DEFAULT_WHATSAPP_DISPLAY,
  hours: 'Mo-Su 09:00-24:00',
  facebook: 'https://www.facebook.com/profile.php?id=61592492006597',
  instagram: 'https://instagram.com/amperage_battery',
};

export function waLink(text: string): string {
  return `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function telLink(): string {
  return `tel:${contact.phone}`;
}
