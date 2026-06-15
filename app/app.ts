export function setupApp(element: HTMLElement) {
  const status = document.createElement("p");
  status.textContent = "Click the button to test /api/hello";
  element.appendChild(status);

  const button = document.createElement("button");
  button.textContent = "Call /api/hello";
  element.appendChild(button);

  button.addEventListener("click", async () => {
    status.textContent = "Loading…";
    try {
      const res = await fetch("/api/hello");
      const text = await res.text();
      status.textContent = res.ok
        ? `OK (${res.status}): ${text}`
        : `Failed (${res.status}): ${text || "no body"}`;
    } catch (error) {
      status.textContent = `Request failed: ${error}`;
    }
  });
}
