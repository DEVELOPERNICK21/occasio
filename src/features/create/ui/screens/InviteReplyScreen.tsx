import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, View } from 'react-native';
import { DateField } from '../../../../shared/ui/DateField';
import { Field } from '../../../../shared/ui/Field';
import { Screen } from '../../../../shared/ui/Screen';
import { ScreenHeaderAction } from '../../../../shared/ui/ScreenHeaderAction';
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
  isoToFieldDate,
  replyProblem,
  shortDay,
} from '../../domain/invitation';
import { InviteInput } from '../components/InviteInput';
import { InviteProgress } from '../components/InviteProgress';

type Props = NativeStackScreenProps<InviteStackParamList, 'InviteReply'>;

const NOTE_MAX = 280;

/** Step three: where replies go, a line to open with, and a note for the guests. All of it is optional. */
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

  return (
    <Screen
      title="Replies"
      subtitle="How guests answer, and a word from you."
      progress={<InviteProgress stage="reply" />}
      onBack={() => navigation.goBack()}
      headerAction={<ScreenHeaderAction label="Next" disabled={problem !== null} onPress={() => navigation.navigate('AddPhotos')} />}
    >
      <View style={styles.form}>
        <Field
          label="WhatsApp number for replies"
          hint="Guests tap once to send you their answer. Leave it empty and the page shows no reply button."
        >
          <View style={styles.phoneRow}>
            <View style={styles.country}>
              <Text style={styles.plus}>+</Text>
              <InviteInput
                value={invitation.rsvpCountry}
                onChangeText={(text) => updateInvitation({ rsvpCountry: text.replace(/\D/g, '').slice(0, 4) })}
                keyboardType="number-pad"
                maxLength={4}
                accessibilityLabel="Country code"
                style={styles.countryInput}
              />
            </View>
            <InviteInput
              value={invitation.rsvpPhone}
              onChangeText={(rsvpPhone) => updateInvitation({ rsvpPhone: rsvpPhone.replace(/[^\d\s]/g, '').slice(0, 16) })}
              keyboardType="phone-pad"
              placeholder="98765 43210"
              accessibilityLabel="WhatsApp number"
              style={styles.phoneInput}
            />
          </View>
        </Field>

        <Field label="Please reply by" hint="Optional. Guests see it above the reply.">
          <DateField
            value={isoToFieldDate(invitation.rsvpBy)}
            display={shortDay(invitation.rsvpBy)}
            onChangeText={(text) => updateInvitation({ rsvpBy: fieldDateToIso(text) })}
            placeholder="Pick a day"
            accessibilityLabel="Reply by day"
            minimumDate={today}
            maximumDate={lastDay && lastDay >= today ? lastDay : undefined}
          />
        </Field>

        <Field label="Line above the names" hint={`Optional. Without one the page says “${defaultHostLine(invitation.occasion)}”.`}>
          <InviteInput
            value={invitation.hostLine}
            onChangeText={(hostLine) => updateInvitation({ hostLine })}
            placeholder={defaultHostLine(invitation.occasion)}
            maxLength={INVITATION_LIMITS.hostLine}
          />
        </Field>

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
                  <View style={[styles.radio, selected && styles.radioOn]}>
                    {selected ? <View style={styles.radioDot} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        ) : null}

        <Field label="A note for your guests" hint={`${draft.message.length}/${NOTE_MAX} characters. Optional.`}>
          <InviteInput
            value={draft.message}
            onChangeText={(text) => setMessage(text.slice(0, NOTE_MAX))}
            placeholder="We would be honoured to have you with us."
            multiline
            style={styles.note}
          />
        </Field>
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
