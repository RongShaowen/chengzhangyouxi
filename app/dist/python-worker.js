/* Classic worker: loads local Pyodide */
let pyodide = null;
let loading = null;

async function ensureInit(indexURL) {
  if (pyodide) return;
  if (!loading) {
    loading = (async () => {
      importScripts(indexURL + "pyodide.js");
      pyodide = await loadPyodide({ indexURL: indexURL });
    })();
  }
  await loading;
}

function toJs(value) {
  if (value && typeof value.toJs === "function") {
    return value.toJs({ dict_converter: Object.fromEntries });
  }
  return value;
}

self.onmessage = async function (ev) {
  const msg = ev.data;
  try {
    if (msg.type === "init") {
      await ensureInit(msg.indexURL);
      self.postMessage({ id: msg.id, ok: true });
      return;
    }
    if (msg.type === "run") {
      if (!pyodide) throw new Error("Pyodide 尚未准备好");
      await pyodide.runPythonAsync(
        "import sys\nfrom io import StringIO\n_ql_out = StringIO()\nsys.stdout = _ql_out\n"
      );
      await pyodide.runPythonAsync(msg.code);
      const resultVar = msg.resultVar || "result";
      let result = null;
      if (pyodide.globals.has(resultVar)) {
        result = toJs(pyodide.globals.get(resultVar));
      }
      let stdout = "";
      try {
        stdout = String(pyodide.runPython("_ql_out.getvalue()"));
      } catch (e) {
        stdout = "";
      }
      self.postMessage({ id: msg.id, ok: true, result: result, stdout: stdout });
      return;
    }
  } catch (e) {
    self.postMessage({
      id: msg.id,
      ok: false,
      error: e && e.message ? e.message : String(e),
    });
  }
};
