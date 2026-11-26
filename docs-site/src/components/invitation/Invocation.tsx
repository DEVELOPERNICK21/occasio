import { invocationOf, type Blessing, type Invitation } from '@/lib/invitation';
import styles from './invitation.module.css';

/**
 * The invocation an invitation opens with: a small Ganesha (a copper figure, 12th–13th century,
 * Metropolitan Museum, CC0; see docs/recipient-experience.md) over the host's chosen line. Families
 * put it at the head of every page of a printed card, so a scene repeats it at the head of each part.
 * Nothing at all when the host chose no blessing.
 *
 * `tone` is the ground it sits on: `light` lettering for a dark picture, `dark` for paper.
 */
export function Invocation({
  blessing,
  tone = 'dark',
  size = 'small',
  className,
}: {
  blessing: Blessing;
  tone?: 'light' | 'dark';
  size?: 'small' | 'large';
  className?: string;
}) {
  const line = invocationOf(blessing);
  if (!line) return null;
  return (
    <div className={`${styles.invocation} ${className ?? ''}`} data-tone={tone} data-size={size}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={styles.invocationGanesh} src="/invitation/ganesh.webp" alt="" aria-hidden draggable={false} />
      <p className={styles.invocationLine} lang="sa">
        {line}
      </p>
    </div>
  );
}

/**
 * Who each of the couple is, as the family writes it under the name ("Son of Mr. and Mrs. Sharma"),
 * for a scene that shows the names together rather than one under the other. Nothing when neither
 * line was written.
 */
export function CoupleParents({
  invitation,
  className,
}: {
  invitation: Pick<Invitation, 'nameOne' | 'nameTwo' | 'parentsOne' | 'parentsTwo'>;
  className?: string;
}) {
  const rows = [
    [invitation.nameOne, invitation.parentsOne],
    [invitation.nameTwo, invitation.parentsTwo],
  ].filter(([, parents]) => parents);
  if (rows.length === 0) return null;
  return (
    <div className={`${styles.parents} ${className ?? ''}`}>
      {rows.map(([name, parents]) => (
        <p key={name} className={styles.parentsRow}>
          <span className={styles.parentsName}>{name}</span> {parents}
        </p>
      ))}
    </div>
  );
}
