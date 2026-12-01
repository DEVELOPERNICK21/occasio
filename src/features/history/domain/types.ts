export type HistoryEntry = {
  id: string;
  userId: string;
  creationId: string;
  shareSlug: string;
  shareUrl: string;
  recipientName: string;
  templateType: string;
  message: string;
  createdAt: string;
  expiresAt: string;
  /**
   * Written by the website onto this row, which only the sender can read: when the card was first
   * opened, how many times, and the hearts it got. Missing on cards from before the website kept them.
   */
  firstOpenedAt?: string | null;
  opens?: number;
  hearts?: number;
};

export type RecordHistoryInput = {
  creationId: string;
  shareSlug: string;
  shareUrl: string;
  recipientName: string;
  templateType: string;
  message: string;
  expiresAt: string;
};
