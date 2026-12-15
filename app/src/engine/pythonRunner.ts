const TIMEOUT_MS = 15000;

type WorkerResponse =
  | { id: string; ok: true; result?: unknown; stdout?: string }
  | { id: string; ok: false; error: string };

export class PythonRunner {
  private worker: Worker | null = null;
  private indexURL: string;
  private seq = 0;
  private ready = false;

  constructor(indexURL = "./pyodide/") {
    this.indexURL = indexURL.endsWith("/") ? indexURL : indexURL + "/";
  }

  private recreate() {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.ready = false;
    this.worker = new Worker("./python-worker.js");
  }

  async init(onStatus?: (s: string) => void): Promise<void> {
    if (this.ready) return;
    onStatus?.("正在准备 Python 运行环境…");
    this.recreate();
    await this.call({ id: "init", type: "init", indexURL: this.indexURL }, 120000);
    this.ready = true;
    onStatus?.("Python 环境已就绪");
  }

  private call(
    req: { id: string; type: string; indexURL?: string; code?: string; resultVar?: string },
    timeout = TIMEOUT_MS,
  ): Promise<WorkerResponse> {
    return new Promise((resolve, reject) => {
      if (!this.worker) {
        reject(new Error("Worker 未创建"));
        return;
      }
      const id = req.id;
      const timer = setTimeout(() => {
        this.worker?.removeEventListener("message", onMsg);
        this.recreate();
        reject(new Error("运行超时。已终止并重建运行环境。请检查是否有死循环，再试一次。"));
      }, timeout);
      const onMsg = (ev: MessageEvent<WorkerResponse>) => {
        if (ev.data.id !== id) return;
        clearTimeout(timer);
        this.worker?.removeEventListener("message", onMsg);
        resolve(ev.data);
      };
      this.worker.addEventListener("message", onMsg);
      this.worker.postMessage(req);
    });
  }

  async run(
    code: string,
    resultVar = "result",
    onStatus?: (s: string) => void,
  ): Promise<{ ok: true; result: unknown; stdout: string } | { ok: false; error: string }> {
    try {
      await this.init(onStatus);
      const res = await this.call({
        id: "run" + ++this.seq,
        type: "run",
        code,
        resultVar,
      });
      if (!res.ok) return { ok: false, error: res.error };
      return { ok: true, result: res.result, stdout: res.stdout ?? "" };
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : String(e) };
    }
  }
}
