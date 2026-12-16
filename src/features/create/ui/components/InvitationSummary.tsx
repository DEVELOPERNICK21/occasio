import { Image, StyleSheet, View } from 'react-native';
import { env } from '../../../../shared/config/env';
import { colors, radius, spacing, typography } from '../../../../shared/theme/tokens';
import { Text } from '../../../../shared/ui/Text';
import { FramedPhoto } from './FramedPhoto';
import {
  DEFAULT_COUPLE_ART,
  DESIGN_INFO,
  INVOCATION_LINES,
  OCCASION_INFO,
  clockLabel,
  invitationArtUrl,
  invitationTitle,
  isSaveTheDate,
  shortDay,
  toInvitationPayload,
  type InvitationDraft,
} from '../../domain/invitation';

type Props = {
  invitation: InvitationDraft;
  /** The first photo is the portrait guests see on the page. */
  photoUri: string | null;
  note: string;
};

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

/**
 * What the invitation says, in the order guests read it. The page itself opens on the web, so this
 * is a faithful list of its contents, not a picture of it.
 */
export function InvitationSummary({ invitation, photoUri, note }: Props) {
  const info = OCCASION_INFO[invitation.occasion];
  const payload = toInvitationPayload(invitation);
  if (isSaveTheDate(invitation)) return <SaveTheDateSummary invitation={invitation} />;
  const replies = payload.rsvpWhatsapp
    ? `Guests reply to +${invitation.rsvpCountry} ${invitation.rsvpPhone.trim()} on WhatsApp`
    : 'No reply button: guests will not be able to answer on the page';

  return (
    <View style={styles.card}>
      {photoUri ? (
        <FramedPhoto uri={photoUri} style={styles.photo} />
      ) : info.couple ? (
        // No photo: the page shows our picture of the bride and groom, so the review does too.
        <Image source={{ uri: invitationArtUrl(env.shareBaseUrl, DEFAULT_COUPLE_ART) }} style={styles.ours} resizeMode="contain" />
      ) : null}
      <View style={styles.body}>
        <Text style={styles.kicker}>{`${info.label} invitation`}</Text>
        {payload.blessing !== 'none' ? <Text style={styles.invocation}>{INVOCATION_LINES[payload.blessing]}</Text> : null}
        <Text style={styles.title}>{invitationTitle(invitation)}</Text>
        {[payload.parentsOne && `${payload.nameOne}: ${payload.parentsOne}`, payload.parentsTwo && `${payload.nameTwo}: ${payload.parentsTwo}`]
          .filter(Boolean)
          .map((line) => (
            <Text key={line as string} style={styles.parents}>
              {line}
            </Text>
          ))}
        {payload.tagline ? <Text style={styles.tagline}>{payload.tagline}</Text> : null}

        <View style={styles.rows}>
          <Row label="Day" value={shortDay(payload.date)} />
          <Row label="Venue" value={[payload.venueName, payload.venueAddress].filter(Boolean).join(', ')} />
          {payload.dressCode ? <Row label="Dress code" value={payload.dressCode} /> : null}
          {payload.rsvpBy ? <Row label="Reply by" value={shortDay(payload.rsvpBy)} /> : null}
        </View>

        {payload.events.length > 0 ? (
          <View style={styles.events}>
            <Text style={styles.eventsLabel}>The plan</Text>
            {payload.events.map((event) => (
              <Text key={`${event.title}-${event.date}-${event.time}`} style={styles.event}>
                {[event.title, shortDay(event.date), clockLabel(event.time)].filter(Boolean).join(' · ')}
              </Text>
            ))}
          </View>
        ) : null}

        {note.trim() ? <Text style={styles.note}>{`“${note.trim()}”`}</Text> : null}
        <Text style={styles.replies}>{replies}</Text>
      </View>
    </View>
  );
}

/** Save the date carries only the names, the day and the town: no photo, plan, note or replies. */
function SaveTheDateSummary({ invitation }: { invitation: InvitationDraft }) {
  const payload = toInvitationPayload(invitation);
  return (
    <View style={styles.card}>
      <View style={styles.body}>
        <Text style={styles.kicker}>{`${OCCASION_INFO[invitation.occasion].label} · ${DESIGN_INFO.calendar.label}`}</Text>
        <Text style={styles.title}>{invitationTitle(invitation)}</Text>
        <View style={styles.rows}>
          <Row label="Day" value={shortDay(payload.date)} />
          <Row label="Town" value={payload.venueName} />
        </View>
        <Text style={styles.replies}>
          One card with your month and the day circled. No plan or replies on it; send the full invitation nearer the time.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: spacing.md,
    overflow: 'hidden',
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  photo: {
    width: '100%',
    aspectRatio: 5 / 4,
  },
  ours: {
    width: '100%',
    height: 180,
    marginTop: spacing.md,
  },
  body: {
    padding: spacing.lg,
    gap: spacing.xs,
  },
  kicker: {
    fontSize: typography.sizeXs,
    color: colors.muted,
  },
  invocation: {
    marginTop: spacing.xs,
    fontSize: typography.sizeSm,
    color: colors.inkSoft,
  },
  parents: {
    marginTop: 2,
    fontSize: typography.sizeSm,
    color: colors.muted,
  },
  title: {
    fontSize: typography.sizeXl,
    lineHeight: typography.sizeXl * 1.15,
    fontWeight: typography.weightSemibold,
    color: colors.ink,
  },
  tagline: {
    fontSize: typography.sizeMd,
    color: colors.inkSoft,
  },
  rows: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  rowLabel: {
    width: 84,
    fontSize: typography.sizeSm,
    color: colors.muted,
  },
  rowValue: {
    flex: 1,
    fontSize: typography.sizeSm,
    color: colors.ink,
  },
  events: {
    marginTop: spacing.md,
    gap: spacing.xs,
  },
  eventsLabel: {
    fontSize: typography.sizeSm,
    fontWeight: typography.weightSemibold,
    color: colors.inkSoft,
  },
  event: {
    fontSize: typography.sizeSm,
    color: colors.ink,
  },
  note: {
    marginTop: spacing.md,
    fontSize: typography.sizeSm,
    lineHeight: typography.sizeSm * 1.45,
    fontStyle: 'italic',
    color: colors.inkSoft,
  },
  replies: {
    marginTop: spacing.md,
    fontSize: typography.sizeSm,
    color: colors.muted,
  },
});
