const digits = (p: string) => p.replace(/[^\d+]/g, '');
export const telLink = (phone: string) => `tel:${digits(phone)}`;
export const smsLink = (phone: string, body?: string) =>
  `sms:${digits(phone)}${body ? `?body=${encodeURIComponent(body)}` : ''}`;
export const mailLink = (email: string, subject?: string) =>
  `mailto:${email.trim()}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;
