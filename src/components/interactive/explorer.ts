// Experiment explorer: draws the logged matrix as an SVG chart, with keyboard
// inspection, question tabs, axis switch and a live readout. No dependencies.

type CellKey = "homo_N2" | "homo_N5" | "het_N2" | "het_N5";
type SlimCell = {
  fed: (number | null)[];
  fedSd: (number | null)[];
  cen: (number | null)[];
  cenSd: (number | null)[];
  steps: number[];
  comm: number[];
  commCum: number[];
};
type Data = Record<CellKey, SlimCell>;
type Qid = "A" | "B" | "C" | "D";
type Color = "teal" | "rust" | "ink";

type Series = {
  label: string;
  color: Color;
  dash: boolean;
  shape: "circle" | "square";
  values: (number | null)[];
  sd: (number | null)[];
  x: number[];
  steps?: number[];
};

const NS = "http://www.w3.org/2000/svg";
const MIB = 1_048_576;
const ROUNDS = 20;

const fmt1 = (v: number | null | undefined) => (v === null || v === undefined ? "—" : v.toFixed(1));
const int = (v: number) => v.toLocaleString("en-US");

function mk<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number> = {},
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  return node;
}

function niceCeil(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  const mantissa = value / power;
  const nice = mantissa <= 1 ? 1 : mantissa <= 2 ? 2 : mantissa <= 2.5 ? 2.5 : mantissa <= 4 ? 4 : mantissa <= 5 ? 5 : 10;
  return nice * power;
}

function cellLabel(key: CellKey): string {
  const [setting, n] = key.split("_");
  return `${setting === "homo" ? "homogeneous" : "heterogeneous"}, N = ${n.replace("N", "")}`;
}

export function initExplorer(root: HTMLElement, data: Data): void {
  const need = <T extends Element>(selector: string): T => {
    const element = root.querySelector<T>(selector);
    if (!element) throw new Error(`explorer: missing ${selector}`);
    return element;
  };
  const svg = need<SVGSVGElement>("[data-chart]");
  const wrap = need<HTMLElement>("[data-plot-wrap]");
  const readout = need<HTMLElement>("[data-readout]");
  const live = need<HTMLElement>("[data-live]");
  const legend = need<HTMLElement>("[data-legend]");
  const kicker = need<HTMLElement>("[data-chart-kicker]");
  const titleEl = need<HTMLElement>("[data-chart-title]");
  const subEl = need<HTMLElement>("[data-chart-sub]");
  const captionEl = need<HTMLElement>("[data-chart-caption]");
  const dataTable = need<HTMLTableElement>("[data-chart-table]");
  const panel = need<HTMLElement>("#chart-panel");
  const tablist = need<HTMLElement>('[role="tablist"]');
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  const selectN = need<HTMLSelectElement>("[data-select-n]");
  const selectSetting = need<HTMLSelectElement>("[data-select-setting]");
  const selectCell = need<HTMLSelectElement>("[data-select-cell]");
  const compare = need<HTMLInputElement>("[data-compare]");
  const sdToggle = need<HTMLInputElement>("[data-sd]");
  const axisInputs = Array.from(root.querySelectorAll<HTMLInputElement>('input[name="axis"]'));
  const control = (name: string) => root.querySelector<HTMLElement>(`[data-control="${name}"]`);

  let q: Qid = "A";
  let n = selectN.value;
  let setting = selectSetting.value;
  let cell = selectCell.value as CellKey;
  let axis: "round" | "steps" = "round";
  let showCentral = compare.checked;
  let showSd = sdToggle.checked;
  let selected = ROUNDS;
  let liveTimer: number | null = null;
  let mobile = wrap.clientWidth < 560;

  let W = 900;
  let H = 400;
  let x0 = 52;
  let x1 = 844;
  let y0 = 352;
  let y1 = 16;
  let xMax = ROUNDS;
  let yMax = 250;
  let series: Series[] = [];
  let cursor: SVGLineElement | null = null;
  let rings: SVGElement[] = [];
  let xAt: ((i: number) => number)[] = [];

  const cellOf = (s: string, nn: string) => `${s}_N${nn}` as CellKey;
  const fedSeries = (key: CellKey, label: string, color: Color): Series => ({
    label,
    color,
    dash: false,
    shape: "circle",
    values: data[key].fed,
    sd: data[key].fedSd,
    x: data[key].steps,
    steps: data[key].steps,
  });
  const cenSeries = (key: CellKey, label: string, color: Color): Series => ({
    label,
    color,
    dash: true,
    shape: "square",
    values: data[key].cen,
    sd: data[key].cenSd,
    x: data[key].steps,
    steps: data[key].steps,
  });

  function buildSeries(): Series[] {
    if (q === "A") {
      const homo = cellOf("homo", n);
      const het = cellOf("het", n);
      const list = [fedSeries(homo, "homo — federated", "teal"), fedSeries(het, "het — federated", "rust")];
      if (showCentral) {
        list.push(cenSeries(homo, "homo — centralized", "teal"));
        list.push(cenSeries(het, "het — centralized", "rust"));
      }
      return list;
    }
    if (q === "B") {
      const n2 = cellOf(setting, "2");
      const n5 = cellOf(setting, "5");
      const list = [fedSeries(n2, "N = 2 — federated", "teal"), fedSeries(n5, "N = 5 — federated", "rust")];
      if (showCentral) {
        list.push(cenSeries(n2, "N = 2 — centralized", "teal"));
        list.push(cenSeries(n5, "N = 5 — centralized", "rust"));
      }
      return list;
    }
    if (q === "C") {
      return [fedSeries(cell, "federated", "teal"), cenSeries(cell, "centralized", "rust")];
    }
    return [
      {
        label: "cumulative payload (MiB)",
        color: "teal",
        dash: false,
        shape: "circle",
        values: data[cell].commCum.map((v) => v / MIB),
        sd: data[cell].commCum.map(() => null),
        x: Array.from({ length: ROUNDS + 1 }, (_, i) => i),
      },
    ];
  }

  function headings(): { kicker: string; title: string; sub: string; caption: string } {
    if (q === "A") {
      return {
        kicker: "Question A · heterogeneity",
        title: "Homogeneous vs heterogeneous fleet",
        sub: `Local episodes N = ${n} · server-evaluated return on the standard pole · mean of 10 evaluation episodes; ± is 1 SD`,
        caption:
          "At N = 2 the two fleets finish within 2 points of each other; at N = 5 the homogeneous fleet finishes 58 points higher. Single seed per cell, ten evaluation episodes per point, raw means — no smoothing.",
      };
    }
    if (q === "B") {
      const fedN2 = data[cellOf(setting, "2")].fed[ROUNDS];
      const fedN5 = data[cellOf(setting, "5")].fed[ROUNDS];
      return {
        kicker: "Question B · local work",
        title: "Two vs five local episodes per round",
        sub: `${setting === "homo" ? "Homogeneous" : "Heterogeneous"} fleet · server-evaluated return on the standard pole · mean of 10 evaluation episodes; ± is 1 SD`,
        caption: `With N = 5 the ${setting === "homo" ? "homogeneous" : "heterogeneous"} final ends at ${fmt1(fedN5)} in this run against ${fmt1(fedN2)} with N = 2, at about four times the training steps. Each client fit is one gradient update in both cells; N changes the data collected and the realized step budget.`,
      };
    }
    if (q === "C") {
      return {
        kicker: "Question C · training regime",
        title: "Federated vs centralized, matched training steps",
        sub: `${cellLabel(cell)} · server-evaluated return on the standard pole · mean of 10 evaluation episodes; ± is 1 SD`,
        caption:
          "Centralized training ends higher in three of the four cells; homogeneous N = 5 is the exception. Each cell's baseline is matched on that cell's realized training steps — matched within a cell, not across N — and always trains on the standard pole.",
      };
    }
    return {
      kicker: "Question D · communication",
      title: "Accounted parameter payload",
      sub: "Cumulative bytes, 5 clients × 3 model copies · an accounting identity, not a network measurement",
      caption:
        "Each training round 1–20 accounts for 1,044,600 bytes; round 0 is the untrained model before any training and carries 0, so the straight line is arithmetic, not a network capture. Framing, TLS, retries and evaluation replies are excluded.",
    };
  }

  function syncControls(): void {
    const nCtl = control("n");
    const sCtl = control("setting");
    const cCtl = control("cell");
    const aCtl = control("axis");
    const cmpCtl = control("compare");
    const sdCtl = control("sd");
    if (nCtl) nCtl.hidden = q !== "A";
    if (sCtl) sCtl.hidden = q !== "B";
    if (cCtl) cCtl.hidden = q !== "C";
    if (aCtl) aCtl.hidden = q === "D";
    if (cmpCtl) cmpCtl.hidden = q !== "A" && q !== "B";
    if (sdCtl) sdCtl.hidden = q === "D";
  }

  function draw(): void {
    series = buildSeries();
    const head = headings();
    kicker.textContent = head.kicker;
    titleEl.textContent = head.title;
    subEl.textContent = head.sub;

    const measured = wrap.clientWidth;
    mobile = measured < 560;
    W = mobile ? 360 : 900;
    H = mobile ? 320 : 400;
    x0 = mobile ? 38 : 52;
    x1 = W - (mobile ? 46 : 100);
    y0 = H - (mobile ? 36 : 42);
    y1 = mobile ? 12 : 16;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("width", String(W));
    svg.setAttribute("height", String(H));

    const stepValues = series.flatMap((s) => (axis === "steps" ? s.x : []));
    xMax = axis === "steps" ? niceCeil(Math.max(1, ...stepValues)) : ROUNDS;
    const values = series.flatMap((s) => s.values.filter((v): v is number => v !== null));
    if (showSd && q !== "D") {
      for (const s of series) {
        s.values.forEach((v, i) => {
          if (v !== null) values.push(v + (s.sd[i] ?? 0));
        });
      }
    }
    yMax = q === "D" ? 20 : niceCeil(Math.max(1, ...values));

    const X = (value: number) => x0 + (value / xMax) * (x1 - x0);
    const Y = (value: number) => y0 - (value / yMax) * (y0 - y1);
    xAt = series.map((s) => (i: number) => X(axis === "round" ? i : s.x[i]));

    while (svg.firstChild) svg.removeChild(svg.firstChild);
    const titleNode = mk("title");
    const descNode = mk("desc");
    svg.append(titleNode, descNode);

    const grid = mk("g");
    const yTicks = 5;
    for (let i = 0; i <= yTicks; i++) {
      const value = (yMax / yTicks) * i;
      const y = Y(value);
      grid.append(
        mk("line", { x1: x0, y1: y, x2: x1, y2: y, class: i === 0 ? "axisline" : "grid" }),
      );
      const label = mk("text", { x: x0 - 8, y: y + 3.5, "text-anchor": "end", class: "tick" });
      label.textContent = q === "D" ? value.toFixed(0) : value.toFixed(0);
      grid.append(label);
    }
    const xTickCount = mobile ? 2 : 4;
    for (let i = 0; i <= xTickCount; i++) {
      const value = (xMax / xTickCount) * i;
      const x = X(value);
      grid.append(mk("line", { x1: x, y1: y0, x2: x, y2: y0 + 4, class: "axisline" }));
      const label = mk("text", { x, y: y0 + 16, "text-anchor": "middle", class: "tick" });
      label.textContent =
        axis === "round" || q === "D"
          ? String(Math.round(value))
          : value >= 1000
            ? `${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k`
            : String(Math.round(value));
      grid.append(label);
    }
    const xLabel = mk("text", { x: (x0 + x1) / 2, y: H - 5, "text-anchor": "middle", class: "axlabel" });
    xLabel.textContent = q === "D" ? "round" : axis === "round" ? "round" : "cumulative training steps";
    grid.append(xLabel);
    const yLabel = mk("text", {
      x: mobile ? 11 : 14,
      y: (y0 + y1) / 2,
      "text-anchor": "middle",
      class: "axlabel",
      transform: `rotate(-90 ${mobile ? 11 : 14} ${(y0 + y1) / 2})`,
    });
    yLabel.textContent = q === "D" ? "MiB" : "return (steps survived)";
    grid.append(yLabel);
    svg.append(grid);

    if (showSd && q !== "D") {
      for (const s of series) {
        const points: Array<[number, number, number]> = [];
        s.values.forEach((v, i) => {
          if (v === null) return;
          const sd = s.sd[i];
          if (sd === null || sd === undefined) return;
          const x = X(axis === "round" ? i : s.x[i]);
          points.push([x, Y(v + sd), Y(v - sd)]);
        });
        if (points.length < 2) continue;
        const upper = points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`).join("");
        const lower = [...points]
          .reverse()
          .map(([x, , y]) => `L${x.toFixed(2)} ${y.toFixed(2)}`)
          .join("");
        svg.append(mk("path", { class: `band ${s.color}`, d: `${upper}${lower}Z` }));
      }
    }

    for (const s of series) {
      const path = mk("path", { class: `series ${s.color}${s.dash ? " dash" : ""}`, d: "" });
      let d = "";
      for (let i = 0; i < s.values.length; i++) {
        const v = s.values[i];
        if (v === null) continue;
        const x = X(axis === "round" ? i : s.x[i]);
        d += `${d ? "L" : "M"}${x.toFixed(2)} ${Y(v).toFixed(2)}`;
      }
      path.setAttribute("d", d);
      svg.append(path);
      for (let i = 0; i < s.values.length; i++) {
        const v = s.values[i];
        if (v === null) continue;
        const x = X(axis === "round" ? i : s.x[i]);
        const y = Y(v);
        if (s.shape === "circle") {
          svg.append(mk("circle", { cx: x, cy: y, r: mobile ? 1.8 : 2.4, class: `pt ${s.color}` }));
        } else {
          svg.append(
            mk("rect", {
              x: x - (mobile ? 1.8 : 2.3),
              y: y - (mobile ? 1.8 : 2.3),
              width: mobile ? 3.6 : 4.6,
              height: mobile ? 3.6 : 4.6,
              class: `pt ${s.color}`,
            }),
          );
        }
      }
    }

    // Direct labels at the final point, nudged apart when they would collide.
    const labels = series
      .map((s) => {
        const last = s.values.length - 1;
        const v = s.values[last];
        if (v === null) return null;
        const x = X(axis === "round" ? last : s.x[last]);
        return { s, x, y: Y(v), value: v };
      })
      .filter((item): item is { s: Series; x: number; y: number; value: number } => item !== null)
      .sort((a, b) => a.y - b.y);
    let previous = -Infinity;
    for (const item of labels) {
      if (item.y - previous < 14) item.y = previous + 14;
      previous = item.y;
    }
    for (const item of labels) {
      const text = q === "D" ? `${item.value.toFixed(2)} MiB` : item.value.toFixed(1);
      // Keep every label inside the viewBox: flip it to the left of its point
      // when it would run past the right edge (question D's final "19.92 MiB"
      // clips at narrow widths). Rough width: dlab mono glyphs are ~0.6em.
      const approxWidth = text.length * 6.3;
      const flip = item.x + 6 + approxWidth > W - 2;
      const label = mk("text", {
        x: flip ? Math.max(2, item.x - 6) : item.x + 6,
        y: item.y + 3.4,
        class: `dlab ${item.s.color}`,
        "text-anchor": flip ? "end" : "start",
      });
      label.textContent = text;
      svg.append(label);
    }

    cursor = mk("line", { x1: 0, y1: y1, x2: 0, y2: y0, class: "cursor" });
    svg.append(cursor);
    rings = series.map((s) => {
      const ring =
        s.shape === "circle"
          ? mk("circle", { r: mobile ? 4 : 5, class: `ring ${s.color}` })
          : mk("rect", { width: mobile ? 8 : 10, height: mobile ? 8 : 10, class: `ring ${s.color}` });
      svg.append(ring);
      return ring;
    });

    const final = series.map((s) => `${s.label}: ${fmt1(s.values[ROUNDS])}`).join("; ");
    titleNode.textContent = head.title;
    descNode.textContent = `${head.title}. ${head.caption} Final round: ${final}. Use the left and right arrow keys to inspect each round.`;
    svg.setAttribute("aria-label", `${head.title}. ${head.caption}`);
    captionEl.textContent = head.caption;

    updateLegend();
    updateDataTable(head);
    updateCursor();
    updateReadout();
  }

  function updateDataTable(head: { title: string }): void {
    while (dataTable.firstChild) dataTable.removeChild(dataTable.firstChild);
    const caption = document.createElement("caption");
    caption.textContent =
      q === "D"
        ? `${head.title}: cumulative accounted payload in MiB by round.`
        : `${head.title}: server-evaluated return by round, mean ± SD across 10 evaluation episodes. Round 0 is the untrained policy.`;
    const thead = document.createElement("thead");
    const headRow = document.createElement("tr");
    const corner = document.createElement("th");
    corner.scope = "col";
    corner.textContent = "Round";
    headRow.append(corner);
    for (const s of series) {
      const th = document.createElement("th");
      th.scope = "col";
      th.textContent = s.label;
      headRow.append(th);
    }
    thead.append(headRow);
    const tbody = document.createElement("tbody");
    for (let i = 0; i <= ROUNDS; i++) {
      const row = document.createElement("tr");
      const th = document.createElement("th");
      th.scope = "row";
      th.textContent = String(i);
      row.append(th);
      for (const s of series) {
        const td = document.createElement("td");
        td.className = "num";
        const value = s.values[i];
        td.textContent =
          value === null
            ? "—"
            : q === "D"
              ? `${value.toFixed(2)} MiB`
              : `${fmt1(value)} ± ${fmt1(s.sd[i])}`;
        row.append(td);
      }
      tbody.append(row);
    }
    dataTable.append(caption, thead, tbody);
  }

  function updateLegend(): void {
    while (legend.firstChild) legend.removeChild(legend.firstChild);
    for (const s of series) {
      const li = document.createElement("li");
      const swatch = document.createElement("span");
      swatch.className = `swatch ${s.color}${s.dash ? " dashed" : ""}${s.shape === "square" ? " square" : ""}`;
      swatch.setAttribute("aria-hidden", "true");
      swatch.append(document.createElement("i"));
      const text = document.createElement("span");
      text.textContent = s.label;
      li.append(swatch, text);
      legend.append(li);
    }
    if (showSd && q !== "D") {
      const li = document.createElement("li");
      li.className = "sd-key";
      const swatch = document.createElement("span");
      swatch.className = "band-swatch";
      swatch.setAttribute("aria-hidden", "true");
      const text = document.createElement("span");
      text.textContent = "shaded = ±1 SD across 10 evaluation episodes";
      li.append(swatch, text);
      legend.append(li);
    }
  }

  function updateCursor(): void {
    if (!cursor) return;
    const i = Math.max(0, Math.min(ROUNDS, selected));
    const primary = xAt[0] ? xAt[0](i) : 0;
    // One vertical line would suggest every series shares an x. That only holds
    // on the round axis (and question D, which is always plotted by round); on
    // the steps axis each series sits at its own cumulative step count for the
    // selected round, so the line is hidden and the per-series rings carry it.
    if (q === "D" || axis === "round") {
      cursor.removeAttribute("display");
      cursor.setAttribute("x1", String(primary));
      cursor.setAttribute("x2", String(primary));
    } else {
      cursor.setAttribute("display", "none");
    }
    series.forEach((s, si) => {
      const ring = rings[si];
      const v = s.values[i];
      if (!ring || v === null) {
        if (ring) ring.setAttribute("display", "none");
        return;
      }
      ring.removeAttribute("display");
      const x = xAt[si] ? xAt[si](i) : primary;
      const y = yFor(v);
      if (ring.tagName === "circle") {
        ring.setAttribute("cx", String(x));
        ring.setAttribute("cy", String(y));
      } else {
        const size = Number(ring.getAttribute("width") ?? 10);
        ring.setAttribute("x", String(x - size / 2));
        ring.setAttribute("y", String(y - size / 2));
      }
    });
  }

  function yFor(value: number): number {
    return y0 - (value / yMax) * (y0 - y1);
  }

  function updateReadout(): void {
    const i = Math.max(0, Math.min(ROUNDS, selected));
    while (readout.firstChild) readout.removeChild(readout.firstChild);
    const head = document.createElement("b");
    head.textContent = `Round ${i}`;
    readout.append(head);
    const note = document.createElement("span");
    note.className = "rlabel";
    note.textContent =
      q === "D"
        ? ` · ${int(data[cell].comm[i])} bytes this round`
        : axis === "steps"
          ? " · one round, several positions: each series sits at its own cumulative training steps, in parentheses"
          : " · server-evaluated return, mean ± SD";
    readout.append(note);

    const lines = document.createElement("span");
    lines.className = "rline";
    readout.append(lines);
    series.forEach((s) => {
      const item = document.createElement("span");
      item.className = "ritem";
      const dot = document.createElement("span");
      dot.className = s.color;
      dot.textContent = s.shape === "square" ? "■" : "●";
      dot.setAttribute("aria-hidden", "true");
      const text = document.createElement("span");
      if (q === "D") {
        text.textContent = ` ${s.label}: ${s.values[i]?.toFixed(2) ?? "—"} MiB`;
      } else {
        const steps = axis === "steps" && s.steps ? ` (${int(s.steps[i])} steps)` : "";
        text.textContent = ` ${s.label}: ${fmt1(s.values[i])} ± ${fmt1(s.sd[i])}${steps}`;
      }
      item.append(dot, text);
      lines.append(item);
    });
  }

  // The visible readout tracks every pointer move, but re-announcing it live on
  // each move floods assistive tech. Announce immediately for keyboard changes
  // and settled pointer gestures (tap/drag release, hover rest), debounce the
  // in-flight ones.
  function announce(): void {
    if (liveTimer !== null) {
      window.clearTimeout(liveTimer);
      liveTimer = null;
    }
    const i = Math.max(0, Math.min(ROUNDS, selected));
    const lines = series.map((s) => {
      const value = q === "D" ? `${s.values[i]?.toFixed(2) ?? "—"} MiB` : `${fmt1(s.values[i])} ± ${fmt1(s.sd[i])}`;
      const steps = q !== "D" && axis === "steps" && s.steps ? ` (${int(s.steps[i])} steps)` : "";
      return `${s.label}: ${value}${steps}`;
    });
    live.textContent = `Round ${i}. ${lines.join("; ")}`;
  }

  function announceSoon(delay = 500): void {
    if (liveTimer !== null) window.clearTimeout(liveTimer);
    liveTimer = window.setTimeout(() => {
      liveTimer = null;
      announce();
    }, delay);
  }

  function select(next: number): void {
    selected = Math.max(0, Math.min(ROUNDS, next));
    updateCursor();
    updateReadout();
  }

  function selectQuestion(next: Qid): void {
    q = next;
    tabs.forEach((tab) => {
      const on = tab.dataset.q === q;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
    });
    panel.setAttribute("aria-labelledby", `tab-${q}`);
    for (const p of Array.from(root.querySelectorAll<HTMLElement>(".observations [data-panel]"))) {
      p.hidden = p.dataset.panel !== q;
    }
    syncControls();
    draw();
    announce();
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => selectQuestion(tab.dataset.q as Qid));
  });
  tablist.addEventListener("keydown", (event) => {
    const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const index = tabs.findIndex((t) => t.dataset.q === q);
    let next = index;
    if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (event.key === "Home") next = 0;
    else next = tabs.length - 1;
    const target = tabs[next];
    target.focus();
    selectQuestion(target.dataset.q as Qid);
  });

  selectN.addEventListener("change", () => { n = selectN.value; draw(); announce(); });
  selectSetting.addEventListener("change", () => { setting = selectSetting.value; draw(); announce(); });
  selectCell.addEventListener("change", () => { cell = selectCell.value as CellKey; draw(); announce(); });
  compare.addEventListener("change", () => { showCentral = compare.checked; draw(); announce(); });
  sdToggle.addEventListener("change", () => { showSd = sdToggle.checked; draw(); announce(); });
  for (const input of axisInputs) {
    input.addEventListener("change", () => {
      if (input.checked) { axis = input.value as "round" | "steps"; draw(); announce(); }
    });
  }

  svg.addEventListener("keydown", (event) => {
    const handled = ["ArrowLeft", "ArrowRight", "Home", "End", "PageUp", "PageDown"];
    if (!handled.includes(event.key)) return;
    event.preventDefault();
    if (event.key === "ArrowLeft") select(selected - 1);
    else if (event.key === "ArrowRight") select(selected + 1);
    else if (event.key === "Home") select(0);
    else if (event.key === "End") select(ROUNDS);
    else if (event.key === "PageUp") select(selected - 5);
    else select(selected + 5);
    announce();
  });

  const indexAt = (clientX: number): number => {
    const rect = svg.getBoundingClientRect();
    const px = ((clientX - rect.left) / rect.width) * W;
    let best = 0;
    let distance = Infinity;
    series.forEach((s, si) => {
      for (let i = 0; i < s.values.length; i++) {
        if (s.values[i] === null) continue;
        const x = xAt[si] ? xAt[si](i) : 0;
        const d = Math.abs(x - px);
        if (d < distance) { distance = d; best = i; }
      }
    });
    return best;
  };

  // Touch: a tap picks the nearest round and stays put when the finger lifts
  // (browsers fire pointerleave on lift, so resetting there is mouse-only).
  // Touch pointers are implicitly captured after pointerdown, so a horizontal
  // drag keeps selecting; vertical drags scroll the page instead (touch-action
  // pan-y) and arrive here as pointercancel, which leaves the last selection.
  svg.addEventListener("pointerdown", (event) => {
    select(indexAt(event.clientX));
    announceSoon();
  });
  svg.addEventListener("pointermove", (event) => {
    const best = indexAt(event.clientX);
    if (best !== selected) {
      select(best);
      announceSoon();
    }
  });
  svg.addEventListener("pointerup", (event) => {
    select(indexAt(event.clientX));
    announce();
  });
  svg.addEventListener("pointercancel", () => {
    // The gesture ended — e.g. the browser took over for page scrolling. The
    // selection so far stands; announce that settled state once instead of
    // leaving a debounced move pending or staying silent.
    announce();
  });
  svg.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "mouse") return;
    select(ROUNDS);
    announce();
  });

  const observer = new ResizeObserver(() => {
    const nowMobile = wrap.clientWidth < 560;
    if (nowMobile !== mobile) draw();
  });
  observer.observe(wrap);

  syncControls();
  // With JS the panel is a real tabpanel owned by the visible tabs; without JS
  // the static aria-label names it because the tab buttons are inert.
  panel.setAttribute("aria-labelledby", `tab-${q}`);
  draw();
}
