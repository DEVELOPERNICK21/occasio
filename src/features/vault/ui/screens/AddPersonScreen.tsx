import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AnalyticsEvents, trackEvent } from '../../../../shared/analytics/events';
import { triggerCardHaptic } from '../../../../shared/platform/haptics';
import { DateField } from '../../../../shared/ui/DateField';
import { NoticeCard } from '../../../../shared/ui/NoticeCard';
import { Text } from '../../../../shared/ui/Text';
import { colors, spacing, typography } from '../../../../shared/theme/tokens';
import type { VaultStackParamList } from '../../../../shared/navigation/types';
import { useSubscription } from '../../../billing/application/useSubscription';
import { personCapForTier } from '../../domain/tierLimits';
import { useVaultPeople } from '../../application/useVaultPeople';
import { useSavePerson } from '../../application/useSavePerson';
import { AUTO_SEND_LIVE, AUTO_SEND_SOON_NOTE, DELIVERY_SOON_NOTE } from '../../domain/autoSendStatus';
import { parseBirthdayInput } from '../../domain/personRules';
import { EMPTY_PERSON_DRAFT, type PersonDraft } from '../../domain/types';
import { AddPersonAutoSendCard } from '../components/AddPersonAutoSendCard';
import {
  AddPersonEmailField,
  AddPersonNameField,
  AddPersonWhatsAppField,
} from '../components/AddPersonFormFields';
import { AddPersonHero } from '../components/AddPersonHero';
import { AddPersonDivider, AddPersonSection } from '../components/AddPersonSection';
import { RelationshipChipGrid } from '../components/RelationshipChipGrid';

type Props = NativeStackScreenProps<VaultStackParamList, 'AddPerson'>;

export function AddPersonScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const prefilledName = route.params?.prefilledName ?? '';
  const [draft, setDraft] = useState<PersonDraft>({
    ...EMPTY_PERSON_DRAFT,
    personName: prefilledName,
  });
  const [birthdayInput, setBirthdayInput] = useState('');
  const [anniversaryInput, setAnniversaryInput] = useState('');
  const [autoSendBirthday, setAutoSendBirthday] = useState(false);
  const [autoSendAnniversary, setAutoSendAnniversary] = useState(false);

  const { people } = useVaultPeople(true);
  const { tier } = useSubscription();
  const { save, isSaving, error, canEnableAutoSend, personCapReached, clearError } =
    useSavePerson({ currentCount: people.length, tier });

  useEffect(() => {
    if (prefilledName) {
      trackEvent(AnalyticsEvents.vaultSavePromptTapped);
    }
  }, [prefilledName]);

  const updateDraft = (patch: Partial<PersonDraft>) => {
    clearError();
    setDraft((current) => ({ ...current, ...patch }));
  };

  const handleBirthdayChange = (text: string) => {
    setBirthdayInput(text);
    const parsed = parseBirthdayInput(text);
    if (parsed) {
      updateDraft({
        birthdayMonth: parsed.month,
        birthdayDay: parsed.day,
      });
      return;
    }
    if (!text.trim()) {
      updateDraft({ birthdayMonth: '', birthdayDay: '' });
    }
  };

  const handleAnniversaryChange = (text: string) => {
    setAnniversaryInput(text);
    const parsed = parseBirthdayInput(text);
    if (parsed) {
      updateDraft({
        anniversaryMonth: parsed.month,
        anniversaryDay: parsed.day,
      });
      return;
    }
    if (!text.trim()) {
      updateDraft({ anniversaryMonth: '', anniversaryDay: '' });
    }
  };

  const handleSave = async () => {
    triggerCardHaptic();
    const person = await save(draft, {
      birthday: autoSendBirthday,
      anniversary: autoSendAnniversary,
    });
    if (person) {
      navigation.navigate('VaultList', {
        linkCreation: route.params?.linkCreation,
      });
    }
  };

  const hasBirthday = Boolean(draft.birthdayMonth && draft.birthdayDay);
  const hasAnniversary = Boolean(draft.anniversaryMonth && draft.anniversaryDay);
  const hasEmail = draft.email.trim().length > 0;
  const hasWhatsApp = draft.whatsapp.trim().length > 0;

  const soon = !AUTO_SEND_LIVE;
  const freeTierBody = soon
    ? AUTO_SEND_SOON_NOTE
    : canEnableAutoSend
      ? undefined
      : 'Occasio Pro unlocks auto-send arming. Upgrade in Account.';
  // What a tap on an unavailable switch says. Saving the person and sending cards yourself always works.
  const armReason = (hasDate: boolean, dateName: string): string | null =>
    !canEnableAutoSend
      ? 'Auto-send is part of Occasio Pro. You can still save them and send cards yourself.'
      : !hasDate
        ? `Add ${dateName} first, then you can turn this on.`
        : null;

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.topBar, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => navigation.goBack()}
          hitSlop={8}
          style={styles.backButton}
        >
          <Text style={styles.backLabel}>←</Text>
        </Pressable>
        {/* Always tappable: when something stops a save, tapping it says what, instead of doing nothing. */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Save person"
          accessibilityState={{ busy: isSaving }}
          disabled={isSaving}
          onPress={() => void handleSave()}
          hitSlop={8}
        >
          <Text style={[styles.saveLabel, isSaving && styles.saveDisabled]}>
            {isSaving ? 'Saving…' : 'Save'}
          </Text>
        </Pressable>
      </View>

      {/* Above the form, not under it: an error at the bottom of a long form is never seen. */}
      {error ? (
        <View style={styles.banner}>
          <NoticeCard tone="problem" title="Not saved yet" message={error} onDismiss={clearError} />
        </View>
      ) : null}

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + spacing.xl },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <AddPersonHero />

        {personCapReached ? (
          <Text style={styles.warn}>
            Your Vault has room for {personCapForTier(tier)} people, and it is full.
          </Text>
        ) : null}

        <View style={styles.form}>
          <AddPersonSection label="The individual">
            <AddPersonNameField
              value={draft.personName}
              onChangeText={(personName) => updateDraft({ personName })}
            />
          </AddPersonSection>

          <AddPersonSection label="Relationship">
            <RelationshipChipGrid
              value={draft.relationshipType}
              onChange={(relationshipType) => updateDraft({ relationshipType })}
            />
          </AddPersonSection>

          <AddPersonDivider />

          <AddPersonSection label="Birthday">
            <DateField
              value={birthdayInput}
              onChangeText={handleBirthdayChange}
              placeholder="Pick birthday"
              maximumDate={new Date()}
            />
          </AddPersonSection>

          <AddPersonSection label="Anniversary">
            <DateField
              value={anniversaryInput}
              onChangeText={handleAnniversaryChange}
              placeholder="Pick anniversary"
              maximumDate={new Date()}
            />
          </AddPersonSection>

          <AddPersonSection label="WhatsApp">
            <AddPersonWhatsAppField
              value={draft.whatsapp}
              onChangeText={(whatsapp) =>
                updateDraft({
                  whatsapp,
                  whatsappConsent: whatsapp.trim() ? draft.whatsappConsent : false,
                })
              }
            />
          </AddPersonSection>

          <AddPersonAutoSendCard
            title="They agreed to get cards on WhatsApp"
            enabled={hasWhatsApp && draft.whatsappConsent}
            disabled={!hasWhatsApp}
            blockedReason="Add their WhatsApp number first, then you can turn this on."
            onToggle={() => updateDraft({ whatsappConsent: !draft.whatsappConsent })}
            body={
              soon
                ? DELIVERY_SOON_NOTE
                : 'Only with their number and their OK can we send a card on WhatsApp for you after you approve it, up to 100 a year. Otherwise you share the link yourself.'
            }
            soon={soon}
          />

          <AddPersonSection label="Email">
            <AddPersonEmailField
              value={draft.email}
              onChangeText={(email) =>
                updateDraft({
                  email,
                  emailConsent: email.trim() ? draft.emailConsent : false,
                })
              }
            />
          </AddPersonSection>

          <AddPersonAutoSendCard
            title="They agreed to get cards by email"
            enabled={hasEmail && draft.emailConsent}
            disabled={!hasEmail}
            blockedReason="Add their email first, then you can turn this on."
            onToggle={() => updateDraft({ emailConsent: !draft.emailConsent })}
            body={
              soon
                ? DELIVERY_SOON_NOTE
                : 'Only with their email and their OK can we email a card for you after you approve it. Otherwise you share the link yourself.'
            }
            soon={soon}
          />

          <AddPersonAutoSendCard
            title="Arm birthday auto-send"
            enabled={autoSendBirthday && canEnableAutoSend}
            disabled={!canEnableAutoSend || !hasBirthday}
            blockedReason={armReason(hasBirthday, 'a birthday')}
            onToggle={() => setAutoSendBirthday((current) => !current)}
            body={freeTierBody}
            soon={soon}
          />

          <AddPersonAutoSendCard
            title="Arm anniversary auto-send"
            enabled={autoSendAnniversary && canEnableAutoSend}
            disabled={!canEnableAutoSend || !hasAnniversary}
            blockedReason={armReason(hasAnniversary, 'an anniversary')}
            onToggle={() => setAutoSendAnniversary((current) => !current)}
            body={freeTierBody}
            soon={soon}
          />

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  backButton: {
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
  },
  backLabel: {
    fontSize: typography.sizeLg,
    color: colors.ink,
  },
  saveLabel: {
    fontSize: typography.sizeSm,
    fontWeight: typography.weightSemibold,
    color: colors.accent,
    minHeight: 44,
    lineHeight: 44,
  },
  saveDisabled: {
    opacity: 0.45,
  },
  content: {
    paddingHorizontal: spacing.lg,
  },
  form: {
    gap: spacing.lg,
  },
  warn: {
    fontSize: typography.sizeSm,
    color: colors.error,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  banner: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
});
