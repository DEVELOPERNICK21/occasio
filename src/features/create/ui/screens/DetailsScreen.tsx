import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { ChevronRight, PenLine } from '../../../../shared/ui/icons/lucide';
import { Field } from '../../../../shared/ui/Field';
import { Text } from '../../../../shared/ui/Text';
import { TextInput, type TextInputHandle } from '../../../../shared/ui/TextInput';
import { useAuth } from '../../../auth/application/useAuth';
import { Toggle } from '../../../../shared/ui/Toggle';
import { useCreateDraftContext } from '../../application/CreateDraftContext';
import {
  isInteractiveExperience,
  resolveDraftExperienceMode,
} from '../../domain/experienceMode';
import type { CreateStackParamList } from '../../../../shared/navigation/types';
import { Screen } from '../../../../shared/ui/Screen';
import { ScreenFooterCta } from '../../../../shared/ui/ScreenFooterCta';
import { colors, radius, spacing, typography } from '../../../../shared/theme/tokens';
import { CreateProgress } from '../components/CreateProgress';
import { MAX_REASONS, nameHint, REASON_MAX_CHARS } from '../../domain/creationRules';
import { readyWishes } from '../../domain/festivalWishes';
import { messageStarters } from '../../domain/messageStarters';

type Props = NativeStackScreenProps<CreateStackParamList, 'Details'>;

const MESSAGE_MAX = 280;
const STARTER_WIDTH = 236;
const WISH_WIDTH = 272;

export function DetailsScreen({ navigation }: Props) {
  const { user } = useAuth();
  const {
    draft,
    isEditing,
    setRecipientName,
    setFromName,
    setMessage,
    setBalloonLine,
    setReasons,
    setPasscode,
    setPasscodeHint,
    setExperienceMode,
  } = useCreateDraftContext();

  useEffect(() => {
    if (draft.fromName.trim()) return;
    const accountName = user?.displayName?.trim();
    if (accountName) {
      setFromName(accountName);
    }
  }, [draft.fromName, setFromName, user?.displayName]);

  const interactiveDefault = isInteractiveExperience(draft.templateType);
  const interactiveOn =
    resolveDraftExperienceMode(draft.templateType, draft.experienceMode) ===
    'story';
  const reasonRows =
    draft.reasons.length > 0 ? draft.reasons : ['', '', ''];
  const [lockOn, setLockOn] = useState(draft.passcode.length > 0);
  // The extras stay folded until asked for, unless this card already uses one.
  const [more, setMore] = useState(
    () =>
      draft.passcode.length > 0 ||
      Boolean(draft.hasPasscode) ||
      draft.balloonLine.trim().length > 0 ||
      draft.reasons.some((reason) => reason.trim().length > 0),
  );
  const messageRef = useRef<TextInputHandle>(null);
  const starters = messageStarters(draft.occasion, draft.templateType);
  const wishes = readyWishes(draft.templateType);
  // Stay on show while the message is still a ready wish, so someone can try another.
  const showWishes =
    wishes.length > 0 &&
    (draft.message.trim().length === 0 || wishes.some((wish) => wish.text === draft.message));
  const balloonWords = draft.balloonLine
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return (
    <Screen
      title="Your words"
      subtitle="Their name and a line from you."
      keyboardAware
      progress={<CreateProgress stage="details" ready={Boolean(draft.recipientName.trim())} />}
      onBack={() => navigation.goBack()}
      footer={
        <ScreenFooterCta
          label="See my card"
          disabled={!draft.recipientName.trim()}
          hint={!draft.recipientName.trim() ? 'Add their name' : undefined}
          onPress={() => navigation.navigate('Preview')}
        />
      }
    >
      <View style={styles.form}>
        <Field label="To" hint={nameHint(isEditing)}>
          <TextInput
            placeholder="Recipient name"
            placeholderTextColor={colors.muted}
            accessibilityLabel="Recipient name"
            value={draft.recipientName}
            onChangeText={setRecipientName}
            editable={!isEditing}
            style={[styles.input, isEditing && styles.inputLocked]}
            autoCapitalize="words"
          />
        </Field>
        <Field label="From" hint="Signs the card so they know who sent it">
          <TextInput
            placeholder="Your name"
            placeholderTextColor={colors.muted}
            value={draft.fromName}
            onChangeText={setFromName}
            style={styles.input}
            autoCapitalize="words"
          />
        </Field>
        <Field
          label="Message"
          hint={`${draft.message.length}/${MESSAGE_MAX} characters`}
        >
          <View style={styles.messageStack}>
            {draft.message.trim().length === 0 ? (
              <View style={styles.starters}>
                <Text style={styles.startersLabel}>Not sure where to start? Tap one and finish it.</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  contentContainerStyle={styles.starterRow}
                >
                  {starters.map((starter) => (
                    <Pressable
                      key={starter}
                      accessibilityRole="button"
                      accessibilityLabel={`Start with: ${starter.trim()}`}
                      onPress={() => {
                        setMessage(starter);
                        messageRef.current?.focus();
                      }}
                      style={({ pressed }) => [styles.starter, pressed && styles.starterPressed]}
                    >
                      <PenLine size={14} color={colors.accentHover} strokeWidth={2} absoluteStrokeWidth />
                      <Text style={styles.starterText} numberOfLines={2}>
                        {starter.trim()}…
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            ) : null}
            {showWishes ? (
              <View style={styles.starters}>
                <Text style={styles.startersLabel}>Or send a ready wish. Change any word you like.</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  contentContainerStyle={styles.starterRow}
                >
                  {wishes.map((wish) => (
                    <Pressable
                      key={wish.text}
                      accessibilityRole="button"
                      accessibilityLabel={`Use this wish ${wish.for.toLowerCase()}: ${wish.text}`}
                      accessibilityState={{ selected: draft.message === wish.text }}
                      onPress={() => setMessage(wish.text)}
                      style={({ pressed }) => [
                        styles.wish,
                        draft.message === wish.text && styles.wishChosen,
                        pressed && styles.starterPressed,
                      ]}
                    >
                      <Text style={styles.wishFor}>{wish.for}</Text>
                      <Text style={styles.wishText} numberOfLines={5}>
                        {wish.text}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            ) : null}
            <TextInput
              ref={messageRef}
              placeholder="Write something personal"
              placeholderTextColor={colors.muted}
              value={draft.message}
              onChangeText={(text) => setMessage(text.slice(0, MESSAGE_MAX))}
              multiline
              style={[styles.input, styles.textArea]}
            />
          </View>
        </Field>

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: more }}
          accessibilityLabel="More options"
          onPress={() => setMore((open) => !open)}
          style={({ pressed }) => [styles.more, pressed && styles.starterPressed]}
        >
          <View style={styles.toggleCopy}>
            <Text style={styles.toggleTitle}>More options</Text>
            <Text style={styles.toggleHint}>
              {interactiveDefault ? 'Balloons, reasons and a passcode. All optional.' : 'A passcode. Optional.'}
            </Text>
          </View>
          <View style={more && styles.moreOpen}>
            <ChevronRight size={20} color={colors.muted} strokeWidth={2} absoluteStrokeWidth />
          </View>
        </Pressable>

        {more && interactiveDefault ? (
          <View style={styles.toggleRow}>
            <View style={styles.toggleCopy}>
              <Text style={styles.toggleTitle}>Interactive experience</Text>
              <Text style={styles.toggleHint}>
                Balloons, candle, gift, then photos and your letter
              </Text>
            </View>
            <Toggle
              value={interactiveOn}
              onValueChange={(on) =>
                setExperienceMode(on ? 'story' : 'classic')
              }
            />
          </View>
        ) : null}

        {more && interactiveDefault && interactiveOn ? (
          <Field
            label="Balloon line"
            hint={
              draft.balloonLine.trim()
                ? `${balloonWords}/8 words · pops inside balloons`
                : 'Optional · default: “You are so special”'
            }
          >
            <TextInput
              placeholder="You are so special"
              placeholderTextColor={colors.muted}
              value={draft.balloonLine}
              onChangeText={(text) => {
                const words = text.trim().split(/\s+/).filter(Boolean);
                if (words.length > 8) {
                  setBalloonLine(words.slice(0, 8).join(' '));
                  return;
                }
                setBalloonLine(text.slice(0, 72));
              }}
              style={styles.input}
              maxLength={72}
              autoCapitalize="sentences"
            />
          </Field>
        ) : null}

        {more && interactiveDefault && interactiveOn ? (
          <Field
            label="Reasons they open one by one"
            hint="Optional · up to 5 short lines, like “You laugh at my worst jokes”"
          >
            <View style={styles.reasons}>
              {reasonRows.map((value, index) => (
                <TextInput
                  key={index}
                  placeholder={`Reason ${index + 1}`}
                  placeholderTextColor={colors.muted}
                  value={value}
                  onChangeText={(text) => {
                    const next = [...reasonRows];
                    next[index] = text.slice(0, REASON_MAX_CHARS);
                    setReasons(next);
                  }}
                  style={styles.input}
                  maxLength={REASON_MAX_CHARS}
                />
              ))}
              {reasonRows.length < MAX_REASONS ? (
                <Text
                  style={styles.addReason}
                  onPress={() => setReasons([...reasonRows, ''])}
                  accessibilityRole="button"
                >
                  Add another reason
                </Text>
              ) : null}
            </View>
          </Field>
        ) : null}

        {more ? (
          <View style={styles.toggleRow}>
            <View style={styles.toggleCopy}>
              <Text style={styles.toggleTitle}>Lock with a passcode</Text>
              <Text style={styles.toggleHint}>
                {draft.hasPasscode && !lockOn
                  ? 'This card is already locked. Turn on to set a new code.'
                  : 'They enter 4 digits to open it — try your anniversary date'}
              </Text>
            </View>
            <Toggle
              value={lockOn}
              onValueChange={(on) => {
                setLockOn(on);
                if (!on) {
                  setPasscode('');
                  setPasscodeHint('');
                }
              }}
            />
          </View>
        ) : null}

        {more && lockOn ? (
          <>
            <Field
              label="Passcode"
              hint={
                draft.passcode.length > 0 && draft.passcode.length < 4
                  ? '4 digits needed'
                  : 'Tell them the code separately, or hint at it'
              }
            >
              <TextInput
                placeholder="0000"
                placeholderTextColor={colors.muted}
                value={draft.passcode}
                onChangeText={setPasscode}
                style={styles.input}
                keyboardType="number-pad"
                maxLength={4}
              />
            </Field>
            <Field label="Hint" hint="Optional · shown on the lock screen">
              <TextInput
                placeholder="The day we met"
                placeholderTextColor={colors.muted}
                value={draft.passcodeHint}
                onChangeText={setPasscodeHint}
                style={styles.input}
                maxLength={60}
              />
            </Field>
          </>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: {
    marginTop: spacing.md,
    gap: spacing.lg,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: typography.sizeMd,
    color: colors.ink,
  },
  inputLocked: {
    backgroundColor: colors.sidebar,
    color: colors.muted,
  },
  textArea: {
    minHeight: 132,
    textAlignVertical: 'top',
  },
  more: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  moreOpen: {
    transform: [{ rotate: '90deg' }],
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  toggleCopy: {
    flex: 1,
    gap: 4,
  },
  toggleTitle: {
    fontSize: typography.sizeMd,
    fontWeight: '600',
    color: colors.ink,
  },
  reasons: {
    gap: spacing.sm,
  },
  messageStack: {
    gap: spacing.sm,
  },
  starters: {
    gap: spacing.sm,
  },
  startersLabel: {
    fontSize: typography.sizeSm,
    color: colors.muted,
  },
  starterRow: {
    gap: spacing.sm,
    paddingRight: spacing.md,
  },
  starter: {
    width: STARTER_WIDTH,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  starterPressed: {
    backgroundColor: colors.sidebar,
  },
  starterText: {
    flex: 1,
    fontSize: typography.sizeSm,
    lineHeight: typography.sizeSm * 1.35,
    color: colors.inkSoft,
  },
  wish: {
    width: WISH_WIDTH,
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  wishChosen: {
    borderColor: colors.accent,
  },
  wishFor: {
    fontSize: typography.sizeXs,
    fontWeight: '600',
    color: colors.accentHover,
  },
  wishText: {
    fontSize: typography.sizeSm,
    lineHeight: typography.sizeSm * 1.35,
    color: colors.inkSoft,
  },
  addReason: {
    fontSize: typography.sizeSm,
    color: colors.accent,
    paddingVertical: spacing.xs,
  },
  toggleHint: {
    fontSize: typography.sizeSm,
    color: colors.muted,
    lineHeight: typography.sizeSm * 1.4,
  },
});
