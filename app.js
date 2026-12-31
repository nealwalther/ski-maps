(() => {
  const $ = id => document.getElementById(id);
  const RESORTS = window.RESORTS, MAP = window.MAP_DATA;
  const METRICS = {
    next: { title: "Snow expected in the next 3 days", cuts: [0.1, 1, 3, 6] },
    past: { title: "Snow in the past 24 hours", cuts: [0.1, 1, 3, 6] },
    ground: { title: "Natural snow on the ground", cuts: [0.1, 3, 8, 16] }
  };
  const SKY = { 0: "Clear", 1: "Mostly clear", 2: "Partly cloudy", 3: "Cloudy", 45: "Fog", 48: "Freezing fog",
    51: "Light drizzle", 53: "Drizzle", 55: "Heavy drizzle", 56: "Freezing drizzle", 57: "Freezing drizzle",
    61: "Light rain", 63: "Rain", 65: "Heavy rain", 66: "Freezing rain", 67: "Freezing rain",
    71: "Light snow", 73: "Snow", 75: "Heavy snow", 77: "Snow grains", 80: "Light showers", 81: "Showers", 82: "Heavy showers",
    85: "Snow showers", 86: "Heavy snow showers", 95: "Thunderstorm", 96: "Thunderstorm, hail", 99: "Thunderstorm, hail" };
  const state = { region: "all", metric: "next", selected: "boyne", data: {} };

  // All API text goes in through textContent, never innerHTML.
  function el(tag, props = {}, ...kids) {
    const n = document.createElement(tag);
    Object.assign(n, props);
    n.append(...kids);
    return n;
  }
  function svg(tag, attrs, ...kids) {
    const n = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    n.append(...kids);
    return n;
  }

  const isNum = v => typeof v === "number" && Number.isFinite(v);
  const inches = v => !isNum(v) ? "–" : v < 0.05 ? "0″" : (v < 10 ? v.toFixed(1).replace(/\.0$/, "") : Math.round(v)) + "″";
  const deg = v => isNum(v) ? Math.round(v) + "°" : "–";
  const PER_INCH = { inch: 1, in: 1, ft: 12, cm: 1 / 2.54, mm: 1 / 25.4, m: 39.3701 };
  function toInches(v, unit) {
    return isNum(v) && PER_INCH[unit] ? v * PER_INCH[unit] : null;
  }
  // A total is only shown when every hour in the window has a value.
  function sum(list, length) {
    return list.length === length && list.every(isNum) ? list.reduce((a, b) => a + b, 0) : null;
  }
  const bin = (v, metric) => !isNum(v) ? "none" : "b" + METRICS[metric].cuts.filter(c => v >= c).length;

  function parse(r) {
    const now = r.current.time;
    let i = -1;                                  // latest hour at or before now, resort's local time
    r.hourly.time.forEach((t, n) => { if (t <= now) i = n; });
    if (i < 0) throw new Error("No hourly data for the current time");
    const fall = r.hourly.snowfall.map(v => toInches(v, r.hourly_units.snowfall));
    const d = r.daily, today = now.slice(0, 10);
    return {
      temp: r.current.temperature_2m, feels: r.current.apparent_temperature, wind: r.current.wind_speed_10m, sky: SKY[r.current.weather_code] || "",
      // Each hourly value is the snow that fell in the hour before its timestamp.
      past: sum(fall.slice(Math.max(0, i - 23), i + 1), 24),
      next: sum(fall.slice(i + 1, i + 73), 72),
      ground: toInches(r.hourly.snow_depth[i], r.hourly_units.snow_depth),
      days: d.time.map((date, n) => ({ date, hi: d.temperature_2m_max[n], lo: d.temperature_2m_min[n], sky: SKY[d.weather_code[n]] || "",
        snow: toInches(d.snowfall_sum[n], r.daily_units.snowfall_sum) }))
        .filter(x => x.date >= today).slice(0, 7)
    };
  }

  async function load() {
    $("refresh").disabled = true;
    $("status").textContent = "Loading conditions…";
    const q = new URLSearchParams({
      latitude: RESORTS.map(r => r.lat).join(), longitude: RESORTS.map(r => r.lon).join(),
      current: "temperature_2m,apparent_temperature,wind_speed_10m,weather_code",
      hourly: "snowfall,snow_depth",
      daily: "snowfall_sum,temperature_2m_max,temperature_2m_min,weather_code",
      temperature_unit: "fahrenheit", wind_speed_unit: "mph", precipitation_unit: "inch",
      timezone: "auto", past_days: 1, forecast_days: 7
    });
    try {
      const res = await fetch("https://api.open-meteo.com/v1/forecast?" + q, { signal: AbortSignal.timeout(20000) });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const list = await res.json();
      if (!Array.isArray(list) || list.length !== RESORTS.length) throw new Error("Unexpected response");
      const fresh = {};
      RESORTS.forEach((r, n) => { fresh[r.id] = parse(list[n]); });
      state.data = fresh;
      $("status").textContent = "Updated " + new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    } catch (e) {
      console.error(e);
      $("status").textContent = Object.keys(state.data).length
        ? "Couldn't refresh. Showing the last conditions loaded."
        : e.message === "HTTP 429" ? "The weather service's free limit is used up for now. Try again later."
        : "Couldn't load conditions. Check your connection, then refresh.";
    }
    $("refresh").disabled = false;
    render();
  }

  const visible = () => RESORTS.filter(r => state.region === "all" || r.region === state.region);
  function select(id) { state.selected = id; render(); }

  function showTip(e, value, label) {
    const tip = $("tip");
    tip.replaceChildren(el("b", { textContent: value }), label);
    tip.hidden = false;
    const box = e.currentTarget.getBoundingClientRect();
    const x = e.type === "focus" ? box.right : e.clientX, y = e.type === "focus" ? box.top : e.clientY;
    tip.style.left = Math.max(8, Math.min(x + 14, innerWidth - tip.offsetWidth - 8)) + "px";
    tip.style.top = Math.max(8, y - tip.offsetHeight - 10) + "px";
  }
  const hideTip = () => { $("tip").hidden = true; };
  function addTip(node, value, label) {
    node.addEventListener("pointermove", e => showTip(e, value, label));
    node.addEventListener("focus", e => { if (node.matches(":focus-visible")) showTip(e, value, label); });
    node.addEventListener("pointerleave", hideTip);
    node.addEventListener("blur", hideTip);
  }

  function renderMap() {
    const m = METRICS[state.metric], c = m.cuts;
    $("map-title").textContent = m.title;
    const names = ["None", `Under ${c[1]}″`, `${c[1]}–${c[2]}″`, `${c[2]}–${c[3]}″`, `${c[3]}″ or more`];
    $("legend").replaceChildren(...names.map((n, i) => el("span", {}, el("i", { className: "b" + i }), n)));
    const map = $("map");
    map.setAttribute("viewBox", `0 0 ${MAP.width} ${MAP.height}`);
    map.replaceChildren(...MAP.states.map(s => svg("path", { d: s.d, class: "land" })));
    // The selected resort is drawn last so it sits on top.
    for (const r of visible().sort((a, b) => (a.id === state.selected) - (b.id === state.selected))) {
      const v = state.data[r.id]?.[state.metric], left = r.side === "left", on = r.id === state.selected;
      const x = (r.lon - MAP.west) * MAP.cos * MAP.k + (r.dx || 0), y = (MAP.north - r.lat) * MAP.k + (r.dy || 0);
      const g = svg("g", { class: "pin" + (on ? " on" : ""), transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})`,
        tabindex: 0, role: "button", "aria-pressed": on, "aria-label": `${r.name}: ${isNum(v) ? inches(v) : "no data"}`, "data-id": r.id },
        svg("circle", { r: 13, fill: "transparent" }), svg("circle", { r: 9.5, class: "halo" }),
        svg("circle", { r: 6.5, class: "dot " + bin(v, state.metric) }),
        svg("text", { x: left ? -12 : 12, y: 4, "text-anchor": left ? "end" : "start" }, r.name));
      addTip(g, isNum(v) ? inches(v) : "No data", r.name);
      g.addEventListener("click", () => select(r.id));
      g.addEventListener("keydown", e => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault(); select(r.id);
        document.querySelector(`.pin[data-id="${r.id}"]`).focus();
      });
      map.append(g);
    }
  }

  function renderDetail() {
    const r = RESORTS.find(x => x.id === state.selected), d = state.data[r.id];
    const link = (text, href) => el("a", { textContent: text, href, target: "_blank", rel: "noopener" });
    const stat = (label, value, note) => el("div", {}, el("dt", { textContent: label }), el("dd", {}, value, el("small", { textContent: note || "" })));
    const kids = [
      el("div", { className: "top" },
        el("div", {}, el("h2", { textContent: r.name }), el("div", { className: "sub", textContent: `${r.town}, ${r.state}` })),
        el("div", { className: "links" }, link("Resort site", r.url), link("Weather Service forecast", `https://forecast.weather.gov/MapClick.php?lat=${r.lat}&lon=${r.lon}`)))
    ];
    if (!d) kids.push(el("p", { className: "sub", textContent: "No conditions loaded yet." }));
    else {
      kids.push(el("dl", { className: "stats" },
        stat("Now", deg(d.temp), [d.sky, isNum(d.wind) ? `wind ${Math.round(d.wind)} mph` : ""].filter(Boolean).join(", ")),
        stat("Past 24 hours", inches(d.past), "new snow"), stat("On ground", inches(d.ground), "natural snow"), stat("Next 3 days", inches(d.next), "new snow")));
      const max = Math.max(3, ...d.days.map(x => x.snow || 0));
      kids.push(el("h2", { textContent: "Daily snowfall and high / low" }), el("div", { className: "days" }, ...d.days.map((x, n) => {
        const day = n === 0 ? "Today" : new Date(x.date + "T12:00").toLocaleDateString("en-US", { weekday: "short" });
        const bar = el("div", { className: "bar" });
        bar.style.height = (isNum(x.snow) && x.snow >= 0.05 ? Math.max(2, x.snow / max * 70) : 0) + "px";
        const node = el("div", { className: "day", tabIndex: 0 }, el("div", { className: "plot" }, inches(x.snow), bar),
          el("div", { textContent: day }), el("div", { textContent: `${deg(x.hi)} / ${deg(x.lo)}` }));
        addTip(node, `${inches(x.snow)} snow`, `${day}: ${x.sky || "no sky data"}, high ${deg(x.hi)}, low ${deg(x.lo)}`);
        return node;
      })));
    }
    $("detail").replaceChildren(...kids);
  }

  function renderTable() {
    const val = r => state.data[r.id]?.[state.metric] ?? -1;
    $("rows").replaceChildren(...visible().sort((a, b) => val(b) - val(a)).map(r => {
      const d = state.data[r.id] || {}, b = el("button", { type: "button", textContent: r.name });
      b.addEventListener("click", () => { select(r.id); $("detail").scrollIntoView({ block: "nearest" }); });
      return el("tr", { className: r.id === state.selected ? "on" : "" }, el("th", { scope: "row" }, b),
        ...[deg(d.temp), inches(d.past), inches(d.ground), inches(d.next)].map(t => el("td", { textContent: t })));
    }));
  }

  function render() { hideTip(); renderMap(); renderDetail(); renderTable(); }

  $("metric").addEventListener("change", e => { state.metric = e.target.value; render(); });
  $("region").addEventListener("change", e => {
    state.region = e.target.value;
    if (!visible().some(r => r.id === state.selected)) state.selected = visible()[0].id;
    render();
  });
  $("refresh").addEventListener("click", load);
  state.region = $("region").value; state.metric = $("metric").value;   // browsers restore form values on reload
  if (!visible().some(r => r.id === state.selected)) state.selected = visible()[0].id;
  render();
  load();
})();
