import { colors } from '../../../../shared/theme/tokens';
import { holidayById } from '../../domain/holidays';
import { getTemplateTheme } from '../../domain/templateTheme';
import type { Occasion } from '../../domain/templateSchema';
import type { TemplateType } from '../../domain/types';
import type { FrameTone } from './DesignFramePreview';

/**
 * The colours of a design preview, so a card looks like the moment it is for.
 * A festival colours its own card; an everyday moment uses its occasion's theme.
 */
export function frameTone(occasion: Occasion | null, templateType: TemplateType | null): FrameTone {
  const theme =
    templateType && holidayById(templateType)
      ? getTemplateTheme(templateType)
      : getTemplateTheme((occasion ?? 'birthday') as TemplateType);
  return {
    ink: colors.ink,
    accent: theme.accent,
    wash: theme.softBackground,
    photo: theme.orbPrimary,
    photoAlt: theme.orbSecondary,
  };
}
