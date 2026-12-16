import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, View } from 'react-native';
import { DateField } from '../../../../shared/ui/DateField';
import { Screen } from '../../../../shared/ui/Screen';
import { ScreenFooterCta } from '../../../../shared/ui/ScreenFooterCta';
import { Text } from '../../../../shared/ui/Text';
import { Toggle } from '../../../../shared/ui/Toggle';
import { colors, radius, spacing, typography } from '../../../../shared/theme/tokens';
import type { InviteStackParamList } from '../../../../shared/navigation/types';
import { useCreateDraftContext } from '../../application/CreateDraftContext';
import {
  INVITATION_LIMITS,
  INVOCATION_CHOICES,
  INVOCATION_LINES,
  OCCASION_INFO,
  defaultHostLine,
  fieldDateToIso,
  invitationProblem,
  isoToFieldDate,
  replyProblem,
  shortDay,
} from '../../domain/invitation';
import { InviteInput } from '../components/InviteInput';
import { InviteLiveCard } from '../components/InviteLiveCard';
import { CreateProgress } from '../components/CreateProgress';
import { InviteQuestion } from '../components/InviteQuestion';

type Props = NativeStackScreenProps<InviteStackParamList, 'InviteReply'>;

const NOTE_MAX = 280;

/**
 * Part of the details step, and optional: where replies go, a line to open with, and a note for the guests. All of it is optional,
 * so every question is open at once; each gets a tick when answered and adds a touch to the card.
 */
export function InviteReplyScreen({ navigation }: Props) {
  const { draft, updateInvitation, setMessage } = useCreateDraftContext();
  const invitation = draft.invitation;
  if (!invitation) {
    return (
      <Screen title="Invitations" onBack={() => navigation.navigate('InviteHome')}>
        <Text style={styles.problem}>This invitation was cleared. Go back and start again.</Text>
      </Screen>
    );
  }

  const info = OCCASION_INFO[invitation.occasion];
  const problem = replyProblem(invitation);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const lastDay = invitation.date ? new Date(`${invitation.date}T00:00:00`) : undefined;
  const answered = {
    phone: invitation.rsvpPhone.trim() !== '' && problem === null,
    by: invitation.rsvpBy !== '',
    opening: invitation.hostLine.trim() !== '' || invitation.blessing !== 'none',
    note: draft.message.trim() !== '',
  };
  const asking = (Object.keys(answered) as Array<keyof typeof answered>).find((key) => !answered[key]) ?? null;

  return (
    <Screen
      title="Replies"
      subtitle="How guests answer, and a word from you. All optional."
      progress={<CreateProgress stage="details" ready={invitationProblem(invitation) === null} />}
      onBack={() => navigation.goBack()}
      keyboardAware
      footer={
        <ScreenFooterCta
          label="Done"
          disabled={problem !== null}
          hint={problem}
          onPress={() => navigation.goBack()}
        />
      }
    >
      <InviteLiveCard invitation={invitation} note={draft.message} />
      <View style={styles.form}>
        <InviteQuestion
          number={1}
          question="Where should replies come?"
          hint="Guests tap once to send you their answer on WhatsApp. Leave it empty and the page shows no reply button."
          optional
          answered={answered.phone}
          asking={asking === 'phone'}
        >
          <View style={styles.phoneRow}>
            <View style={styles.country}>
              <Text style={styles.plus}>+</Text>
              <InviteInput
                value={invitation.rsvpCountry}
                onChangeText={(text) =>
                  updateInvitation({
                    rsvpCountry: text.replace(/\D/g, '').slice(0, 4),
                  })
                }
                keyboardType="number-pad"
                maxLength={4}
                accessibilityLabel="Country code"
                style={styles.countryInput}
              />
            </View>
            <InviteInput
              value={invitation.rsvpPhone}
              onChangeText={(rsvpPhone) =>
                updateInvitation({
                  rsvpPhone: rsvpPhone.replace(/[^\d\s]/g, '').slice(0, 16),
                })
              }
              keyboardType="phone-pad"
              placeholder="98765 43210"
              accessibilityLabel="WhatsApp number"
              style={styles.phoneInput}
            />
          </View>
        </InviteQuestion>

        <InviteQuestion
          number={2}
          question="Reply by when?"
          hint="Guests see it above the reply."
          optional
          answered={answered.by}
          asking={asking === 'by'}
        >
          <DateField
            value={isoToFieldDate(invitation.rsvpBy)}
            display={shortDay(invitation.rsvpBy)}
            onChangeText={(text) => updateInvitation({ rsvpBy: fieldDateToIso(text) })}
            placeholder="Pick a day"
            accessibilityLabel="Reply by day"
            minimumDate={today}
            maximumDate={lastDay && lastDay >= today ? lastDay : undefined}
          />
        </InviteQuestion>

        <InviteQuestion
          number={3}
          question="How should it open?"
          hint={`The line above the names, where family names go. Without one the page says “${defaultHostLine(invitation.occasion)}”.`}
          optional
          answered={answered.opening}
          asking={asking === 'opening'}
        >
          <InviteInput
            value={invitation.hostLine}
            onChangeText={(hostLine) => updateInvitation({ hostLine })}
            placeholder={defaultHostLine(invitation.occasion)}
            accessibilityLabel="Line above the names"
            maxLength={INVITATION_LIMITS.hostLine}
          />

          {info.offersBlessing ? (
            <View style={styles.toggleRow}>
              <View style={styles.toggleCopy}>
                <Text style={styles.toggleTitle}>Begin with a blessing</Text>
                <Text style={styles.toggleHint}>
                  A small Ganesha and the line you choose head the page and each part of it, with the Ganesh verse.
                </Text>
              </View>
              <Toggle
                value={invitation.blessing !== 'none'}
                onValueChange={(on) => updateInvitation({ blessing: on ? 'ganesh' : 'none' })}
              />
            </View>
          ) : null}
          {info.offersBlessing && invitation.blessing !== 'none' ? (
            <View style={styles.lines} accessibilityRole="radiogroup" accessibilityLabel="The line to open with">
              {INVOCATION_CHOICES.map((choice) => {
                const selected = invitation.blessing === choice;
                return (
                  <Pressable
                    key={choice}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    onPress={() => updateInvitation({ blessing: choice })}
                    style={({ pressed }) => [styles.line, selected && styles.lineOn, pressed && styles.pressed]}
                  >
                    <Text style={styles.lineText}>{INVOCATION_LINES[choice]}</Text>
                    <View style={[styles.radio, selected && styles.radioOn]}>{selected ? <View style={styles.radioDot} /> : null}</View>
                  </Pressable>
                );
              })}
            </View>
          ) : null}
        </InviteQuestion>

        <InviteQuestion
          number={4}
          question="A word for your guests"
          hint={`${draft.message.length}/${NOTE_MAX} characters.`}
          optional
          answered={answered.note}
          asking={asking === 'note'}
        >
          <InviteInput
            value={draft.message}
            onChangeText={(text) => setMessage(text.slice(0, NOTE_MAX))}
            placeholder="We would be honoured to have you with us."
            accessibilityLabel="A note for your guests"
            multiline
            style={styles.note}
          />
        </InviteQuestion>
      </View>
      {problem ? <Text style={styles.problem}>{problem}</Text> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: {
    marginTop: spacing.md,
    gap: spacing.lg,
  },
  phoneRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  country: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  plus: {
    fontSize: typography.sizeMd,
    color: colors.muted,
  },
  countryInput: {
    width: 64,
    textAlign: 'center',
  },
  phoneInput: {
    flex: 1,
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
    fontWeight: typography.weightSemibold,
    color: colors.ink,
  },
  toggleHint: {
    fontSize: typography.sizeSm,
    color: colors.muted,
  },
  lines: {
    gap: spacing.sm,
    marginTop: -spacing.sm,
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  lineOn: {
    borderColor: colors.accent,
    borderWidth: 2,
    backgroundColor: colors.sidebar,
  },
  pressed: {
    opacity: 0.85,
  },
  lineText: {
    flex: 1,
    fontSize: typography.sizeMd,
    color: colors.ink,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: {
    borderColor: colors.accent,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
  },
  note: {
    minHeight: 110,
    textAlignVertical: 'top',
  },
  problem: {
    marginTop: spacing.lg,
    fontSize: typography.sizeSm,
    color: colors.error,
  },
});
