export const FEEDBACK_CATEGORIES = ['saran', 'bug', 'fitur', 'lainnya'] as const;

export type FeedbackCategory = (typeof FEEDBACK_CATEGORIES)[number];

export interface ValidatedFeedback {
  name: string;
  category: FeedbackCategory;
  message: string;
  contact: string | null;
}

const CATEGORY_SET = new Set<string>(FEEDBACK_CATEGORIES);

export function validateFeedbackInput(
  raw: Record<string, unknown>,
): { ok: true; data: ValidatedFeedback } | { ok: false; error: string } {
  const rawCategory = typeof raw.category === 'string' ? raw.category.trim().toLowerCase() : '';
  if (!CATEGORY_SET.has(rawCategory)) {
    return { ok: false, error: 'Pilih kategori pesan yang tersedia.' };
  }

  const rawMessage = typeof raw.message === 'string' ? raw.message.trim() : '';
  if (rawMessage.length < 5) {
    return { ok: false, error: 'Tulis pesan atau saran minimal 5 karakter ya.' };
  }
  if (rawMessage.length > 1000) {
    return { ok: false, error: 'Pesan maksimal 1000 karakter.' };
  }

  const rawName = typeof raw.name === 'string' ? raw.name.trim().replace(/\s+/g, ' ') : '';
  const name = rawName ? rawName.slice(0, 60) : 'Anonim';

  const rawContact = typeof raw.contact === 'string' ? raw.contact.trim() : '';
  const contact = rawContact ? rawContact.slice(0, 120) : null;

  return {
    ok: true,
    data: {
      name,
      category: rawCategory as FeedbackCategory,
      message: rawMessage,
      contact,
    },
  };
}
