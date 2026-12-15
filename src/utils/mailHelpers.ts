import {
  MailingList,
  RecipientDisplayMode,
  RecipientField,
  RecipientToken,
} from '../types/mail';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatThaiDateTime(isoOrString: string): string {
  // Supports both ISO '2026-12-14T10:15:00' and '2026-12-14 16:20'
  const normalized = isoOrString.includes('T') ? isoOrString : isoOrString.replace(' ', 'T');
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return isoOrString;
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day}/${month}/${year} ${hours}:${minutes}`;
}

export function stripHtml(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.body.textContent?.trim() || '';
}

export interface DuplicateItem {
  email: string;
  occurrences: {
    field: RecipientField;
    sourceLabel: string;
  }[];
}

export function resolveTokenEmails(
  token: RecipientToken,
  allLists: MailingList[]
): string[] {
  if (token.type === 'email' && token.email) {
    return [token.email.toLowerCase()];
  }
  if (token.type === 'list' && token.listId) {
    const list = allLists.find((l) => l.id === token.listId);
    if (!list) return [];
    if (
      list.recipientDisplayMode === RecipientDisplayMode.GOOGLE_GROUP &&
      list.googleGroupEmail
    ) {
      return [list.googleGroupEmail.toLowerCase()];
    }
    return list.members.map((m) => m.email.toLowerCase());
  }
  return [];
}

export function detectDuplicates(
  to: RecipientToken[],
  cc: RecipientToken[],
  bcc: RecipientToken[],
  allLists: MailingList[]
): DuplicateItem[] {
  const map = new Map<string, { field: RecipientField; sourceLabel: string }[]>();

  const registerField = (tokens: RecipientToken[], field: RecipientField) => {
    tokens.forEach((token) => {
      if (token.type === 'email' && token.email) {
        const key = token.email.toLowerCase();
        const existing = map.get(key) || [];
        existing.push({ field, sourceLabel: 'พิมพ์อีเมลโดยตรง' });
        map.set(key, existing);
      } else if (token.type === 'list' && token.listId) {
        const list = allLists.find((l) => l.id === token.listId);
        if (!list) return;
        const emails = resolveTokenEmails(token, allLists);
        emails.forEach((email) => {
          const existing = map.get(email) || [];
          existing.push({ field, sourceLabel: `List: ${list.name}` });
          map.set(email, existing);
        });
      }
    });
  };

  registerField(to, 'to');
  registerField(cc, 'cc');
  registerField(bcc, 'bcc');

  const duplicates: DuplicateItem[] = [];
  map.forEach((occurrences, email) => {
    if (occurrences.length > 1) {
      duplicates.push({ email, occurrences });
    }
  });
  return duplicates;
}

export function getSelectedListsFromTokens(
  to: RecipientToken[],
  cc: RecipientToken[],
  bcc: RecipientToken[],
  allLists: MailingList[]
): MailingList[] {
  const listIds = new Set<string>();
  [...to, ...cc, ...bcc].forEach((t) => {
    if (t.type === 'list' && t.listId) {
      listIds.add(t.listId);
    }
  });
  return allLists.filter((l) => listIds.has(l.id));
}
