import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useCreateDraft } from '../application/useCreateDraft';
import { frameLookup } from '../domain/photoFrame';
import { PhotoFramesContext } from './PhotoFramesContext';

type CreateDraftContextValue = ReturnType<typeof useCreateDraft>;

const CreateDraftContext = createContext<CreateDraftContextValue | null>(null);

export function CreateDraftProvider({ children }: { children: ReactNode }) {
  const value = useCreateDraft();
  const { photoUris, photoFrames } = value.draft;
  const frames = useMemo(() => frameLookup(photoUris, photoFrames), [photoUris, photoFrames]);
  return (
    <CreateDraftContext.Provider value={value}>
      <PhotoFramesContext.Provider value={frames}>{children}</PhotoFramesContext.Provider>
    </CreateDraftContext.Provider>
  );
}

export function useCreateDraftContext() {
  const ctx = useContext(CreateDraftContext);
  if (!ctx) {
    throw new Error('useCreateDraftContext must be used within CreateDraftProvider');
  }
  return ctx;
}
