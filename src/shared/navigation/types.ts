import type { NavigatorScreenParams } from '@react-navigation/native';

export type CreateStackParamList = {
  CreateHome: undefined;
  /** Every badge and how to earn it. */
  Badges: undefined;
  /** Cards started and not sent. */
  Drafts: undefined;
  /** Every festival and holiday. `fromOccasion`: opened from the design step, so choosing goes back to it. */
  Holidays: { fromOccasion?: boolean } | undefined;
  /** The design step. `change`: opened from a later step, so choosing a design goes back there. */
  TemplateRecommend: { change?: boolean } | undefined;
  /** The photos step. `change`: opened from a later step, so done goes back there. */
  AddPhotos: { change?: boolean } | undefined;
  Details: undefined;
  Preview: undefined;
  ShareSuccess: {
    shareUrl: string;
    expiresAt: string;
    creationId: string;
    shareSlug: string;
    /** True when Preview saved via PATCH — same public URL. */
    wasUpdated?: boolean;
  };
};

/**
 * The Invitations tab. It makes its own invitation steps, then hands over to the same photo, review
 * and share screens as cards do, so the allowance, paywall and upload rules live in one place.
 */
export type InviteStackParamList = {
  InviteHome: undefined;
  InviteDesign: { change?: boolean } | undefined;
  InviteDetails: undefined;
  InvitePlan: undefined;
  InviteReply: undefined;
  AddPhotos: CreateStackParamList['AddPhotos'];
  Preview: CreateStackParamList['Preview'];
  ShareSuccess: CreateStackParamList['ShareSuccess'];
};

export type HistoryStackParamList = {
  HistoryList: undefined;
  HistoryDetail: { entryId: string };
};

export type LinkCreationParam = {
  creationId: string;
  templateType: string | null;
  templateId: string | null;
  photoRefs: string[];
  message: string;
  fromName: string | null;
};

export type VaultStackParamList = {
  VaultList: { linkCreation?: LinkCreationParam } | undefined;
  AddPerson: { prefilledName?: string; linkCreation?: LinkCreationParam };
  PersonDetail: { personId: string };
  ScheduledSendReview: { sendId: string };
};

export type MainTabParamList = {
  CreateTab: NavigatorScreenParams<CreateStackParamList>;
  InvitesTab: NavigatorScreenParams<InviteStackParamList>;
  VaultTab: NavigatorScreenParams<VaultStackParamList>;
  HistoryTab: NavigatorScreenParams<HistoryStackParamList>;
  AccountTab: undefined;
};

export type RootStackParamList = {
  Onboarding: undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList>;
};
