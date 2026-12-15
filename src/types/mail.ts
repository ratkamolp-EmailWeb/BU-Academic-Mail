export enum UserRole {
  ADMIN = 'admin',
  STAFF = 'staff',
}

export enum RecipientDisplayMode {
  EXPAND_MEMBERS = 'expand_members',
  GOOGLE_GROUP = 'google_group',
}

export enum ListScope {
  SHARED = 'shared',
  PERSONAL = 'personal',
}

export enum SendStatus {
  DRAFT = 'Draft',
  PREPARING = 'Preparing',
  SENDING = 'Sending',
  SENT = 'Sent',
  PARTIAL_FAILURE = 'Partial failure',
  FAILED = 'Failed',
}

export type RouteKey =
  | 'compose'
  | 'lists'
  | 'drafts'
  | 'templates'
  | 'history'
  | 'admin-users'
  | 'admin-lists';

export type RecipientField = 'to' | 'cc' | 'bcc';

export type DuplicateResolutionMode = 'deduplicate' | 'keep_per_list';

export interface ContactMember {
  id: string;
  email: string;
  displayName: string;
  department?: string;
}

export interface MailingList {
  id: string;
  name: string;
  scope: ListScope;
  ownerUid?: string;
  description: string;
  recipientDisplayMode: RecipientDisplayMode;
  googleGroupEmail?: string;
  subjectSuffix?: string;
  active: boolean;
  updatedAt: string;
  createdBy: string;
  members: ContactMember[];
}

export interface RecipientToken {
  id: string;
  type: 'email' | 'list';
  email?: string;
  listId?: string;
  label: string;
  isValid?: boolean;
}

export interface AttachmentMeta {
  id: string;
  name: string;
  sizeBytes: number;
  mimeType: string;
  scope: 'common' | 'per_list';
  listId?: string;
}

export interface EmailDraft {
  id: string;
  ownerUid: string;
  subject: string;
  bodyHtml: string;
  to: RecipientToken[];
  cc: RecipientToken[];
  bcc: RecipientToken[];
  attachments: AttachmentMeta[];
  updatedAt: string;
}

export interface EmailTemplate {
  id: string;
  ownerUid: string;
  name: string;
  subject: string;
  bodyHtml: string;
  updatedAt: string;
}

export interface SendHistoryDeliveryDetail {
  recipient: string;
  listName?: string;
  field: RecipientField;
  status: 'Sent' | 'Failed';
  message?: string;
}

export interface SendHistoryRecord {
  id: string;
  ownerUid: string;
  subject: string;
  bodyTextSearch: string;
  bodyHtml: string;
  to: string[];
  cc: string[];
  bcc: string[];
  listIds: string[];
  listNames: string[];
  recipientCount: number;
  attachmentNames: string[];
  status: SendStatus;
  sentAt: string; // ISO YYYY-MM-DDTHH:mm:ss
  errorSummary?: string;
  deliveryDetails: SendHistoryDeliveryDetail[];
}

export interface AllowlistUser {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  active: boolean;
  department: string;
  updatedAt: string;
}

export interface AllowlistEntry {
  email: string;
  role: UserRole;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MockCurrentUser {
  uid: string;
  email: string;
  displayName: string;
  department: string;
  role: UserRole;
  photoURL?: string | null;
}

export type AppUser = MockCurrentUser;

export type AuthDenialReason =
  | 'unverified_email'
  | 'invalid_domain'
  | 'not_in_allowlist'
  | 'inactive'
  | 'invalid_allowlist_record'
  | 'permission_or_rules_error';

export interface ComposeState {
  draftId?: string;
  subject: string;
  bodyHtml: string;
  to: RecipientToken[];
  cc: RecipientToken[];
  bcc: RecipientToken[];
  attachments: AttachmentMeta[];
  duplicateMode: DuplicateResolutionMode;
}
