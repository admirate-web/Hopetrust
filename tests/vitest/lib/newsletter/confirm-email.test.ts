import { describe, it, expect } from 'vitest';
import { CONFIRM_SUBJECT, IGNORE_LINE, buildConfirmEmail } from '@/lib/newsletter/confirm-email';

const LINK = 'https://hopetrustindia.com/newsletter/confirm/#t=abc_DEF-123';
const LOGO = 'https://hopetrustindia.com/icon-192.png';

describe('buildConfirmEmail', () => {
  const email = buildConfirmEmail({ confirmUrl: LINK, logoUrl: LOGO });

  it('uses the subject from the spec', () => {
    expect(email.subject).toBe(CONFIRM_SUBJECT);
    expect(CONFIRM_SUBJECT).toBe("Please confirm you'd like the Hope Trust newsletter");
  });

  it('links the button and shows the link as text for apps that hide buttons', () => {
    expect(email.html.split(`href="${LINK}"`)).toHaveLength(3);
    expect(email.html).toContain('>Yes, send me the newsletter</a>');
    expect(email.html).toContain(`src="${LOGO}"`);
  });

  // Someone whose address was typed in by somebody else should see why it came, not press "Spam".
  it('says in both versions where the address was entered', () => {
    const reason = 'This email address was entered in the newsletter form on hopetrustindia.com.';
    expect(email.html).toContain(reason);
    expect(email.text).toContain(reason);
  });

  it('tells people who did not sign up that they can ignore it', () => {
    expect(email.html).toContain('If it wasn&#39;t you, ignore this email');
    expect(email.text).toContain(IGNORE_LINE);
  });

  // Spam filters count text that the reader can't see against an email.
  it('hides no text from the reader', () => {
    expect(email.html).not.toMatch(/display:\s*none|max-height:\s*0/);
  });

  it('has a plain-text version with the link', () => {
    expect(email.text).toContain(LINK);
    expect(email.text).not.toContain('<');
  });

  it('escapes the link', () => {
    const odd = buildConfirmEmail({ confirmUrl: 'https://x.test/?a=1&b="2"', logoUrl: LOGO });
    expect(odd.html).toContain('href="https://x.test/?a=1&amp;b=&quot;2&quot;"');
  });
});
