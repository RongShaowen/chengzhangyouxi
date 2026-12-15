/// <reference lib="webworker" />

export type WorkerRequest =
  | { id: string; type: "init"; indexURL: string }
  | { id: string; type: "run"; code: string; resultVar?: string };

export type WorkerResponse =
  | { id: string; ok: true; result?: unknown; stdout?: string }
  | { id: string; ok: false; error: string };

let pyodide: any = null;
let loading: Promise<void> | null = null;

async function ensureInit(indexURL: string) {
  if (pyodide) return;
  if (!loading) {
    loading = (async () => {
      importScripts(indexURL + "pyodide.js");
      // @ts-expect-error loadPyodide injected by importScripts
      pyodide = await loadPyodide({ indexURL });
    })();
  }
  await loading;
}

self.onmessage = async (ev: MessageEvent<WorkerRequest>) => {
  const msg = ev.data;
  const reply = (payload: WorkerResponse) =>
    (self as DedicatedWorkerGlobalScope).postMessage(payload);
  try {
    if (msg.type === "init") {
      await ensureInit(msg.indexURL);
      reply({ id: msg.id, ok: true });
      return;
    }
    if (msg.type === "run") {
      if (!pyodide) throw new Error("Pyodide 尚未准备好");
      pyodide.runPython(
        "import sys\\nfrom io import StringIO\\nglobal _ql_out\\n_ql_out = StringIO()\\nsys.stdout = _ql_out",
      );
      await pyodide.runPythonAsync(msg.code);
      const resultVar = msg.resultVar ?? "result";
      let result: unknown = null;
      if (pyodide.globals.has(resultVar)) {
        result = pyodide.globals.get(resultVar);
        if (result && typeof (result as any).toJs === "function") {
          result = (result as any).toJs({ dict_converter: Object.fromEntries });
        }
      }
      let stdout = "";
      try {
        stdout = String(pyodide.runPython("_ql_out.getvalue()"));
      } catch {
        stdout = "";
      }
      reply({ id: msg.id, ok: true, result, stdout });
      return;
    }
  } catch (e) {
    reply({
      id: msg.id,
      ok: false,
      error: e instanceof Error ? e.message : String(e),
    });
  }
};
