import { INVITATION_OCCASIONS } from '../../src/features/create/domain/invitation';
import { INVITE_ART } from '../../src/features/create/ui/components/inviteArt';

describe('INVITE_ART', () => {
  it('gives every kind of invitation a picture of its own', () => {
    const pictures = INVITATION_OCCASIONS.map((occasion) => JSON.stringify(INVITE_ART[occasion].source));

    expect(new Set(pictures).size).toBe(INVITATION_OCCASIONS.length);
  });
});
