import type { ProgressState } from "../types";

export function exportProgress(state: ProgressState): string {
  return JSON.stringify(state, null, 2);
}

export function importProgress(raw: string): ProgressState {
  const data = JSON.parse(raw) as ProgressState;
  if (!data || data.version !== 1) throw new Error("进度文件版本不匹配");
  if (data.company && data.company !== "清澜科技") {
    throw new Error("进度文件公司名不是清澜科技");
  }
  return data;
}

export function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
