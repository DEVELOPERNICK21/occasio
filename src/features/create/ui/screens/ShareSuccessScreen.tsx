import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Linking, Share, StyleSheet, View } from 'react-native';
import { AnalyticsEvents, trackEvent } from '../../../../shared/analytics/events';
import { Text } from '../../../../shared/ui/Text';
import { useRequireAuth, useAuth } from '../../../auth/application/useAuth';
import { usePaywall } from '../../../billing/application/usePaywall';
import { useWishBalance } from '../../../billing/application/useWishBalance';
import { useHistory, useQueueGuestHistory, useRecordHistory } from '../../../history/application/useHistory';
import { useLinkCreationToPerson } from '../../../vault/application/useLinkCreationToPerson';
import { useVaultPeople } from '../../../vault/application/useVaultPeople';
import { AUTO_SEND_LIVE } from '../../../vault/domain/autoSendStatus';
import { useCreateDraftContext } from '../../application/CreateDraftContext';
import { useTemplateCatalog } from '../../application/useTemplateCatalog';
import { INVITATION_TEMPLATE, isSaveTheDate } from '../../domain/invitation';
import { qrPageUrl, shareMessage, storyCaption } from '../../domain/shareLink';
import { getTemplateTheme } from '../../domain/templateTheme';
import { audienceForRelationship, suggestRecipients, type Suggestion } from '../../domain/festivalCoach';
import { holidayById } from '../../domain/holidays';
import { nextOccurrence } from '../../domain/holidays';
import { AnimatedWishCard } from '../components/AnimatedWishCard';
import { CreateProgress } from '../components/CreateProgress';
import { OccasionStickerShower } from '../components/OccasionStickerShower';
import { ShareLinkPanel } from '../components/ShareLinkPanel';
import { FestivalNextPeople } from '../components/FestivalNextPeople';
import { useWishOffer } from '../../application/useWishOffer';
import { WishOfferSheet } from '../components/WishOfferSheet';
import { FestivalOrnaments } from '../components/FestivalOrnaments';
import { TemplateRenderer } from '../components/TemplateRenderer';
import type {
  CreateStackParamList,
  LinkCreationParam,
  MainTabParamList,
} from '../../../../shared/navigation/types';
import Clipboard from '@react-native-clipboard/clipboard';
import { triggerSuccessHaptic } from '../../../../shared/platform/haptics';
import { Button } from '../../../../shared/ui/Button';
import { PipFriend } from '../../../../shared/ui/PipFriend';
import { Screen } from '../../../../shared/ui/Screen';
import { ScreenActions } from '../../../../shared/ui/ScreenActions';
import { colors, radius, spacing, typography } from '../../../../shared/theme/tokens';

type Props = CompositeScreenProps<
  NativeStackScreenProps<CreateStackParamList, 'ShareSuccess'>,
  BottomTabScreenProps<MainTabParamList>
>;

export function ShareSuccessScreen({ navigation, route }: Props) {
  const { draft, reset, startFromHoliday, markLinkMade } = useCreateDraftContext();
  // The link exists, so this card leaves the saved drafts.
  useEffect(() => markLinkMade(), [markLinkMade]);
  const { requireAuth } = useRequireAuth();
  const { isSignedIn, user } = useAuth();
  const { tier, plans, purchase } = usePaywall();
  const wishOffer = useWishOffer({ plans, tier, purchase });
  const { balance, refresh: refreshBalance } = useWishBalance(isSignedIn ? (user?.uid ?? null) : null);
  const { record } = useRecordHistory();
  const { queue } = useQueueGuestHistory();
  const { getById } = useTemplateCatalog();
  const { people } = useVaultPeople(isSignedIn);
  const { entries } = useHistory(isSignedIn);
  const { link, isSaving: isLinking, error: linkError } = useLinkCreationToPerson();
  const { shareUrl, expiresAt, creationId, shareSlug, wasUpdated } = route.params;
  const [copied, setCopied] = useState(false);
  const [captionCopied, setCaptionCopied] = useState(false);
  const theme = useMemo(() => getTemplateTheme(draft.templateType), [draft.templateType]);
  const definition = draft.templateId ? getById(draft.templateId) : null;

  const subtitle = wasUpdated
    ? 'Same link — card updated'
    : draft.recipientName.trim()
      ? `${theme.label} wish for ${draft.recipientName.trim()}`
      : `Your ${theme.label.toLowerCase()} wish`;
  const sendLabel = draft.recipientName.trim()
    ? `Send to ${draft.recipientName.trim()}`
    : 'Send the link';
  const screenTitle = wasUpdated ? 'Link updated' : 'Your link is ready';

  // A festival card: who else in the Vault is it for? The card just made counts as given, so they are left out.
  const festival = holidayById(draft.templateType);
  const nextPeople = useMemo(() => {
    if (!festival || wasUpdated || !isSignedIn) return [];
    const now = new Date();
    const occurrence = nextOccurrence(festival, now, 3);
    if (!occurrence) return [];
    const given = { recipientName: draft.recipientName, templateType: festival.id, createdAt: now.toISOString() };
    const wishes = [...entries.map((e) => ({ recipientName: e.recipientName, templateType: e.templateType, createdAt: e.createdAt })), given];
    const coachPeople = people.map((p) => ({ id: p.id, name: p.personName, relationship: p.relationshipType }));
    return suggestRecipients(festival, occurrence.date, coachPeople, wishes, now, 3).suggested;
  }, [festival, wasUpdated, isSignedIn, entries, people, draft.recipientName]);

  // The card just made may have been the last wish. Then the next person is an offer, not a button that dead-ends.
  const noWishesLeft = isSignedIn && tier === 'free' && balance?.ready === 0;
  const handleSeePlans = () => {
    trackEvent(AnalyticsEvents.planPromptTapped, { key: `share:${festival?.id ?? 'none'}`, kind: 'share_success' });
    wishOffer.ask('share_success', () => void refreshBalance());
  };

  const handleWishNext = (suggestion: Suggestion) => {
    if (!festival) return;
    trackEvent(AnalyticsEvents.festivalNextPersonTapped, { holiday: festival.id });
    startFromHoliday(festival.id, false, {
      recipientName: suggestion.person.name,
      audience: audienceForRelationship(suggestion.person.relationship),
    });
    navigation.navigate('TemplateRecommend');
  };

  useEffect(() => {
    if (!draft.templateType) return;

    const input = {
      creationId,
      shareSlug,
      shareUrl,
      expiresAt,
      recipientName: draft.recipientName.trim(),
      templateType: draft.templateType,
      message: draft.message.trim(),
    };

    if (isSignedIn) {
      void record(input);
      return;
    }

    void queue(input);
  }, [
    creationId,
    shareSlug,
    shareUrl,
    expiresAt,
    draft.recipientName,
    draft.templateType,
    draft.message,
    isSignedIn,
    record,
    queue,
  ]);

  const handleShare = async () => {
    try {
      await Share.share({
        // Written to the recipient, and the URL sits last so chat apps attach
        // the preview to it.
        message: `${shareMessage(draft.recipientName, draft.fromName)} ${shareUrl}`,
        url: shareUrl,
      });
      trackEvent(AnalyticsEvents.cardShared, { channel: 'native_share' });
    } catch {
      // User cancelled share sheet
    }
  };

  const handleQrCode = () => {
    const url = qrPageUrl(shareUrl);
    trackEvent(AnalyticsEvents.cardShared, { channel: 'qr_code' });
    Linking.openURL(url).catch(() => {
      Alert.alert('Could not open the QR code', `Open this address in your browser:\n${url}`);
    });
  };

  const handleCopyCaption = () => {
    Clipboard.setString(storyCaption(draft.templateType, draft.recipientName, shareUrl));
    triggerSuccessHaptic();
    trackEvent(AnalyticsEvents.cardShared, { channel: 'story_caption' });
    setCaptionCopied(true);
  };

  const handleCopied = () => {
    setCopied(true);
    trackEvent(AnalyticsEvents.cardShared, { channel: 'copy_link' });
  };

  const handleSaveToVault = () => {
    requireAuth('vault_save', () => {
      navigation.navigate('VaultTab', {
        screen: 'AddPerson',
        params: { prefilledName: draft.recipientName },
      });
    });
  };

  const linkCreation: LinkCreationParam = {
    creationId,
    templateType: draft.templateType,
    templateId: draft.templateId,
    photoRefs: [],
    message: draft.message.trim(),
    fromName: draft.fromName.trim() || null,
  };

  const goPickPersonInVault = () => {
    navigation.navigate('VaultTab', {
      screen: 'VaultList',
      params: { linkCreation },
    });
  };

  const handleSaveForAutoSend = () => {
    requireAuth('autosend_enable', () => {
      if (people.length === 0 || people.length > 2) {
        goPickPersonInVault();
        return;
      }

      Alert.alert(
        'Save for auto-send',
        'Choose who this card is for.',
        [
          ...people.map((person) => ({
            text: person.personName,
            onPress: () => {
              void link(person.id, linkCreation).then((ok) => {
                if (ok) {
                  Alert.alert(
                    'Saved for auto-send',
                    `We'll use this card for ${person.personName}.`,
                  );
                }
              });
            },
          })),
          { text: 'Cancel', style: 'cancel' as const },
        ],
      );
    });
  };

  return (
    <Screen
      title={screenTitle}
      subtitle={subtitle}
      progress={
        // Every milestone ticked. An updated card was never a new run through the steps.
        wasUpdated ? null : (
          <CreateProgress
            stage="share"
            finished
            noPhotos={Boolean(draft.invitation && isSaveTheDate(draft.invitation))}
          />
        )
      }
    >
      <View style={styles.pip}>
        <PipFriend spot="shareReady" variant="inline" size={92} name={draft.recipientName} />
      </View>
      <View style={styles.previewStage}>
        <View style={styles.cardLayer}>
          {definition ? (
            <TemplateRenderer
              definition={definition}
              occasion={draft.occasion}
              templateType={draft.templateType}
              photoUris={draft.photoUris}
              recipientName={draft.recipientName}
              message={draft.message}
              fromName={draft.fromName}
              replayKey={0}
            />
          ) : (
            <AnimatedWishCard
              recipientName={draft.recipientName}
              message={draft.message}
              templateType={draft.templateType}
              photoUri={draft.photoUris[0]}
              showReplay
            />
          )}
          <FestivalOrnaments templateType={draft.templateType} />
        </View>
        <OccasionStickerShower
          occasion={draft.occasion}
          templateType={draft.templateType}
          height={380}
        />
      </View>

      <ShareLinkPanel
        shareUrl={shareUrl}
        expiresAt={expiresAt}
        theme={theme}
        copied={copied}
        onCopied={handleCopied}
      />

      <ScreenActions>
        <Button label={sendLabel} onPress={handleShare} />
        <Button
          label={captionCopied ? 'Caption copied' : 'Copy a caption for your story'}
          variant="secondary"
          onPress={handleCopyCaption}
        />
        {draft.templateType === INVITATION_TEMPLATE ? (
          <Button label="QR code for a printed card" variant="ghost" onPress={handleQrCode} />
        ) : null}
      </ScreenActions>

      {festival ? (
        <FestivalNextPeople
          holiday={festival}
          suggested={nextPeople}
          onPick={handleWishNext}
          noWishesLeft={noWishesLeft}
          onSeePlans={handleSeePlans}
        />
      ) : null}

      <View style={[styles.nudge, { borderColor: theme.accent }]}>
        <Text style={[styles.nudgeEyebrow, { color: theme.accent }]}>
          Remember them
        </Text>
        <Text style={styles.nudgeTitle}>Save to Vault</Text>
        <Text style={styles.nudgeBody}>
          Keep {draft.recipientName.trim() || 'their'} date and send again next year.
        </Text>
        <Button label="Save to Vault" variant="secondary" onPress={handleSaveToVault} />
        {/* Hidden while auto-send is coming soon: the card would be saved for something that never goes. */}
        {AUTO_SEND_LIVE ? (
          <Button
            label="Save for auto-send"
            variant="secondary"
            loading={isLinking}
            onPress={handleSaveForAutoSend}
          />
        ) : null}
        {linkError ? <Text style={styles.nudgeError}>{linkError}</Text> : null}
      </View>

      <ScreenActions>
        <Button
          label="Create another"
          variant="ghost"
          onPress={() => {
            reset();
            navigation.popToTop();
          }}
        />
      </ScreenActions>
      <WishOfferSheet copy={wishOffer.copy} onBuy={wishOffer.buy} onClose={wishOffer.close} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  pip: {
    marginBottom: spacing.md,
  },
  previewStage: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
    overflow: 'visible',
    width: '100%',
    minHeight: 360,
  },
  cardLayer: {
    width: '100%',
    zIndex: 1,
    elevation: 1,
    alignItems: 'center',
  },
  nudge: {
    marginTop: spacing.lg,
    padding: spacing.lg,
    backgroundColor: colors.sidebar,
    borderRadius: radius.lg,
    borderWidth: 1,
    gap: spacing.xs,
  },
  nudgeEyebrow: {
    fontSize: typography.sizeXs,
    fontWeight: typography.weightSemibold,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  nudgeTitle: {
    fontSize: typography.sizeMd,
    fontWeight: typography.weightSemibold,
    color: colors.ink,
  },
  nudgeBody: {
    fontSize: typography.sizeSm,
    color: colors.inkSoft,
    lineHeight: typography.sizeSm * 1.4,
    marginBottom: spacing.sm,
  },
  nudgeError: {
    fontSize: typography.sizeSm,
    color: colors.error,
  },
});
