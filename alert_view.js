/*
 * The alert screen, drawn in HTML at a Watch's real size: a port of the lab app's PhoneAlertView, WatchAlertBody and
 * WatchClock (03_SoundGuard_Research/iPhone/AlertSize.swift). Every size is the app's number in Watch points times one
 * scale s (CSS px per Watch point):
 *   content insets (WatchModel.contentInsets): top 38/215 h, sides 2/176 w, bottom 30/215 h; 4 pt side padding;
 *   VStack spacing 4; header HAZARD 17 pt heavy, white on red (0.84, 0, 0.08), 3 pt padding, radius 8, shrinks to 0.6;
 *   white panel, radius 9 (2 pt dark outline on the light appearance), min height 60:
 *     text: the five alarms' name (12 k pt bold, at least 10 pt) / 90 k rule / meaning (21 k pt heavy) stacked on
 *           each other, k the first of 1, .88, .76, .66, .56, .48 at which all five fit (then name minimum 0), 6 pt padding;
 *     pictogram: the symbol, scaled to fit, 9 pt padding;
 *   direction: words 16, 14, 12 or 10 pt heavy (the first that fits the width), in the direction colour; or the
 *     direction sign 38 pt high;
 *   voice: only a speaker symbol (54 pt);
 *   clock at the top right (17 pt x w/198, medium); the Watch outline (1 px, gray 0.3, radius 38 or 44).
 * Used by app.js (the test) and tools/render_alert.html (the pictures in ../common/stimuli).
 */
(function (root) {
  "use strict";

  const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro", "Helvetica Neue", "Segoe UI", Roboto, ' +
    '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans", "Noto Sans CJK SC", Arial, sans-serif';
  const LINE = 1.19;          // SF's line height (ascender + descender) per point of font size
  const HEADER_RED = "rgb(214, 0, 20)";
  const PANEL_INK = "rgb(18, 18, 18)";          // Color(white: 0.07)
  const TEXT_SCALES = [[1.0, 10], [0.88, 10], [0.76, 10], [0.66, 10], [0.56, 10], [0.48, 10],
                       [0.76, 0], [0.66, 0], [0.56, 0], [0.48, 0]];
  const DIRECTION_SIZES = [16, 14, 12, 10];

  function directionColor(key, light) {
    if (key === "toward") return light ? "rgb(214, 0, 20)" : "rgb(255, 59, 48)";
    if (key === "away") return light ? "rgb(107, 107, 112)" : "rgb(143, 143, 143)";
    return light ? "rgb(201, 51, 0)" : "rgb(255, 158, 10)";
  }

  function el(tag, style, text) {
    const e = document.createElement(tag);
    if (style) Object.assign(e.style, style);
    if (text != null) e.textContent = text;
    return e;
  }

  /** The speaker symbol (the app shows SF Symbol speaker.wave.3.fill; this is a drawn stand-in of the same shape). */
  function speakerSVG(color, height) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 150 100");
    svg.setAttribute("width", String(height * 1.5));
    svg.setAttribute("height", String(height));
    svg.setAttribute("aria-hidden", "true");
    const body = document.createElementNS(ns, "path");
    body.setAttribute("d", "M6 34 Q6 30 10 30 L28 30 L54 8 Q60 4 60 12 L60 88 Q60 96 54 92 L28 70 L10 70 Q6 70 6 66 Z");
    body.setAttribute("fill", color);
    svg.appendChild(body);
    [[78, 18], [98, 32], [118, 46]].forEach(([x, r]) => {
      const p = document.createElementNS(ns, "path");
      const dy = r * 1.05;
      p.setAttribute("d", `M${x} ${50 - dy} Q${x + r * 0.62} 50 ${x} ${50 + dy}`);
      p.setAttribute("fill", "none");
      p.setAttribute("stroke", color);
      p.setAttribute("stroke-width", "8.5");
      p.setAttribute("stroke-linecap", "round");
      svg.appendChild(p);
    });
    return svg;
  }

  /** Hours and minutes as the Watch shows them: the 12- or 24-hour setting, no AM/PM. */
  function clockText(date) {
    let hour12 = true;
    try {
      hour12 = new Intl.DateTimeFormat(undefined, { hour: "numeric" }).resolvedOptions().hour12 !== false;
    } catch (e) { /* default 12 h */ }
    const h = date.getHours();
    const m = String(date.getMinutes()).padStart(2, "0");
    return hour12 ? `${(h % 12) || 12}:${m}` : `${String(h).padStart(2, "0")}:${m}`;
  }

  /**
   * Draw one alert into `host` (emptied first). opts:
   *   format: "text" | "pictogram" | "voice" (the screen; text_voice draws text, pictogram_voice pictogram)
   *   words: {header, names[5], meanings[5], hazardIndex, directionKey (toward|away|same), directionWords}
   *   symbol, directionImage: image URLs (pictogram)
   *   model: {points: [w, h], ppi_points, raw}; s: CSS px per Watch point
   *   theme: "dark" | "light"; clock: true (live), a fixed string, or false; outline: bool
   * Returns the watch frame element. The host must be in the document (sizes are measured).
   */
  function render(host, opts) {
    const light = opts.theme === "light";
    const ink = light ? PANEL_INK : "#ffffff";
    const bg = light ? "#ffffff" : "#000000";
    const [w, h] = opts.model.points;
    const s = opts.s;
    host.textContent = "";

    const frame = el("div", {
      position: "relative", width: `${w * s}px`, height: `${h * s}px`, background: bg, overflow: "hidden",
      fontFamily: FONT, flex: "0 0 auto", boxSizing: "border-box",
      WebkitFontSmoothing: "antialiased",
    });
    frame.className = "watch-frame";
    host.appendChild(frame);

    const inset = { top: 38 * h / 215, side: 2 * w / 176, bottom: 30 * h / 215 };
    const content = el("div", {
      position: "absolute", left: `${inset.side * s}px`, right: `${inset.side * s}px`, top: `${inset.top * s}px`,
      bottom: `${inset.bottom * s}px`, display: "flex", flexDirection: "column", boxSizing: "border-box",
    });
    frame.appendChild(content);

    const screen = opts.format === "text_voice" ? "text" : opts.format === "pictogram_voice" ? "pictogram" : opts.format;

    if (screen === "voice") {
      const box = el("div", { flex: "1 1 auto", display: "flex", alignItems: "center", justifyContent: "center" });
      // the SF symbol at 54 pt is about 0.78 x 54 tall; the drawing keeps that height
      box.appendChild(speakerSVG(ink, 54 * 0.78 * s));
      content.appendChild(box);
    } else {
      const body = el("div", {
        flex: "1 1 auto", display: "flex", flexDirection: "column", gap: `${4 * s}px`, padding: `0 ${4 * s}px`,
        minHeight: "0", boxSizing: "border-box",
      });
      content.appendChild(body);
      // header
      const header = el("div", {
        flex: "0 0 auto", background: HEADER_RED, color: "#ffffff", borderRadius: `${8 * s}px`,
        padding: `${3 * s}px 0`, textAlign: "center", whiteSpace: "nowrap", overflow: "hidden",
      });
      const headerText = el("span", {
        fontSize: `${17 * s}px`, fontWeight: "800", lineHeight: String(LINE), display: "inline-block",
      }, opts.words.header);
      header.appendChild(headerText);
      body.appendChild(header);
      // panel
      const panel = el("div", {
        flex: "1 1 auto", minHeight: `${60 * s}px`, background: "#ffffff", borderRadius: `${9 * s}px`,
        position: "relative", display: "flex", alignItems: "center", justifyContent: "center",
        boxSizing: "border-box", overflow: "hidden",
        // light: a 2 pt dark outline centred on the panel edge, as SwiftUI's .stroke(lineWidth: 2)
        boxShadow: light ? `0 0 0 ${s}px ${PANEL_INK}, inset 0 0 0 ${s}px ${PANEL_INK}` : "none",
      });
      body.appendChild(panel);
      // direction
      const dirRow = el("div", { flex: "0 0 auto", display: "flex", justifyContent: "center" });
      body.appendChild(dirRow);
      let dirText = null;
      let picto = null;
      if (screen === "pictogram") {
        const img = el("img", { height: `${38 * s}px`, width: "auto", maxWidth: "100%", objectFit: "contain",
                                display: "block" });
        img.alt = "";
        img.src = opts.directionImage;
        dirRow.appendChild(img);
        // since Dec 2, 2026: the alarm's name above the picture, exactly as the text alert's first line (bold, a rule
        // under it), at the size the text alert gives it (fitText below measures the hidden text panel); the five
        // names are laid on top of each other so every alarm has the same size. The picture fills the rest of the panel with
        // the text alert's 6 pt margins (each symbol file is cropped to its drawing, so every symbol fills that box).
        panel.style.flexDirection = "column";
        panel.style.justifyContent = "flex-start";
        panel.style.padding = `${6 * s}px ${6 * s}px 0`;
        const top = el("div", { flex: "0 0 auto", display: "flex", flexDirection: "column", alignItems: "center",
                                color: PANEL_INK, width: "100%" });
        const names = el("div", { display: "grid", textAlign: "center", justifyItems: "center" });
        const nameEls = opts.words.names.map((name, i) => {
          const n = el("div", { gridArea: "1 / 1", fontWeight: "700", whiteSpace: "pre", lineHeight: String(LINE),
                                visibility: i === opts.words.hazardIndex ? "visible" : "hidden" }, name);
          names.appendChild(n);
          return n;
        });
        const rule = el("div", { background: PANEL_INK, flex: "0 0 auto" });
        top.append(names, rule);
        panel.appendChild(top);
        const symBox = el("div", { flex: "1 1 auto", minHeight: "0", width: "100%", boxSizing: "border-box",
                                   padding: `0 0 ${6 * s}px`, display: "flex" });
        const sym = el("img", { flex: "1 1 auto", minWidth: "0", minHeight: "0", width: "100%", height: "100%",
                                objectFit: "contain", display: "block" });
        sym.alt = "";
        sym.src = opts.symbol;
        symBox.appendChild(sym);
        panel.appendChild(symBox);
        picto = { nameEls, rule };
      } else {
        dirText = el("div", {
          color: directionColor(opts.words.directionKey, light), fontWeight: "800", whiteSpace: "pre",
          textAlign: "center", lineHeight: String(LINE),
        }, opts.words.directionWords);
        dirRow.appendChild(dirText);
      }

      // fit the header (minimumScaleFactor 0.6)
      const hw = header.clientWidth;
      if (headerText.scrollWidth > hw && hw > 0) {
        const k = Math.max(0.6, hw / headerText.scrollWidth);
        headerText.style.fontSize = `${17 * s * k}px`;
      }
      // the direction words: the largest of 16, 14, 12, 10 pt that fits the width
      if (dirText) {
        const avail = dirRow.clientWidth;
        for (const size of DIRECTION_SIZES) {
          dirText.style.fontSize = `${size * s}px`;
          if (dirText.scrollWidth <= avail + 0.5) break;
        }
      }
      // the text panel: the five wordings on top of each other, the largest scale at which they all fit. The pictogram
      // measures the same text panel, hidden, and gives its name line the size the text alert would use.
      const fitText = (hidden) => {
        const stack = el("div", hidden
          ? { display: "grid", color: PANEL_INK, textAlign: "center", position: "absolute", visibility: "hidden",
              left: "0", top: "0" }
          : { display: "grid", color: PANEL_INK, textAlign: "center" });
        const items = opts.words.names.map((name, i) => {
          const item = el("div", {
            gridArea: "1 / 1", display: "flex", flexDirection: "column", alignItems: "center",
            justifyContent: "center", visibility: !hidden && i === opts.words.hazardIndex ? "visible" : "hidden",
          });
          const n = el("div", { fontWeight: "700", whiteSpace: "pre", lineHeight: String(LINE) }, name);
          const rule = el("div", { background: PANEL_INK, flex: "0 0 auto" });
          const mean = el("div", { fontWeight: "800", whiteSpace: "pre", lineHeight: String(LINE) },
                          opts.words.meanings[i]);
          item.append(n, rule, mean);
          stack.appendChild(item);
          return { item, n, rule, mean };
        });
        panel.appendChild(stack);
        const availW = panel.clientWidth - 12 * s;
        const availH = panel.clientHeight - 12 * s;
        let chosen = TEXT_SCALES[TEXT_SCALES.length - 1];
        for (const [k, nameMin] of TEXT_SCALES) {
          for (const it of items) {
            it.item.style.gap = `${4 * k * s}px`;
            it.n.style.fontSize = `${Math.max(nameMin, 12 * k) * s}px`;
            it.rule.style.width = `${90 * k * s}px`;
            it.rule.style.height = `${1 * s}px`;
            it.mean.style.fontSize = `${21 * k * s}px`;
          }
          const rect = stack.getBoundingClientRect();
          const sw = Math.max(rect.width, ...items.map((it) => Math.max(it.n.scrollWidth, it.mean.scrollWidth)));
          if (sw <= availW + 0.5 && rect.height <= availH + 0.5) { chosen = [k, nameMin]; break; }
        }
        if (hidden) stack.remove();
        return chosen;
      };
      if (screen === "text") fitText(false);
      if (picto) {
        const [k, nameMin] = fitText(true);
        for (const n of picto.nameEls) n.style.fontSize = `${Math.max(nameMin, 12 * k) * s}px`;
        picto.rule.style.width = `${90 * k * s}px`;
        picto.rule.style.height = `${1 * s}px`;
        picto.rule.style.margin = `${4 * k * s}px 0`;
      }
    }

    // the clock, top right
    if (opts.clock) {
      const k = w / 198;
      const size = 17 * k;
      const clock = el("div", {
        position: "absolute", right: `${14 * k * s}px`, top: `${(17.5 * h / 242 - 0.247 * size) * s}px`,
        fontSize: `${size * s}px`, fontWeight: "500", color: ink, lineHeight: String(LINE), whiteSpace: "nowrap",
        fontVariantNumeric: "tabular-nums",
      });
      clock.className = "watch-clock";
      const tick = () => { clock.textContent = typeof opts.clock === "string" ? opts.clock : clockText(new Date()); };
      tick();
      if (opts.clock === true) {
        const id = setInterval(() => { if (!clock.isConnected) clearInterval(id); else tick(); }, 1000);
      }
      frame.appendChild(clock);
    }
    if (opts.outline) {
      const r = (opts.model.raw === "ultra" || opts.model.raw === "ultra3") ? 44 : 38;
      frame.style.borderRadius = `${r * s}px`;
      frame.appendChild(el("div", {
        position: "absolute", inset: "0", borderRadius: `${r * s}px`, boxShadow: "inset 0 0 0 1px rgb(77, 77, 77)",
        pointerEvents: "none",
      }));
    }
    return frame;
  }

  /** The words of an alert from the app's texts (PhoneStudy.showAlert). T(key) gives a word in the language. */
  function words(T, hazards, hazard, directionRaw) {
    const key = { moving_toward: "toward", moving_away: "away", constant_distance: "same" }[directionRaw];
    return {
      header: T("watch.hazard"),
      names: hazards.map((x) => T(`hud.name.${x}`)),
      meanings: hazards.map((x) => T(`hud.hazard.${x}`)),
      hazardIndex: hazards.indexOf(hazard),
      directionKey: key,
      directionWords: T(`hud.direction.${key}`),
    };
  }

  /** Image URLs of the pictogram screen (hud_symbol_<hazard>, hud_direction_<source>_<dir>_<theme>). */
  function images(base, hazard, directionRaw, theme) {
    const key = { moving_toward: "toward", moving_away: "away", constant_distance: "same" }[directionRaw];
    const source = (hazard === "backup" || hazard === "shout") ? hazard : "intrusion";
    return {
      symbol: `${base}symbols/hud_symbol_${hazard}.svg`,
      directionImage: `${base}direction/hud_direction_${source}_${key}_${theme}.svg`,
    };
  }

  root.AlertView = { render, words, images, clockText, FONT };
})(window);
