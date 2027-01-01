import { describe, expect, it } from 'vitest';
import { validateFeedbackInput } from '../validate';

describe('feedback input validator', () => {
  it('accepts valid feedback and defaults blank name to Anonim', () => {
    const res = validateFeedbackInput({
      category: 'saran',
      message: 'Mantap banget gamenya, tambahin fitur voice dong!',
      name: '',
      contact: '@teman',
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data).toEqual({
        name: 'Anonim',
        category: 'saran',
        message: 'Mantap banget gamenya, tambahin fitur voice dong!',
        contact: '@teman',
      });
    }
  });

  it('rejects invalid category, short message, and overly long message', () => {
    expect(validateFeedbackInput({ category: 'promo', message: 'Halo dunia' }).ok).toBe(false);
    expect(validateFeedbackInput({ category: 'bug', message: 'hai' }).ok).toBe(false);
    expect(validateFeedbackInput({ category: 'fitur', message: 'a'.repeat(1001) }).ok).toBe(false);
  });
});
