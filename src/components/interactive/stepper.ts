// Seven-phase round stepper. Text lives in the HTML (the <details> list), so the
// component degrades to a complete static description without JavaScript.
const STEP_MS = 4500;

export function initStepper(root: HTMLElement): void {
  const items = Array.from(root.querySelectorAll<HTMLLIElement>("details li[data-phase-id]"));
  const groups = Array.from(root.querySelectorAll<SVGElement>("[data-phase-group]"));
  const panel = root.querySelector<HTMLElement>(".panel");
  const title = root.querySelector<HTMLElement>("[data-title]");
  const text = root.querySelector<HTMLElement>("[data-text]");
  const step = root.querySelector<HTMLElement>("[data-step]");
  const live = root.querySelector<HTMLElement>("[data-live]");
  const back = root.querySelector<HTMLButtonElement>("[data-back]");
  const next = root.querySelector<HTMLButtonElement>("[data-next]");
  const play = root.querySelector<HTMLButtonElement>("[data-play]");
  const restart = root.querySelector<HTMLButtonElement>("[data-restart]");
  if (!items.length || !panel || !title || !text || !step || !live || !back || !next || !play || !restart) return;

  const phases = items.map((item) => {
    const heading = item.querySelector("strong")?.textContent ?? "";
    const body = (item.textContent ?? "").slice(heading.length).trim();
    return { id: item.dataset.phaseId ?? "", title: heading.replace(/\.\s*$/, ""), text: body };
  });
  const last = phases.length - 1;
  let index = 0;
  let timer: number | null = null;

  const updatePlayLabel = () => {
    play.textContent = timer !== null ? "Pause" : "Play";
  };

  const render = (announceFull = true) => {
    const phase = phases[index];
    title.textContent = phase.title;
    text.textContent = phase.text;
    step.textContent = String(index + 1);
    for (const group of groups) {
      const active = (group.dataset.phaseGroup ?? "").split(/\s+/).includes(phase.id);
      group.classList.toggle("on", active);
    }
    back.disabled = index === 0;
    next.disabled = index === last;
    restart.disabled = index === 0;
    updatePlayLabel();
    live.textContent = announceFull
      ? `Step ${index + 1} of ${phases.length}: ${phase.title}. ${phase.text}`
      : `Step ${index + 1} of ${phases.length}: ${phase.title}.`;
  };

  const stop = (announceFull = false) => {
    const wasRunning = timer !== null;
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
    if (wasRunning && announceFull) render(true);
    else updatePlayLabel();
  };

  const go = (target: number, announceFull = true) => {
    index = Math.max(0, Math.min(last, target));
    render(announceFull);
    if (index === last) stop(false);
  };

  back.addEventListener("click", () => { stop(false); go(index - 1); });
  next.addEventListener("click", () => { stop(false); go(index + 1); });
  restart.addEventListener("click", () => { stop(false); go(0); });
  play.addEventListener("click", () => {
    if (timer !== null) { stop(true); return; }
    if (index === last) { index = 0; render(); }
    timer = window.setInterval(() => go(index + 1, false), STEP_MS);
    updatePlayLabel();
  });
  panel.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") { event.preventDefault(); stop(); go(index - 1); }
    else if (event.key === "ArrowRight") { event.preventDefault(); stop(); go(index + 1); }
    else if (event.key === "Home") { event.preventDefault(); stop(); go(0); }
    else if (event.key === "End") { event.preventDefault(); stop(); go(last); }
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) if (!entry.isIntersecting) stop();
    }, { threshold: 0.1 });
    observer.observe(root);
  }
  render();
}
