import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { CalendarHeart, ChevronRight } from '../../../../shared/ui/icons/lucide';
import { Text } from '../../../../shared/ui/Text';
import { FestivalArt } from '../../../../shared/ui/art/FestivalArt';
import { triggerTabHaptic } from '../../../../shared/platform/haptics';
import { colors, radius, spacing, typography } from '../../../../shared/theme/tokens';
import {
  countdownLabel,
  holidayDateLabel,
  type Holiday,
  type HolidayOccurrence,
} from '../../domain/holidays';
import { namesLine } from '../../domain/festivalCoach';
import { getTemplateTheme } from '../../domain/templateTheme';
import { festivalArtFor } from '../../domain/festivalArt';
import { TemplateOccasionIcon } from './TemplateOccasionIcon';

/** Someone saved in the Vault that a festival is worth a wish to. */
export type FestivalPerson = { id: string; name: string };

type Props = {
  /** The festivals coming up, soonest first. */
  items: readonly HolidayOccurrence[];
  /** One to show large instead of the next one: the festival with this person's people in it. */
  leadId?: Holiday['id'] | null;
  /** The day it is, so dates read as "Fri 20 Nov" this year and carry the year after. */
  now: Date;
  /** Starts a card for that festival: for this person, or for nobody yet. */
  onPick: (holiday: Holiday, personId: string | null) => void;
  /** Opens every festival and holiday. */
  onSeeAll: () => void;
  /** Who to wish, best first, by festival id. */
  people?: Readonly<Record<string, readonly FestivalPerson[]>>;
  /** A festival a card above already names, so it is not said twice. It keeps its chip. */
  skipId?: string | null;
};

/** How many other people are offered beside the first. */
const MORE_PEOPLE = 2;

const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;

/** "In 11 days" is "11d" in a chip. */
const shortCountdown = (daysUntil: number) => (daysUntil > 1 ? `${daysUntil}d` : countdownLabel(daysUntil));

function Art({ holidayId, size }: { holidayId: Holiday['id']; size: number }) {
  const art = festivalArtFor(holidayId);
  return art ? (
    <FestivalArt motif={art.hero} size={size} />
  ) : (
    <TemplateOccasionIcon templateType={holidayId} size={size * 0.7} color={getTemplateTheme(holidayId).accent} />
  );
}

function PersonPill({ label, hint, onPress }: { label: string; hint: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={hint}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [styles.pill, pressed && styles.pressed]}
    >
      <Text style={styles.pillText} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

/**
 * The festivals coming up, at a glance: one as a row with its button ("Wish Mom"), and all of them as small chips
 * that swap it. Seeing what is next takes no tap, and starting a wish for it takes one.
 */
export function UpcomingHolidays({ items, now, onPick, onSeeAll, people, leadId, skipId }: Props) {
  const [chosenId, setChosenId] = useState<Holiday['id'] | null>(null);
  const free = items.filter((item) => item.holiday.id !== skipId);
  // What was tapped; else the one worth leading with; else the next one still to come.
  const shown =
    items.find((item) => item.holiday.id === chosenId) ??
    free.find((item) => item.holiday.id === leadId) ??
    free.find((item) => item.daysUntil >= 0) ??
    items[0];

  if (!shown) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Festivals and holidays"
        accessibilityHint="Opens the list of festivals and holidays"
        onPress={onSeeAll}
        hitSlop={8}
        style={styles.emptyLink}
      >
        <CalendarHeart size={18} color={colors.accent} strokeWidth={2} absoluteStrokeWidth />
        <Text style={styles.emptyText}>Festivals and holidays</Text>
        <ChevronRight size={16} color={colors.accent} strokeWidth={2} absoluteStrokeWidth />
      </Pressable>
    );
  }

  const { holiday, date, daysUntil } = shown;
  const theme = getTemplateTheme(holiday.id);
  const when = countdownLabel(daysUntil);
  const day = holidayDateLabel(date, now);
  const [first, ...others] = people?.[holiday.id] ?? [];
  const forLine = first ? `. For ${namesLine([first, ...others].map((p) => p.name))}` : '';

  return (
    <View style={styles.section} accessibilityLabel="Festivals coming up">
      <Animated.View
        key={holiday.id}
        entering={FadeIn.duration(180)}
        style={[styles.spot, { backgroundColor: theme.softBackground, borderColor: theme.accentSecondary }]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${holiday.label}. ${when}, ${day}${forLine}`}
          accessibilityHint="Starts a card for this festival"
          onPress={() => onPick(holiday, first?.id ?? null)}
          style={({ pressed }) => [styles.main, pressed && styles.pressed]}
        >
          <View style={styles.art}>
            <Art holidayId={holiday.id} size={40} />
          </View>
          <View style={styles.copy}>
            <Text style={styles.name} numberOfLines={1}>
              {holiday.label}
            </Text>
            <Text style={styles.when} numberOfLines={1}>
              <Text style={styles.whenStrong}>{when}</Text>
              {` · ${day}`}
            </Text>
          </View>
          <View style={styles.go}>
            <Text style={styles.goText} numberOfLines={1}>
              {first ? `Wish ${firstName(first.name)}` : 'Send wish'}
            </Text>
          </View>
        </Pressable>
        {others.length > 0 ? (
          <View style={styles.others}>
            <Text style={styles.or}>or</Text>
            {others.slice(0, MORE_PEOPLE).map((person) => (
              <PersonPill
                key={person.id}
                label={firstName(person.name)}
                hint={`Wish ${person.name} for ${holiday.label}`}
                onPress={() => onPick(holiday, person.id)}
              />
            ))}
            <PersonPill
              label="Someone else"
              hint={`Wish someone else for ${holiday.label}`}
              onPress={() => onPick(holiday, null)}
            />
          </View>
        ) : null}
      </Animated.View>

      <View style={styles.chipRow}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.scroller}
          contentContainerStyle={styles.chips}
        >
          {items.map((item) => {
            const selected = item.holiday.id === holiday.id;
            const chipTheme = getTemplateTheme(item.holiday.id);
            return (
              <Pressable
                key={item.holiday.id}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={`Show ${item.holiday.label}, ${countdownLabel(item.daysUntil).toLowerCase()}`}
                onPress={() => {
                  triggerTabHaptic();
                  setChosenId(item.holiday.id);
                }}
                hitSlop={{ top: 4, bottom: 4 }}
                style={[
                  styles.chip,
                  selected && { backgroundColor: chipTheme.softBackground, borderColor: chipTheme.accent },
                ]}
              >
                <Art holidayId={item.holiday.id} size={20} />
                <Text style={styles.chipName} numberOfLines={1}>
                  {item.holiday.label}
                </Text>
                <Text style={styles.chipDays}>{shortCountdown(item.daysUntil)}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="See all festivals and holidays"
          onPress={onSeeAll}
          hitSlop={8}
          style={styles.all}
        >
          <Text style={styles.allText}>All</Text>
          <ChevronRight size={16} color={colors.accent} strokeWidth={2} absoluteStrokeWidth />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.sm,
  },
  spot: {
    padding: spacing.sm,
    gap: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  main: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  pressed: {
    opacity: 0.85,
  },
  art: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  name: {
    fontSize: typography.sizeMd,
    fontWeight: typography.weightSemibold,
    color: colors.ink,
    letterSpacing: -0.2,
  },
  when: {
    fontSize: typography.sizeXs,
    color: colors.inkSoft,
  },
  whenStrong: {
    fontWeight: typography.weightSemibold,
    color: colors.ink,
  },
  go: {
    minHeight: 40,
    maxWidth: 140,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    backgroundColor: colors.accentHover,
  },
  goText: {
    fontSize: typography.sizeSm,
    fontWeight: typography.weightSemibold,
    color: colors.white,
  },
  others: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingLeft: spacing.xs,
  },
  or: {
    fontSize: typography.sizeXs,
    color: colors.inkSoft,
  },
  pill: {
    minHeight: 32,
    maxWidth: 140,
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pillText: {
    fontSize: typography.sizeSm,
    fontWeight: typography.weightMedium,
    color: colors.ink,
  },
  chipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  /* The chips run to the screen's left edge; the side padding matches `Screen` (spacing.lg). */
  scroller: {
    flex: 1,
    marginLeft: -spacing.lg,
  },
  chips: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingLeft: spacing.lg,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipName: {
    maxWidth: 120,
    fontSize: typography.sizeSm,
    fontWeight: typography.weightMedium,
    color: colors.ink,
  },
  chipDays: {
    fontSize: typography.sizeXs,
    color: colors.muted,
  },
  all: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    minHeight: 36,
  },
  allText: {
    fontSize: typography.sizeSm,
    fontWeight: typography.weightMedium,
    color: colors.accent,
  },
  emptyLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 32,
  },
  emptyText: {
    flex: 1,
    fontSize: typography.sizeSm,
    fontWeight: typography.weightMedium,
    color: colors.accent,
  },
});
