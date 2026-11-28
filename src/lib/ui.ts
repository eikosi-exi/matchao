import type { Track } from '../api/audius';
import { createStore } from './store';

export interface Toast {
  id: number;
  message: string;
}

interface UiState {
  toasts: Toast[];
  addingTrack: Track | null;
  nowPlayingOpen: boolean;
}

export const ui = createStore<UiState>({ toasts: [], addingTrack: null, nowPlayingOpen: false });

let nextToastId = 1;

export function toast(message: string) {
  const id = nextToastId++;
  ui.set((s) => ({ ...s, toasts: [...s.toasts.slice(-2), { id, message }] }));
  setTimeout(() => ui.set((s) => ({ ...s, toasts: s.toasts.filter((t) => t.id !== id) })), 2800);
}

export const openAddToPlaylist = (track: Track) => ui.set((s) => ({ ...s, addingTrack: track }));
export const closeAddToPlaylist = () => ui.set((s) => ({ ...s, addingTrack: null }));
export const setNowPlayingOpen = (open: boolean) => ui.set((s) => ({ ...s, nowPlayingOpen: open }));
