(() => {
  const form = document.getElementById("node-connect-form");
  const lookupForm = document.getElementById("lookup-form");
  const endpointInput = document.getElementById("node-endpoint");
  const statusEl = document.getElementById("node-status");
  const lookupOut = document.getElementById("lookup-output");
  const mHeight = document.getElementById("metric-height");
  const mVals = document.getElementById("metric-validators");
  const mSupply = document.getElementById("metric-supply");
  const mState = document.getElementById("metric-state");

  if (!form || !endpointInput || !statusEl) return;

  let activeEndpoint = "";

  function setStatus(msg, isWarn) {
    statusEl.textContent = msg;
    statusEl.className = isWarn ? "status-banner status-banner--warn" : "status-banner";
  }

  async function rpc(endpoint, method, params) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error("Node answered with status " + res.status);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const raw = endpointInput.value.trim();
    if (!raw) {
      setStatus("Enter the address of a node you choose, such as your local node.", true);
      return;
    }
    setStatus("Asking node at " + raw + "...", false);
    try {
      const data = await rpc(raw, "bhram_status", []);
      activeEndpoint = raw;
      const r = (data && data.result) || {};
      if (mHeight) mHeight.textContent = r.height != null ? String(r.height) : "0";
      if (mVals) mVals.textContent = r.validators != null ? String(r.validators) : "—";
      if (mSupply) mSupply.textContent = r.supply != null ? String(r.supply) : "0";
      if (mState) mState.textContent = "Connected";
      setStatus("Connected to " + raw + ". All figures come directly from the node you chose.", false);
    } catch (err) {
      if (mState) mState.textContent = "Not reached";
      setStatus(
        "Could not reach a node at " + raw + ". The test network is not open yet; start your own local node and allow this page in its settings to query it.",
        true
      );
    }
  });

  if (lookupForm && lookupOut) {
    lookupForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const q = document.getElementById("lookup-query").value.trim();
      if (!q) return;
      if (!activeEndpoint) {
        lookupOut.textContent = "Connect to a node above first. This page never contacts any server on its own.";
        return;
      }
      lookupOut.textContent = "Looking up " + q + "...";
      try {
        const data = await rpc(activeEndpoint, "bhram_lookup", [q]);
        lookupOut.textContent = JSON.stringify(data.result || data, null, 2);
      } catch {
        lookupOut.textContent = "Lookup failed. Check that your chosen node is running and allows this page.";
      }
    });
  }
})();
