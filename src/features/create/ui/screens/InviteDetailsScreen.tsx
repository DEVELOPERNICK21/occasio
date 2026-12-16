import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { DateField } from '../../../../shared/ui/DateField';
import { Field } from '../../../../shared/ui/Field';
import { Screen } from '../../../../shared/ui/Screen';
import { ScreenFooterCta } from '../../../../shared/ui/ScreenFooterCta';
import { Text } from '../../../../shared/ui/Text';
import type { TextInputHandle } from '../../../../shared/ui/TextInput';
import { colors, radius, spacing, typography } from '../../../../shared/theme/tokens';
import type { InviteStackParamList } from '../../../../shared/navigation/types';
import { useCreateDraftContext } from '../../application/CreateDraftContext';
import { nameHint } from '../../domain/creationRules';
import {
  DESIGN_INFO,
  INVITATION_LIMITS,
  OCCASION_INFO,
  detailsProblem,
  fieldDateToIso,
  invitationProblem,
  isSaveTheDate,
  isoToFieldDate,
  offersDesigns,
  shortDay,
  type InvitationDraft,
} from '../../domain/invitation';
import { isAnswered, openQuestions, placeQuestion, whoQuestion } from '../../domain/inviteJourney';
import { InviteDayTile } from '../components/InviteDayTile';
import { InviteExampleLink } from '../components/InviteExampleLink';
import { InviteInput } from '../components/InviteInput';
import { InviteLiveCard } from '../components/InviteLiveCard';
import { CreateProgress } from '../components/CreateProgress';
import { InviteExtraRow } from '../components/InviteExtraRow';
import { InviteQuestion } from '../components/InviteQuestion';
import { InviteTouchChip, InviteTouchRow, InviteTouches } from '../components/InviteTouch';

type Props = NativeStackScreenProps<InviteStackParamList, 'InviteDetails'>;

/** Either way round: the page never assumes which of the couple is named first. */
const PARENTS_PLACEHOLDER = 'Son of / Daughter of …';

/**
 * The details step, as three questions that open one after another: who it is for, which day, and where.
 * The invitation at the top fills in as they are answered. The optional extras come after, one tap
 * each, the plan of the day and the replies among them. Save the date asks for the names, the day and
 * the town only.
 */
export function InviteDetailsScreen({ navigation }: Props) {
  const { draft, updateInvitation } = useCreateDraftContext();
  const invitation = draft.invitation;
  if (!invitation) {
    // Nothing started (for example the draft was cleared): back to the choice of occasion.
    return <MissingInvitation onBack={() => navigation.navigate('InviteHome')} />;
  }
  return (
    <DetailsQuestions
      invitation={invitation}
      note={draft.message}
      namesLocked={Boolean(draft.editingCreationId)}
      photoCount={draft.photoUris.filter(Boolean).length}
      update={updateInvitation}
      onBack={() => navigation.goBack()}
      onDesign={() => navigation.navigate('InviteDesign', { change: true })}
      onPhotos={() => navigation.navigate('AddPhotos', { change: true })}
      onPlan={() => navigation.navigate('InvitePlan')}
      onReply={() => navigation.navigate('InviteReply')}
      onNext={() => navigation.navigate('Preview')}
    />
  );
}

type QuestionsProps = {
  invitation: InvitationDraft;
  note: string;
  /** The link is already made, so the names on it stay. */
  namesLocked: boolean;
  photoCount: number;
  update: (patch: Partial<InvitationDraft>) => void;
  onBack: () => void;
  onDesign: () => void;
  onPhotos: () => void;
  onPlan: () => void;
  onReply: () => void;
  onNext: () => void;
};

function DetailsQuestions(props: QuestionsProps) {
  const { invitation, note, namesLocked, photoCount, update, onBack, onDesign, onPhotos, onPlan, onReply, onNext } =
    props;
  const info = OCCASION_INFO[invitation.occasion];
  const problem = detailsProblem(invitation);
  // A number half typed on the replies screen still has to be put right before the invitation is shown.
  const blocked = invitationProblem(invitation);
  const parts = invitation.events.filter((event) => event.title.trim()).length;
  // Save the date shows only the names, the day and the town, so it asks for nothing else.
  const brief = isSaveTheDate(invitation);
  const open = openQuestions(invitation);
  const asking = open.find((question) => !isAnswered(invitation, question)) ?? null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const secondName = useRef<TextInputHandle>(null);

  // The extras stay folded away until asked for, unless the host has already written one.
  const [parents, setParents] = useState(Boolean(invitation.parentsOne || invitation.parentsTwo));
  const [tagline, setTagline] = useState(Boolean(invitation.tagline));
  const offerParents = info.couple && !brief && !parents;
  const offerTagline = !brief && !tagline;

  return (
    <Screen
      title={brief ? `${info.label}: save the date` : `${info.label} invitation`}
      subtitle={
        brief
          ? 'Just the names, the day and the town. The full invitation can follow nearer the time.'
          : 'Three questions. Your invitation fills in as you answer.'
      }
      progress={<CreateProgress stage="details" ready={blocked === null} noPhotos={brief} />}
      onBack={onBack}
      keyboardAware
      footer={
        <ScreenFooterCta
          label="See my invitation"
          disabled={blocked !== null}
          hint={blocked}
          onPress={onNext}
        />
      }
    >
      {offersDesigns(invitation.occasion) ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Design: ${DESIGN_INFO[invitation.design].label}. Change`}
          onPress={onDesign}
          style={({ pressed }) => [styles.design, pressed && styles.pressed]}
        >
          <Text style={styles.designLabel}>Design</Text>
          <Text style={styles.designName}>{DESIGN_INFO[invitation.design].label}</Text>
          <Text style={styles.designChange}>Change</Text>
        </Pressable>
      ) : null}

      <InviteLiveCard invitation={invitation} note={note} />
      <InviteExampleLink occasion={invitation.occasion} design={invitation.design} />

      <View style={styles.questions}>
        <InviteQuestion
          number={1}
          question={whoQuestion(invitation.occasion)}
          hint={nameHint(namesLocked, info.couple)}
          answered={isAnswered(invitation, 'names')}
          asking={asking === 'names'}
        >
          <InviteInput
            value={invitation.nameOne}
            onChangeText={(nameOne) => update({ nameOne })}
            editable={!namesLocked}
            style={namesLocked && styles.locked}
            placeholder={info.namePlaceholder}
            accessibilityLabel={info.nameLabel}
            autoCapitalize="words"
            maxLength={INVITATION_LIMITS.name}
            returnKeyType={info.couple ? 'next' : 'done'}
            onSubmitEditing={() => secondName.current?.focus()}
            submitBehavior={info.couple ? 'submit' : 'blurAndSubmit'}
          />
          {info.couple ? (
            <>
              <Text style={styles.and}>&amp;</Text>
              <InviteInput
                ref={secondName}
                value={invitation.nameTwo}
                onChangeText={(nameTwo) => update({ nameTwo })}
                editable={!namesLocked}
                style={namesLocked && styles.locked}
                placeholder={info.nameTwoPlaceholder}
                accessibilityLabel={info.nameTwoLabel}
                autoCapitalize="words"
                maxLength={INVITATION_LIMITS.name}
                returnKeyType="done"
              />
            </>
          ) : null}
        </InviteQuestion>

        {open.includes('day') ? (
          <InviteQuestion number={2} question="Which day?" answered={isAnswered(invitation, 'day')} asking={asking === 'day'}>
            <DateField
              value={isoToFieldDate(invitation.date)}
              display={shortDay(invitation.date)}
              onChangeText={(text) => update({ date: fieldDateToIso(text) })}
              placeholder="Pick the day"
              accessibilityLabel="Pick the day"
              minimumDate={today}
              calendar
              trigger={<InviteDayTile iso={invitation.date} />}
            />
          </InviteQuestion>
        ) : null}

        {open.includes('place') ? (
          <InviteQuestion
            number={3}
            question={placeQuestion(invitation)}
            hint={brief ? 'Shown under the date.' : 'Guests get an Open in Maps button built from these.'}
            answered={isAnswered(invitation, 'place')}
            asking={asking === 'place'}
          >
            {brief ? (
              // The town is kept as the venue, which is what the calendar entry and the server read.
              <InviteInput
                value={invitation.venueName}
                onChangeText={(venueName) => update({ venueName })}
                placeholder="Jaipur"
                accessibilityLabel="Town or city"
                autoCapitalize="words"
                maxLength={INVITATION_LIMITS.venue}
              />
            ) : (
              <>
                <InviteInput
                  value={invitation.venueName}
                  onChangeText={(venueName) => update({ venueName })}
                  placeholder="The Grand Courtyard"
                  accessibilityLabel="Venue"
                  autoCapitalize="words"
                  maxLength={INVITATION_LIMITS.venue}
                />
                <InviteInput
                  value={invitation.venueAddress}
                  onChangeText={(venueAddress) => update({ venueAddress })}
                  placeholder="Address, for example Civil Lines, Jaipur"
                  accessibilityLabel="Address"
                  maxLength={INVITATION_LIMITS.address}
                />
              </>
            )}
          </InviteQuestion>
        ) : null}

        {problem === null && !brief ? (
          <InviteTouches>
            {parents ? (
              <Animated.View entering={FadeIn.duration(300)} style={styles.extra}>
                <Field label={`Line under ${invitation.nameOne.trim() || 'the first name'}`} hint="As the family writes it.">
                  <InviteInput
                    value={invitation.parentsOne}
                    onChangeText={(parentsOne) => update({ parentsOne })}
                    placeholder={PARENTS_PLACEHOLDER}
                    accessibilityLabel={`Line under ${invitation.nameOne.trim() || 'the first name'}`}
                    maxLength={INVITATION_LIMITS.parents}
                  />
                </Field>
                <Field label={`Line under ${invitation.nameTwo.trim() || 'the second name'}`}>
                  <InviteInput
                    value={invitation.parentsTwo}
                    onChangeText={(parentsTwo) => update({ parentsTwo })}
                    placeholder={PARENTS_PLACEHOLDER}
                    accessibilityLabel={`Line under ${invitation.nameTwo.trim() || 'the second name'}`}
                    maxLength={INVITATION_LIMITS.parents}
                  />
                </Field>
              </Animated.View>
            ) : null}
            {tagline ? (
              <Animated.View entering={FadeIn.duration(300)} style={styles.extra}>
                <Field label="A line under the names" hint={info.taglineHint}>
                  <InviteInput
                    value={invitation.tagline}
                    onChangeText={(text) => update({ tagline: text })}
                    placeholder={info.taglinePlaceholder}
                    accessibilityLabel="A line under the names"
                    maxLength={INVITATION_LIMITS.tagline}
                  />
                </Field>
              </Animated.View>
            ) : null}
            {offerParents || offerTagline ? (
              <InviteTouchRow>
                {offerParents ? <InviteTouchChip label="Parents' names" onPress={() => setParents(true)} /> : null}
                {offerTagline ? <InviteTouchChip label="A line under the names" onPress={() => setTagline(true)} /> : null}
              </InviteTouchRow>
            ) : null}
          </InviteTouches>
        ) : null}
      </View>

      {problem ? (
        <Text style={styles.problem}>{problem}</Text>
      ) : (
        <Animated.Text entering={FadeIn.duration(400)} style={styles.ready}>
          {brief ? 'All in place.' : 'All in place. Add more below, or see your invitation.'}
        </Animated.Text>
      )}

      {problem === null && !brief ? (
        <View style={styles.more}>
          <InviteExtraRow
            title="Photos"
            status={photoCount === 0 ? 'Optional' : photoCount === 1 ? '1 added' : `${photoCount} added`}
            done={photoCount > 0}
            onPress={onPhotos}
          />
          <InviteExtraRow
            title="The plan of the day"
            status={parts === 0 ? 'Optional' : parts === 1 ? '1 part' : `${parts} parts`}
            done={parts > 0}
            onPress={onPlan}
          />
          <InviteExtraRow
            title="Replies on WhatsApp"
            status={invitation.rsvpPhone.trim() ? 'Number added' : 'Optional'}
            done={invitation.rsvpPhone.trim() !== ''}
            onPress={onReply}
          />
        </View>
      ) : null}
    </Screen>
  );
}

function MissingInvitation({ onBack }: { onBack: () => void }) {
  return (
    <Screen title="Invitations" subtitle="Choose what you are inviting people to." onBack={onBack}>
      <Text style={styles.problem}>This invitation was cleared. Go back and start again.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  design: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.sidebar,
  },
  pressed: {
    opacity: 0.85,
  },
  designLabel: {
    fontSize: typography.sizeXs,
    color: colors.muted,
  },
  designName: {
    flex: 1,
    fontSize: typography.sizeSm,
    fontWeight: typography.weightSemibold,
    color: colors.ink,
  },
  designChange: {
    fontSize: typography.sizeSm,
    fontWeight: typography.weightSemibold,
    color: colors.accentHover,
  },
  questions: {
    marginTop: spacing.md,
    gap: spacing.md,
  },
  more: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  locked: {
    backgroundColor: colors.sidebar,
    color: colors.muted,
  },
  and: {
    alignSelf: 'center',
    fontSize: typography.sizeLg,
    fontStyle: 'italic',
    color: colors.muted,
  },
  extra: {
    gap: spacing.md,
  },
  problem: {
    marginTop: spacing.lg,
    fontSize: typography.sizeSm,
    color: colors.muted,
  },
  ready: {
    marginTop: spacing.lg,
    fontSize: typography.sizeSm,
    fontWeight: typography.weightMedium,
    color: colors.success,
    textAlign: 'center',
  },
});
