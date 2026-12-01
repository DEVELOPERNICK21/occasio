import { reportCardMailto } from '@/lib/contact';

/**
 * A card is user-made content shown to someone else, so the person who receives
 * it must have a visible way to flag it (App Store guideline 1.2). Reports go to
 * the published support address and abusive cards are removed on request.
 * Copyright complaints go to the DMCA page, which has the notice procedure.
 *
 * `end`: a small line at the end of the page, for an invitation that is read by scrolling, where a
 * chip floating over every screen got in the way. `corner`: a small chip in the corner, for a card
 * that plays on one screen and has no end to scroll to.
 */
export function ReportCardLink({ slug, placement = 'corner' }: { slug: string; placement?: 'corner' | 'end' }) {
  return (
    <div className={`report-card-links report-card-links--${placement}`}>
      <a className="report-card-link" href={reportCardMailto(slug)}>
        Report this card
      </a>
      <a
        className="report-card-link"
        href={`/dmca?card=${encodeURIComponent(slug)}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        Copyright
      </a>
    </div>
  );
}
