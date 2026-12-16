import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { PenLine, Trash2 } from '../../../../shared/ui/icons/lucide';
import { Text } from '../../../../shared/ui/Text';
import { colors, radius, spacing, typography } from '../../../../shared/theme/tokens';
import { useContinueDraft } from '../../application/useContinueDraft';
import { useCreateDraftContext } from '../../application/CreateDraftContext';
import { draftAge, draftTitle, resumeLine, type SavedDraft } from '../../domain/drafts';
import { FramedPhoto } from './FramedPhoto';

/** Saved drafts: tap one to carry on, or remove it. */
export function DraftList({ drafts }: { drafts: readonly SavedDraft[] }) {
  const { deleteDraft } = useCreateDraftContext();
  const { stepFor, open } = useContinueDraft();
  const now = Date.now();

  const confirmRemove = (id: string) => {
    Alert.alert('Remove this draft?', 'Its photos and words will be gone.', [
      { text: 'Keep', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => deleteDraft(id) },
    ]);
  };

  return (
    <View style={styles.list}>
      {drafts.map(({ id, updatedAt, draft }) => {
        const title = draftTitle(draft);
        const photo = draft.photoUris[0];
        return (
          <View key={id} style={styles.row}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Continue ${title}`}
              onPress={() => open(id)}
              style={({ pressed }) => [styles.main, pressed && styles.pressed]}
            >
              <View style={styles.thumb}>
                {photo ? (
                  <FramedPhoto uri={photo} frame={draft.photoFrames?.[0] ?? undefined} style={styles.photo} />
                ) : (
                  <PenLine size={20} color={colors.accent} strokeWidth={2} absoluteStrokeWidth />
                )}
              </View>
              <View style={styles.copy}>
                <Text style={styles.title} numberOfLines={2}>
                  {title}
                </Text>
                <Text style={styles.line}>{`${resumeLine(draft, stepFor(draft))} · ${draftAge(updatedAt, now)}`}</Text>
                <Text style={styles.action}>Continue</Text>
              </View>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Remove draft: ${title}`}
              onPress={() => confirmRemove(id)}
              hitSlop={8}
              style={({ pressed }) => [styles.remove, pressed && styles.pressed]}
            >
              <Trash2 size={18} color={colors.muted} strokeWidth={2} absoluteStrokeWidth />
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

const THUMB = 64;

const styles = StyleSheet.create({
  list: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  main: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
  },
  pressed: {
    opacity: 0.7,
  },
  thumb: {
    width: THUMB,
    height: THUMB,
    borderRadius: radius.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.sidebar,
  },
  photo: {
    width: THUMB,
    height: THUMB,
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: typography.sizeSm,
    fontWeight: typography.weightSemibold,
    color: colors.ink,
  },
  line: {
    fontSize: typography.sizeXs,
    color: colors.muted,
  },
  action: {
    fontSize: typography.sizeSm,
    fontWeight: typography.weightSemibold,
    color: colors.accent,
    marginTop: spacing.xs,
  },
  remove: {
    padding: spacing.md,
  },
});
