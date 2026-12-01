import { CalendarDays, Clock, X, type LucideIcon } from '../../../../shared/ui/icons/lucide';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, spacing, typography } from '../../../../shared/theme/tokens';
import { DateField } from '../../../../shared/ui/DateField';
import { Text } from '../../../../shared/ui/Text';
import {
  INVITATION_LIMITS,
  clockLabel,
  fieldDateToIso,
  isoToFieldDate,
  type InvitationEventDraft,
} from '../../domain/invitation';
import { shortDayLabel } from '../../domain/inviteJourney';
import { InviteInput } from './InviteInput';

type Props = {
  index: number;
  event: InvitationEventDraft;
  /** The day of the whole invitation: an event with no day of its own happens then. */
  mainDay: string;
  minimumDate: Date;
  onChange: (patch: Partial<InvitationEventDraft>) => void;
  onRemove: () => void;
};

/** The day or the time of an event as a small chip with its icon: tap it to change. */
function Chip({ Icon, label, empty }: { Icon: LucideIcon; label: string; empty: boolean }) {
  return (
    <View style={styles.chip}>
      <Icon size={16} color={colors.accentHover} strokeWidth={2.2} absoluteStrokeWidth />
      <Text style={[styles.chipText, empty && styles.chipEmpty]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

/** One part of the day: its name, its day and time, and where it is if that is not the main venue. */
export function InviteEventRow({ index, event, mainDay, minimumDate, onChange, onRemove }: Props) {
  const day = event.date || mainDay;
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <Text style={styles.number}>{`Event ${index + 1}`}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Remove ${event.title.trim() || `event ${index + 1}`}`}
          hitSlop={10}
          onPress={onRemove}
          style={styles.remove}
        >
          <X size={18} color={colors.muted} strokeWidth={2.2} absoluteStrokeWidth />
        </Pressable>
      </View>
      <InviteInput
        value={event.title}
        onChangeText={(title) => onChange({ title })}
        placeholder="Name, for example Sangeet"
        autoCapitalize="words"
        maxLength={INVITATION_LIMITS.eventTitle}
        accessibilityLabel={`Name of event ${index + 1}`}
      />
      <View style={styles.pair}>
        <View style={styles.dayHalf}>
          <DateField
            value={isoToFieldDate(day)}
            display={shortDayLabel(day)}
            onChangeText={(text) => onChange({ date: fieldDateToIso(text) })}
            placeholder="Day"
            accessibilityLabel={`Day of event ${index + 1}`}
            minimumDate={minimumDate}
            calendar
            trigger={<Chip Icon={CalendarDays} label={shortDayLabel(day) || 'Day'} empty={!day} />}
          />
        </View>
        <View style={styles.half}>
          <DateField
            mode="time"
            value={event.time}
            display={clockLabel(event.time)}
            onChangeText={(time) => onChange({ time })}
            placeholder="Time"
            accessibilityLabel={`Time of event ${index + 1}`}
            trigger={<Chip Icon={Clock} label={clockLabel(event.time) || 'Time'} empty={!event.time} />}
          />
        </View>
      </View>
      <InviteInput
        value={event.venue}
        onChangeText={(venue) => onChange({ venue })}
        placeholder="Another place? Name it"
        maxLength={INVITATION_LIMITS.venue}
        accessibilityLabel={`Place of event ${index + 1}`}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.sidebar,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  number: {
    fontSize: typography.sizeXs,
    fontWeight: typography.weightSemibold,
    color: colors.muted,
  },
  remove: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pair: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  half: {
    flex: 1,
  },
  // "Tue 23 Feb" is longer than "6:30 PM", so the day takes a little more of the row.
  dayHalf: {
    flex: 1.3,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    minHeight: 48,
    paddingHorizontal: spacing.sm + spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipText: {
    flexShrink: 1,
    fontSize: typography.sizeMd,
    color: colors.ink,
  },
  chipEmpty: {
    color: colors.muted,
  },
});
