import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { invitationSongType, songFor } from './occasionSongs';

const MOMENTS = ['birthday', 'anniversary', 'thank_you', 'congratulations', 'just_because'];

describe('songFor', () => {
  it('gives every story moment a real, looping song, not a one-second chime', () => {
    for (const moment of MOMENTS) {
      const song = songFor(moment);
      expect(song.file).toMatch(/\.mp3$/);
      expect(song.loop).toBe(true);
    }
  });

  it('only points at files that exist in public/sounds', () => {
    const files = new Set(readdirSync(join(__dirname, '../../../public/sounds')));
    for (const moment of [...MOMENTS, 'unknown']) {
      expect(files.has(songFor(moment).file.replace('/sounds/', ''))).toBe(true);
    }
  });

  it('keeps each moment on its own song where it has one', () => {
    expect(songFor('birthday').file).toBe('/sounds/balloons.mp3');
    expect(songFor('anniversary').file).toBe('/sounds/hearts.mp3');
    expect(songFor('thank_you').file).toBe('/sounds/sparkles.mp3');
  });
});

describe('invitationSongType', () => {
  it('plays the birthday song on a birthday invitation', () => {
    expect(songFor(invitationSongType('birthday')!).file).toBe('/sounds/balloons.mp3');
  });

  it('plays the wedding instrumental on a wedding and the days around it', () => {
    for (const occasion of ['wedding', 'mehendi', 'sangeet', 'engagement', 'anniversary']) {
      expect(songFor(invitationSongType(occasion)!).file).toBe('/sounds/wedding.mp3');
    }
  });

  it('only points an invitation at a file that exists', () => {
    const files = new Set(readdirSync(join(__dirname, '../../../public/sounds')));
    expect(files.has(songFor('wedding').file.replace('/sounds/', ''))).toBe(true);
  });

  it('keeps the other invitations quiet', () => {
    for (const occasion of ['baby_shower', 'housewarming', 'graduation', 'party']) {
      expect(invitationSongType(occasion)).toBeNull();
    }
  });
});
