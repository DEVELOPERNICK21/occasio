import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import { Plus } from '../../../../shared/ui/icons/lucide';
import { Field } from '../../../../shared/ui/Field';
import { Screen } from '../../../../shared/ui/Screen';
import { ScreenFooterCta } from '../../../../shared/ui/ScreenFooterCta';
import { Text } from '../../../../shared/ui/Text';
import { colors, radius, spacing, typography } from '../../../../shared/theme/tokens';
import type { InviteStackParamList } from '../../../../shared/navigation/types';
import { useCreateDraftContext } from '../../application/CreateDraftContext';
import {
  INVITATION_LIMITS,
  MAX_INVITATION_EVENTS,
  OCCASION_INFO,
  invitationProblem,
  planProblem,
  type InvitationDraft,
  type InvitationEventDraft,
} from '../../domain/invitation';
import { InviteEventIcon } from '../components/InviteEventIcon';
import { InviteEventRow } from '../components/InviteEventRow';
import { InviteInput } from '../components/InviteInput';
import { InviteLiveCard, paletteFor } from '../components/InviteLiveCard';
import { CreateProgress } from '../components/CreateProgress';
import { InviteQuestion } from '../components/InviteQuestion';
import { InviteTouchChip, InviteTouchRow, InviteTouches } from '../components/InviteTouch';

type Props = NativeStackScreenProps<InviteStackParamList, 'InvitePlan'>;

/**
 * Part of the details step, and optional: the parts of the day, added by tapping their pictures. Each one joins the timeline below
 * and appears on the card at the top; guests light a lamp or collect a star for each.
 */
export function InvitePlanScreen({ navigation }: Props) {
  const { draft, updateInvitation } = useCreateDraftContext();
  const invitation = draft.invitation;
  if (!invitation) {
    return (
      <Screen title="Invitations" onBack={() => navigation.navigate('InviteHome')}>
        <Text style={styles.empty}>This invitation was cleared. Go back and start again.</Text>
      </Screen>
    );
  }
  return (
    <PlanTimeline
      invitation={invitation}
      note={draft.message}
      update={updateInvitation}
      onBack={() => navigation.goBack()}
      onNext={() => navigation.goBack()}
    />
  );
}

type TimelineProps = {
  invitation: InvitationDraft;
  note: string;
  update: (patch: Partial<InvitationDraft>) => void;
  onBack: () => void;
  onNext: () => void;
};

function PlanTimeline({ invitation, note, update, onBack, onNext }: TimelineProps) {
  const info = OCCASION_INFO[invitation.occasion];
  const art = paletteFor(invitation);
  const problem = planProblem(invitation);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [dress, setDress] = useState(Boolean(invitation.dressCode));

  const setEvents = (events: InvitationEventDraft[]) => update({ events });
  const addEvent = (title = '') => setEvents([...invitation.events, { title, date: '', time: '', venue: '' }]);
  const changeEvent = (index: number, patch: Partial<InvitationEventDraft>) =>
    setEvents(invitation.events.map((event, i) => (i === index ? { ...event, ...patch } : event)));
  const removeEvent = (index: number) => setEvents(invitation.events.filter((_, i) => i !== index));

  const used = new Set(invitation.events.map((event) => event.title.trim().toLowerCase()));
  const suggestions = info.eventSuggestions.filter((name) => !used.has(name.toLowerCase()));
  const canAdd = invitation.events.length < MAX_INVITATION_EVENTS;
  const count = invitation.events.length;

  return (
    <Screen
      title="The plan"
      subtitle="Tap each part of the day to add it. Skip this if it is one gathering."
      progress={<CreateProgress stage="details" ready={invitationProblem(invitation) === null} />}
      onBack={onBack}
      keyboardAware
      footer={
        <ScreenFooterCta
          label="Done"
          disabled={problem !== null}
          hint={problem}
          onPress={onNext}
        />
      }
    >
      <InviteLiveCard invitation={invitation} note={note} />

      <View style={styles.sections}>
        <InviteQuestion
          number={1}
          question="What is happening on the day?"
          hint={canAdd ? 'Tap to add. You can set the time and place next.' : `That is the most an invitation can hold: ${MAX_INVITATION_EVENTS} events.`}
          answered={count > 0}
          asking={count === 0}
        >
          {canAdd ? (
            <View style={styles.tiles}>
              {suggestions.map((name) => (
                <Animated.View key={name} entering={ZoomIn.springify()} style={styles.tileSlot}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Add ${name}`}
                    onPress={() => addEvent(name)}
                    style={({ pressed }) => [styles.tile, { backgroundColor: art.paper, borderColor: art.soft }, pressed && styles.tilePressed]}
                  >
                    <InviteEventIcon title={name} occasion={invitation.occasion} size={56} tint={art.ink} wash={art.soft} />
                    <Text style={[styles.tileText, { color: art.ink }]} numberOfLines={1}>
                      {name}
                    </Text>
                  </Pressable>
                </Animated.View>
              ))}
              <View style={styles.tileSlot}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={count === 0 ? 'Add the first event' : 'Add another event'}
                  onPress={() => addEvent()}
                  style={({ pressed }) => [styles.tile, styles.tileOther, pressed && styles.tilePressed]}
                >
                  <View style={styles.otherIcon}>
                    <Plus size={24} color={colors.accentHover} strokeWidth={2.2} absoluteStrokeWidth />
                  </View>
                  <Text style={styles.otherText} numberOfLines={1}>
                    Something else
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : null}
        </InviteQuestion>

        {count > 0 ? (
          <View style={styles.timeline}>
            <Text style={styles.timelineTitle}>{count === 1 ? 'Your day: 1 event' : `Your day: ${count} events`}</Text>
            {invitation.events.map((event, index) => (
              <Animated.View key={index} entering={FadeInDown.duration(360)} style={styles.stop}>
                <View style={styles.rail}>
                  <InviteEventIcon title={event.title || 'other'} occasion={invitation.occasion} size={36} tint={art.ink} wash={art.soft} />
                  {index < count - 1 ? <View style={[styles.railLine, { backgroundColor: art.soft }]} /> : null}
                </View>
                <View style={styles.stopBody}>
                  <InviteEventRow
                    index={index}
                    event={event}
                    mainDay={invitation.date}
                    minimumDate={today}
                    onChange={(patch) => changeEvent(index, patch)}
                    onRemove={() => removeEvent(index)}
                  />
                </View>
              </Animated.View>
            ))}
          </View>
        ) : null}
        {problem ? <Text style={styles.note}>{problem}</Text> : null}

        <InviteTouches>
          {dress ? (
            <Animated.View entering={FadeIn.duration(300)}>
              <Field label="Dress code">
                <InviteInput
                  value={invitation.dressCode}
                  onChangeText={(dressCode) => update({ dressCode })}
                  placeholder="Festive Indian"
                  accessibilityLabel="Dress code"
                  maxLength={INVITATION_LIMITS.dressCode}
                />
              </Field>
            </Animated.View>
          ) : (
            <InviteTouchRow>
              <InviteTouchChip label="Dress code" onPress={() => setDress(true)} />
            </InviteTouchRow>
          )}
        </InviteTouches>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sections: {
    marginTop: spacing.md,
    gap: spacing.lg,
  },
  tiles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -spacing.xs,
  },
  tileSlot: {
    width: '33.33%',
    padding: spacing.xs,
  },
  tile: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  tilePressed: {
    opacity: 0.8,
    transform: [{ scale: 0.96 }],
  },
  tileText: {
    fontSize: typography.sizeSm,
    fontWeight: typography.weightMedium,
  },
  tileOther: {
    borderStyle: 'dashed',
    borderColor: colors.accent,
    backgroundColor: colors.surface,
  },
  otherIcon: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otherText: {
    fontSize: typography.sizeSm,
    fontWeight: typography.weightMedium,
    color: colors.accentHover,
  },
  timeline: {
    gap: spacing.sm,
  },
  timelineTitle: {
    fontSize: typography.sizeMd,
    fontWeight: typography.weightSemibold,
    color: colors.ink,
  },
  stop: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  rail: {
    alignItems: 'center',
    width: 36,
  },
  railLine: {
    flex: 1,
    width: 2,
    marginTop: spacing.xs,
    marginBottom: -spacing.sm,
  },
  stopBody: {
    flex: 1,
  },
  note: {
    fontSize: typography.sizeSm,
    color: colors.muted,
  },
  empty: {
    marginTop: spacing.lg,
    fontSize: typography.sizeSm,
    color: colors.muted,
  },
});
