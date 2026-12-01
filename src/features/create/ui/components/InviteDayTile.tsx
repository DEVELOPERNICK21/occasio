import { StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { colors, radius, spacing, typography } from '../../../../shared/theme/tokens';
import { CalendarHeart } from '../../../../shared/ui/icons/lucide';
import { Text } from '../../../../shared/ui/Text';
import { calendarPage, countdownLine, daysToGo } from '../../domain/inviteJourney';

/**
 * The day as a page torn from a wall calendar, with how long there is to go. Before a day is picked,
 * an empty page that asks to be tapped.
 */
export function InviteDayTile({ iso }: { iso: string }) {
  const page = calendarPage(iso);
  if (!page) {
    return (
      <View style={styles.empty}>
        <CalendarHeart size={26} color={colors.accentHover} strokeWidth={1.8} absoluteStrokeWidth />
        <Text style={styles.emptyText}>Tap to pick the day</Text>
      </View>
    );
  }
  const countdown = countdownLine(daysToGo(iso, new Date()));
  return (
    <View style={styles.row}>
      <Animated.View key={iso} entering={ZoomIn.springify()} style={styles.page}>
        <View style={styles.band}>
          <Text style={styles.month}>{page.month.slice(0, 3).toUpperCase()}</Text>
        </View>
        <Text style={styles.day}>{page.day}</Text>
        <Text style={styles.year}>{page.year}</Text>
      </Animated.View>
      <View style={styles.copy}>
        <Text style={styles.weekday}>{page.weekday}</Text>
        {countdown ? <Text style={styles.countdown}>{countdown}</Text> : null}
        <Text style={styles.change}>Tap to change</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.accentSoft,
    backgroundColor: colors.sidebar,
  },
  emptyText: {
    fontSize: typography.sizeMd,
    fontWeight: typography.weightMedium,
    color: colors.accentHover,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  page: {
    width: 78,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    overflow: 'hidden',
    paddingBottom: spacing.xs,
  },
  band: {
    alignSelf: 'stretch',
    alignItems: 'center',
    paddingVertical: 3,
    backgroundColor: colors.accent,
  },
  month: {
    fontSize: typography.sizeXs,
    fontWeight: typography.weightSemibold,
    letterSpacing: 1.2,
    color: colors.white,
  },
  day: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: typography.weightSemibold,
    color: colors.ink,
  },
  year: {
    fontSize: 10,
    color: colors.muted,
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  weekday: {
    fontSize: typography.sizeLg,
    fontWeight: typography.weightSemibold,
    color: colors.ink,
  },
  countdown: {
    fontSize: typography.sizeSm,
    fontWeight: typography.weightMedium,
    color: colors.accentHover,
  },
  change: {
    fontSize: typography.sizeXs,
    color: colors.muted,
  },
});
