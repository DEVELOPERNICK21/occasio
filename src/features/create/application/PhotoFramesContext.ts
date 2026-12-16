import { createContext } from 'react';
import type { PhotoFrame } from '../domain/photoFrame';

/** The frame the sender gave each photo, looked up by the photo's address. */
export const PhotoFramesContext = createContext<ReadonlyMap<string, PhotoFrame>>(new Map());
