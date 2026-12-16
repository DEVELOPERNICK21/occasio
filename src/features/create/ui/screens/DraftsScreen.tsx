import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet } from 'react-native';
import { Screen } from '../../../../shared/ui/Screen';
import { Text } from '../../../../shared/ui/Text';
import { colors, spacing, typography } from '../../../../shared/theme/tokens';
import type { CreateStackParamList } from '../../../../shared/navigation/types';
import { useCreateDraftContext } from '../../application/CreateDraftContext';
import { MAX_DRAFTS } from '../../domain/drafts';
import { DraftList } from '../components/DraftList';

type Props = NativeStackScreenProps<CreateStackParamList, 'Drafts'>;

/** Every card started and not sent. */
export function DraftsScreen({ navigation }: Props) {
  const { drafts } = useCreateDraftContext();

  return (
    <Screen
      title="Drafts"
      subtitle={`Started and not sent. The latest ${MAX_DRAFTS} are kept on this phone.`}
      onBack={() => navigation.goBack()}
    >
      {drafts.length > 0 ? (
        <DraftList drafts={drafts} />
      ) : (
        <Text style={styles.empty}>No drafts. A card you start is saved here until you send it.</Text>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: {
    marginTop: spacing.md,
    fontSize: typography.sizeSm,
    color: colors.muted,
  },
});
