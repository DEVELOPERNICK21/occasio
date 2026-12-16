import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { AnalyticsEvents, trackEvent } from '../../../../shared/analytics/events';
import { env } from '../../../../shared/config/env';
import { MAX_PHOTOS_BASE64, MAX_PHOTOS_STORAGE } from '../../../../shared/config/media';
import type { CreateStackParamList } from '../../../../shared/navigation/types';
import { triggerTabHaptic } from '../../../../shared/platform/haptics';
import { colors, radius, spacing, typography } from '../../../../shared/theme/tokens';
import { audienceArt } from '../../../../shared/ui/art/audienceArt';
import { Screen } from '../../../../shared/ui/Screen';
import { Text } from '../../../../shared/ui/Text';
import { useCreateDraftContext } from '../../application/CreateDraftContext';
import { useTemplateCatalog } from '../../application/useTemplateCatalog';
import { OCCASION_OPTIONS, audienceLabel, momentHeadline } from '../../domain/audienceOccasion';
import { comingUpHolidays, holidayById, type Holiday } from '../../domain/holidays';
import { recommendTemplates } from '../../domain/recommendTemplates';
import type { Occasion } from '../../domain/templateSchema';
import { CreateProgress } from '../components/CreateProgress';
import { DesignFrameCard } from '../components/DesignFrameCard';
import { frameTone } from '../components/frameTone';

type Props = NativeStackScreenProps<CreateStackParamList, 'TemplateRecommend'>;

const environmentMaxPhotos = env.useBase64Media ? MAX_PHOTOS_BASE64 : MAX_PHOTOS_STORAGE;

/** Festivals offered beside the everyday moments; the rest are one tap away in the full list. */
const FESTIVAL_CHIPS = 3;

/** Other people's pictures fill the second and third spots of a sample card. */
const SAMPLE_OTHERS = ['friend', 'family', 'partner', 'mom'] as const;

/** What the frame does, not what the card says — the words come from you. */
const TEMPLATE_CUES: Record<string, string> = {
  B01: 'Classic and calm',
  B04: 'Two photos, side by side',
  B10: 'Their photo, nothing else',
  L06: 'Warm and personal',
  T01: 'Simple and sincere',
  G01: 'Three photos in a strip',
  G02: 'Tall photo with side stories',
  G03: 'Banner plus a photo grid',
  G04: 'Full photo with a snapshot inset',
  G05: 'Three taped prints on paper',
  G06: 'Bold words around one photo',
  G07: 'Four photos, huge headline',
  G08: 'One photo in a soft blur',
  F01: 'A title card for their story',
  F02: 'Your words, as if by hand',
  F03: 'A stamp, a photo, a few lines',
  F04: 'Three shots and a name',
  F05: 'Five frames, one circled',
};

/** Step one: the moment, as chips, and the design. Photos and words follow. */
export function TemplateRecommendScreen({ navigation, route }: Props) {
  const { width } = useWindowDimensions();
  const { draft, isEditing, setOccasion, setFestival, setTemplateId } = useCreateDraftContext();
  const { templates } = useTemplateCatalog();
  // Set when they came back from a later step to change the design: choosing one returns there.
  const changing = route.params?.change === true;
  const audience = draft.audience ?? 'someone_special';

  const frames = useMemo(
    () =>
      draft.occasion
        ? recommendTemplates({
            audience,
            occasion: draft.occasion,
            catalog: templates,
            maxPhotosAllowed: environmentMaxPhotos,
          })
        : [],
    [audience, draft.occasion, templates],
  );

  const chosenFestival = holidayById(draft.templateType);
  const festivals = useMemo(() => {
    const coming = comingUpHolidays(new Date(), FESTIVAL_CHIPS).map((item) => item.holiday);
    return chosenFestival && !coming.some((holiday) => holiday.id === chosenFestival.id)
      ? [chosenFestival, ...coming]
      : coming;
  }, [chosenFestival]);

  const samples = useMemo(
    () => [audience, ...SAMPLE_OTHERS.filter((other) => other !== audience)].map((who) => audienceArt(who).source),
    [audience],
  );

  useEffect(() => {
    if (!draft.occasion) {
      navigation.replace('CreateHome');
    }
  }, [draft.occasion, navigation]);

  const pickMoment = (occasion: Occasion) => {
    triggerTabHaptic();
    setOccasion(occasion);
    trackEvent(AnalyticsEvents.occasionSelected, { occasion });
  };

  const pickFestival = (holiday: Holiday) => {
    triggerTabHaptic();
    setFestival(holiday.id);
    trackEvent(AnalyticsEvents.holidaySelected, { holiday: holiday.id, group: holiday.group, source: 'occasion' });
  };

  const selectTemplate = (templateId: string) => {
    setTemplateId(templateId);
    trackEvent(AnalyticsEvents.templateSelected, { templateId });
    if (changing) {
      navigation.goBack();
      return;
    }
    navigation.navigate('AddPhotos');
  };

  const headline = momentHeadline(draft.templateType, draft.occasion) ?? 'Your words';
  const tone = frameTone(draft.occasion, draft.templateType);
  const cardWidth = (width - spacing.lg * 2 - spacing.sm) / 2;
  const who = audienceLabel(draft.audience);

  return (
    <Screen
      title="Pick a design"
      subtitle={who ? `For ${who}. Tap one to add your photos.` : 'Tap one to add your photos.'}
      progress={<CreateProgress stage="design" />}
      onBack={() => navigation.goBack()}
    >
      {/* A card being edited keeps its moment; only the design can change. */}
      {isEditing ? null : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.moments}
          contentContainerStyle={styles.momentRow}
          accessibilityLabel="Choose the moment"
        >
          {OCCASION_OPTIONS.map((option) => (
            <Chip
              key={option.id}
              label={option.label}
              selected={!chosenFestival && draft.occasion === option.id}
              onPress={() => pickMoment(option.id)}
            />
          ))}
          {festivals.map((holiday) => (
            <Chip
              key={holiday.id}
              label={holiday.label}
              selected={chosenFestival?.id === holiday.id}
              onPress={() => pickFestival(holiday)}
            />
          ))}
          {changing ? null : (
            <Chip
              label="All festivals"
              selected={false}
              onPress={() => navigation.navigate('Holidays', { fromOccasion: true })}
            />
          )}
        </ScrollView>
      )}
      <View style={styles.grid}>
        {frames.map((template, index) => (
          <DesignFrameCard
            key={template.id}
            template={template}
            cue={TEMPLATE_CUES[template.id] ?? ''}
            headline={headline}
            photoUris={draft.photoUris}
            samples={samples}
            tone={tone}
            width={cardWidth}
            recommended={index === 0 && frames.length > 1}
            onPress={() => selectTemplate(template.id)}
          />
        ))}
      </View>
    </Screen>
  );
}

function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, selected && styles.chipSelected, pressed && styles.pressed]}
    >
      <Text style={[styles.chipLabel, selected && styles.chipLabelSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  /** Runs to both edges of the screen, so a cut-off chip says there are more. */
  moments: {
    marginHorizontal: -spacing.lg,
    marginTop: spacing.sm,
  },
  momentRow: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  chip: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  chipLabel: {
    fontSize: typography.sizeSm,
    color: colors.inkSoft,
  },
  chipLabelSelected: {
    fontWeight: typography.weightSemibold,
    color: colors.ink,
  },
  pressed: {
    opacity: 0.8,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
});
