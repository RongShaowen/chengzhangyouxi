import { get as idbGet, set as idbSet, del as idbDel } from "idb-keyval";
import type { ProgressState } from "../types";
import { defaultProgress } from "../types";
import content from "../content/slice.json";
import { migrateStage1Progress, needsStage2Unit1Migration } from "./migration";
export { exportProgress, importProgress, downloadText } from "./progressIO";

export const PROGRESS_KEY = "qinglan-pm-stage1-progress";

export type ProgressBackend = {
  get: (key: string) => Promise<ProgressState | undefined>;
  set: (key: string, value: ProgressState) => Promise<void>;
  del: (key: string) => Promise<void>;
};

const idbBackend: ProgressBackend = {
  get: (key) => idbGet<ProgressState>(key),
  set: (key, value) => idbSet(key, value),
  del: (key) => idbDel(key),
};

export function createMemoryBackend(seed?: Map<string, ProgressState>): ProgressBackend {
  const map = seed ?? new Map<string, ProgressState>();
  return {
    async get(key) {
      return map.get(key);
    },
    async set(key, value) {
      map.set(key, value);
    },
    async del(key) {
      map.delete(key);
    },
  };
}

let backend: ProgressBackend = idbBackend;

export function setProgressBackend(next: ProgressBackend) {
  backend = next;
}

export function resetProgressBackend() {
  backend = idbBackend;
}

export async function loadProgress(nowIso?: string): Promise<ProgressState> {
  try {
    const saved = await backend.get(PROGRESS_KEY);
    if (saved && saved.version === 1) {
      if (!saved.skipTests) saved.skipTests = {};
      if (needsStage2Unit1Migration(saved)) {
        const { state: migrated } = migrateStage1Progress(saved, nowIso);
        await backend.set(PROGRESS_KEY, migrated);
        return migrated;
      }
      return saved;
    }
  } catch {
    /* fall through */
  }
  return defaultProgress(content.metrics as ProgressState["metrics"]);
}

export async function saveProgress(state: ProgressState): Promise<void> {
  const next = { ...state, updatedAt: new Date().toISOString() };
  await backend.set(PROGRESS_KEY, next);
}

export async function clearProgress(): Promise<void> {
  await backend.del(PROGRESS_KEY);
}
