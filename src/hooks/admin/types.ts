export interface AdminActions {
  token: string | null;
  notify: (type: 'ok' | 'err', text: string) => void;
  setBusy: (busy: boolean) => void;
}
