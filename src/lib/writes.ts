// Live-mode writes (notes, stage moves). The server decides if a company may write; the app only shows the controls when the detail says canWrite.
export const NOTE_MAX = 2000;
export type StageOption = { id: string; name: string };

export const cleanNote = (s: string): string | null => {
  const t = s.trim();
  return t && t.length <= NOTE_MAX ? t : null;
};

export const noteRequest = (id: string, text: string) => {
  const t = cleanNote(text);
  return t ? { path: '/api/note', body: { id, text: t } } : null;
};

export const stageRequest = (id: string, stageId: string, options: StageOption[]) =>
  options.some((o) => o.id === stageId) ? { path: '/api/stage', body: { id, stageId } } : null;

export const WRITE_ERRORS: Record<number, string> = {
  400: 'That could not be saved. Check it and try again.',
  401: 'You were signed out. Sign in again.',
  403: 'Saving is not turned on for your account yet.',
  404: 'That prospect is no longer open.',
  502: 'Could not reach the CRM. Nothing was saved, try again.',
};
export const writeError = (status: number) => WRITE_ERRORS[status] ?? 'Could not save. Nothing was changed, try again.';
