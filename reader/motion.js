const detailOrigins = new WeakMap();
const detailAnimations = new WeakMap();
let pendingDetailOrigin = null;
let dockFrame = 0;
let dockMagnificationActive = false;
let dockAudioContext = null;
let dockNoiseBuffer = null;
let lastDockSoundAt = 0;

function prefersReducedMotion() {
  return (
    document.documentElement.dataset.reduceMotion === "true" ||
    (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false)
  );
}

function playDockTap() {
  if (window.localStorage?.getItem("margin_ui_sound_enabled_v1") === "false") return;
  const storedVolume = window.localStorage?.getItem("margin_ui_sound_volume_v1");
  const savedVolume =
    storedVolume === null || storedVolume === "" ? Number.NaN : Number(storedVolume);
  const volume = Number.isFinite(savedVolume)
    ? Math.max(0, Math.min(1, savedVolume))
    : 0.8;
  if (volume <= 0) return;
  const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextCtor) return;

  const now = performance.now();
  if (now - lastDockSoundAt < 80) return;
  lastDockSoundAt = now;

  dockAudioContext ??= new AudioContextCtor({ latencyHint: "interactive" });
  const context = dockAudioContext;

  const scheduleTap = () => {
    const start = context.currentTime + 0.003;
    const output = context.createGain();
    output.gain.value = 0.74 * volume;
    output.connect(context.destination);

    if (!dockNoiseBuffer) {
      const length = Math.max(1, Math.floor(context.sampleRate * 0.035));
      dockNoiseBuffer = context.createBuffer(1, length, context.sampleRate);
      const samples = dockNoiseBuffer.getChannelData(0);
      for (let index = 0; index < length; index += 1) {
        const decay = 1 - index / length;
        samples[index] = (Math.random() * 2 - 1) * decay * decay;
      }
    }

    const noise = context.createBufferSource();
    const noiseFilter = context.createBiquadFilter();
    const noiseGain = context.createGain();
    noise.buffer = dockNoiseBuffer;
    noiseFilter.type = "bandpass";
    noiseFilter.frequency.value = 1650;
    noiseFilter.Q.value = 0.85;
    noiseGain.gain.setValueAtTime(0.014, start);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.038);
    noise.connect(noiseFilter).connect(noiseGain).connect(output);
    noise.start(start);
    noise.stop(start + 0.04);

    const body = context.createOscillator();
    const bodyGain = context.createGain();
    body.type = "triangle";
    body.frequency.setValueAtTime(245, start);
    body.frequency.exponentialRampToValueAtTime(168, start + 0.065);
    bodyGain.gain.setValueAtTime(0.0001, start);
    bodyGain.gain.exponentialRampToValueAtTime(0.021, start + 0.003);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.084);
    body.connect(bodyGain).connect(output);
    body.start(start);
    body.stop(start + 0.09);

    const edge = context.createOscillator();
    const edgeGain = context.createGain();
    edge.type = "sine";
    edge.frequency.setValueAtTime(780, start);
    edge.frequency.exponentialRampToValueAtTime(590, start + 0.026);
    edgeGain.gain.setValueAtTime(0.0001, start);
    edgeGain.gain.exponentialRampToValueAtTime(0.0055, start + 0.002);
    edgeGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.034);
    edge.connect(edgeGain).connect(output);
    edge.start(start);
    edge.stop(start + 0.04);
  };

  if (context.state === "suspended") {
    context.resume().then(scheduleTap).catch(() => {});
    return;
  }
  scheduleTap();
}

export function playQuizCorrectSound() {
  if (window.localStorage?.getItem("margin_ui_sound_enabled_v1") === "false") return;
  const storedVolume = window.localStorage?.getItem("margin_ui_sound_volume_v1");
  const savedVolume =
    storedVolume === null || storedVolume === "" ? Number.NaN : Number(storedVolume);
  const volume = Number.isFinite(savedVolume)
    ? Math.max(0, Math.min(1, savedVolume))
    : 0.8;
  if (volume <= 0) return;
  const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextCtor) return;

  dockAudioContext ??= new AudioContextCtor({ latencyHint: "interactive" });
  const context = dockAudioContext;
  const scheduleDing = () => {
    const start = context.currentTime + 0.004;
    const output = context.createGain();
    output.gain.value = 0.62 * volume;
    output.connect(context.destination);

    [
      { frequency: 1046.5, gain: 0.12, duration: 0.68 },
      { frequency: 2093, gain: 0.035, duration: 0.42 },
      { frequency: 1568, gain: 0.022, duration: 0.5 },
    ].forEach(({ frequency, gain, duration }) => {
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, start);
      envelope.gain.setValueAtTime(0.0001, start);
      envelope.gain.exponentialRampToValueAtTime(gain, start + 0.012);
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(envelope).connect(output);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.02);
    });
  };

  if (context.state === "suspended") {
    context.resume().then(scheduleDing).catch(() => {});
    return;
  }
  scheduleDing();
}

function plainRect(rect) {
  return {
    x: rect.x,
    y: rect.y,
    width: rect.width,
    height: rect.height,
    left: rect.left,
    top: rect.top,
    right: rect.right,
    bottom: rect.bottom,
  };
}

function centerOf(rect) {
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
  };
}

function visibleRect(rect) {
  if (!rect || rect.width < 1 || rect.height < 1) return null;
  return plainRect(rect);
}

export function rememberDetailOrigin(trigger) {
  const element = trigger?.closest?.("button, a, form, .explore-search") || trigger;
  const rect = visibleRect(element?.getBoundingClientRect?.());
  if (!rect) return null;
  pendingDetailOrigin = {
    rect,
    label: element?.getAttribute?.("aria-label") || element?.textContent?.trim()?.slice(0, 40) || "",
  };
  return pendingDetailOrigin;
}

function takeDetailOrigin() {
  const origin = pendingDetailOrigin;
  pendingDetailOrigin = null;
  return origin;
}

function fallbackDetailOrigin(target) {
  const fallback =
    target.id === "dictionary-panel"
      ? document.querySelector('[data-action="toggle-dict"]')
      : document.querySelector('[data-action="open-current-analysis"]');
  const rect = visibleRect(fallback?.getBoundingClientRect?.());
  return rect ? { rect } : null;
}

function cancelDetailAnimation(target) {
  const animation = detailAnimations.get(target);
  if (!animation) return;
  try {
    animation.cancel();
  } catch {
    // Animations can already be finished when a close follows a fast open.
  }
  detailAnimations.delete(target);
}

export function expandDetail(target, origin = null) {
  if (!target) return;
  cancelDetailAnimation(target);
  const source = origin || takeDetailOrigin();
  if (source?.rect) detailOrigins.set(target, source);
  if (prefersReducedMotion() || !source?.rect) return;

  const targetRect = target.getBoundingClientRect();
  if (targetRect.width < 1 || targetRect.height < 1) return;
  const sourceRect = visibleRect(source.rect);
  if (!sourceRect) return;

  const sourceCenter = centerOf(sourceRect);
  const targetCenter = centerOf(targetRect);
  const translateX = sourceCenter.x - targetCenter.x;
  const translateY = sourceCenter.y - targetCenter.y;
  const panelLike = target.id === "dictionary-panel";
  const scaleX = Math.max(
    panelLike ? 0.72 : 0.025,
    Math.min(1, sourceRect.width / targetRect.width),
  );
  const scaleY = Math.max(
    panelLike ? 0.2 : 0.018,
    Math.min(1, sourceRect.height / targetRect.height),
  );

  target.classList.add("is-detail-expanding");
  const animation = target.animate(
    [
      {
        opacity: 0.28,
        filter: "blur(10px) saturate(0.86)",
        transform: `translate3d(${translateX}px, ${translateY}px, 0) scale(${scaleX}, ${scaleY})`,
        borderRadius: "28px",
      },
      {
        opacity: 1,
        offset: 0.78,
        filter: "blur(0) saturate(1)",
        transform: "translate3d(0, 0, 0) scale(1.014, 0.988)",
        borderRadius: "16px",
      },
      {
        opacity: 1,
        filter: "blur(0) saturate(1)",
        transform: "translate3d(0, 0, 0) scale(1)",
        borderRadius: "0px",
      },
    ],
    {
      duration: 460,
      easing: "cubic-bezier(0.2, 0.92, 0.22, 1)",
    },
  );
  detailAnimations.set(target, animation);
  animation.finished
    .catch(() => {})
    .finally(() => {
      if (detailAnimations.get(target) === animation) detailAnimations.delete(target);
      target.classList.remove("is-detail-expanding");
    });
}

export function retractDetail(target, onClosed) {
  if (!target) {
    onClosed?.();
    return false;
  }
  cancelDetailAnimation(target);
  const origin = detailOrigins.get(target) || fallbackDetailOrigin(target);
  const targetStyles = getComputedStyle(target);
  const targetIsHidden =
    target.hidden || targetStyles.display === "none" || targetStyles.visibility === "hidden";
  if (prefersReducedMotion() || !origin?.rect || targetIsHidden) {
    onClosed?.();
    return false;
  }

  const targetRect = target.getBoundingClientRect();
  const sourceRect = visibleRect(origin.rect);
  if (targetRect.width < 1 || targetRect.height < 1 || !sourceRect) {
    onClosed?.();
    return false;
  }

  const sourceCenter = centerOf(sourceRect);
  const targetCenter = centerOf(targetRect);
  const translateX = sourceCenter.x - targetCenter.x;
  const translateY = sourceCenter.y - targetCenter.y;
  const panelLike = target.id === "dictionary-panel";
  const rawScaleX = Math.max(0.025, Math.min(1, sourceRect.width / targetRect.width));
  const rawScaleY = Math.max(0.018, Math.min(1, sourceRect.height / targetRect.height));
  const scaleX = panelLike ? Math.max(0.32, rawScaleX) : rawScaleX;
  const scaleY = panelLike ? Math.max(0.76, rawScaleY) : rawScaleY;

  target.classList.add("is-detail-retracting");
  const animation = target.animate(
    [
      {
        opacity: 1,
        filter: "blur(0) saturate(1)",
        transform: "translate3d(0, 0, 0) scale(1)",
        borderRadius: "0px",
      },
      {
        opacity: 1,
        offset: 0.16,
        filter: "blur(0) saturate(1)",
        transform: "translate3d(0, 0, 0) scale(1.012, 0.988)",
        borderRadius: "12px",
      },
      {
        opacity: 0.88,
        offset: 0.62,
        filter: "blur(1.5px) saturate(0.98)",
        transform: `translate3d(${translateX * 0.72}px, ${translateY * 0.72}px, 0) scale(${scaleX * 1.04}, ${scaleY * 1.025})`,
        borderRadius: "20px",
      },
      {
        opacity: 0.32,
        offset: 0.84,
        filter: "blur(3px) saturate(0.94)",
        transform: `translate3d(${translateX * 0.94}px, ${translateY * 0.94}px, 0) scale(${scaleX * 0.96}, ${scaleY * 0.98})`,
        borderRadius: "24px",
      },
      {
        opacity: 0.06,
        filter: "blur(5px) saturate(0.9)",
        transform: `translate3d(${translateX}px, ${translateY}px, 0) scale(${scaleX}, ${scaleY})`,
        borderRadius: "26px",
      },
    ],
    {
      duration: 440,
      easing: "cubic-bezier(0.22, 0.8, 0.24, 1)",
      fill: "forwards",
    },
  );
  detailAnimations.set(target, animation);
  animation.finished
    .catch(() => {})
    .finally(() => {
      const stillCurrent = detailAnimations.get(target) === animation;
      if (stillCurrent) detailAnimations.delete(target);
      target.classList.remove("is-detail-retracting");
      if (stillCurrent) onClosed?.();
      animation.cancel();
    });
  return true;
}

/* ---- 玻璃胶囊滑块：主导航、筛选按钮、登录切换共用同一套物理 ---- */

const capsuleGlides = new WeakMap();
const capsuleHandoffs = new Map();

function capsuleBorder(host) {
  const styles = getComputedStyle(host);
  return {
    left: Number.parseFloat(styles.borderLeftWidth) || 0,
    top: Number.parseFloat(styles.borderTopWidth) || 0,
  };
}

function capsuleMetrics(group, control) {
  const groupRect = group.getBoundingClientRect();
  const controlRect = control.getBoundingClientRect();
  const border = capsuleBorder(group);
  return {
    left: controlRect.left - groupRect.left - border.left,
    top: controlRect.top - groupRect.top - border.top,
    width: controlRect.width,
    height: controlRect.height,
  };
}

function currentCapsuleMetrics(group, capsule) {
  return capsuleMetrics(group, capsule);
}

function setCapsuleMetrics(capsule, metrics) {
  capsule.style.left = `${metrics.left}px`;
  capsule.style.top = `${metrics.top}px`;
  capsule.style.width = `${metrics.width}px`;
  capsule.style.height = `${metrics.height}px`;
}

function cancelCapsuleGlide(capsule) {
  const glide = capsuleGlides.get(capsule);
  if (glide) {
    try {
      glide.cancel();
    } catch {
      // 动画可能已经结束并被浏览器回收。
    }
    capsuleGlides.delete(capsule);
  }
  capsule.classList.remove("is-gliding");
}

/**
 * 胶囊滑动：先沿移动方向拉长，越过目标后弹性回收。
 */
function glideCapsule(capsule, start, end, options = {}) {
  const {
    duration = 540,
    minStretch = 7,
    stretchRatio = 0.15,
    stretchLimit = 26,
  } = options;
  const deltaX = end.left - start.left;
  const deltaY = end.top - start.top;
  cancelCapsuleGlide(capsule);
  if (Math.abs(deltaX) < 1.5 && Math.abs(deltaY) < 1.5) {
    setCapsuleMetrics(capsule, end);
    return null;
  }
  const direction = Math.sign(deltaX) || 1;
  const stretch = Math.min(stretchLimit, minStretch + Math.abs(deltaX) * stretchRatio);
  const overshoot = Math.min(9, 2.4 + Math.abs(deltaX) * 0.04);
  const peakWidth = Math.max(start.width, end.width) + stretch;
  const peakLeft = start.left + deltaX * 0.56 - direction * stretch * 0.5;
  const squeezedHeight = Math.max(16, Math.min(start.height, end.height) * 0.94);
  const px = (value) => `${value.toFixed(2)}px`;
  const frames = [
    {
      left: px(start.left),
      top: px(start.top),
      width: px(start.width),
      height: px(start.height),
      easing: "cubic-bezier(0.36, 0, 0.86, 0.5)",
    },
    {
      left: px(peakLeft),
      top: px(start.top + deltaY * 0.55),
      width: px(peakWidth),
      height: px(squeezedHeight),
      offset: 0.4,
      easing: "cubic-bezier(0.12, 0.62, 0.22, 1)",
    },
    {
      left: px(end.left + direction * overshoot),
      top: px(end.top),
      width: px(Math.max(18, end.width - 2)),
      height: px(end.height),
      offset: 0.68,
      easing: "ease-out",
    },
    {
      left: px(end.left - direction * overshoot * 0.36),
      top: px(end.top),
      width: px(end.width + 2.6),
      height: px(end.height),
      offset: 0.84,
      easing: "ease-in-out",
    },
    {
      left: px(end.left + direction * overshoot * 0.12),
      top: px(end.top),
      width: px(end.width),
      height: px(end.height),
      offset: 0.93,
      easing: "ease-in-out",
    },
    {
      left: px(end.left),
      top: px(end.top),
      width: px(end.width),
      height: px(end.height),
    },
  ];
  capsule.classList.add("is-gliding");
  const glide = capsule.animate(frames, { duration, easing: "linear", fill: "none" });
  capsuleGlides.set(capsule, glide);
  glide.finished
    .catch(() => {})
    .finally(() => {
      if (capsuleGlides.get(capsule) !== glide) return;
      capsuleGlides.delete(capsule);
      capsule.classList.remove("is-gliding");
    });
  return glide;
}

const CAPSULE_VARIANTS = {
  filters: {
    capsuleClass: "filter-glass-capsule",
    hostClass: "glass-filter-options",
    activeSelector: ".explore-filter-chip.is-active",
    glide: { duration: 520, minStretch: 8, stretchRatio: 0.16, stretchLimit: 30 },
  },
  tabs: {
    capsuleClass: "tab-glass-capsule",
    hostClass: "glass-tab-host",
    activeSelector: "button.is-active",
    glide: { duration: 460, minStretch: 4, stretchRatio: 0.12, stretchLimit: 16 },
  },
};

function variantFor(group) {
  return group.classList.contains("glass-tab-options")
    ? CAPSULE_VARIANTS.tabs
    : CAPSULE_VARIANTS.filters;
}

function ensureCapsule(group, variant) {
  let capsule = group.querySelector(`:scope > .${variant.capsuleClass}`);
  if (!capsule) {
    capsule = document.createElement("span");
    capsule.className = variant.capsuleClass;
    capsule.setAttribute("aria-hidden", "true");
    group.prepend(capsule);
  }
  group.classList.add(variant.hostClass);
  return capsule;
}

export function syncGlassFilterCapsules(root = document) {
  root.querySelectorAll(".explore-filter-options, .glass-tab-options").forEach((group) => {
    const variant = variantFor(group);
    const capsule = ensureCapsule(group, variant);
    const active = group.querySelector(variant.activeSelector);
    if (!active || !active.getClientRects().length) {
      capsule.hidden = true;
      return;
    }
    capsule.hidden = false;
    const target = capsuleMetrics(group, active);
    const key = group.dataset.capsuleKey || "";
    const handoff = key ? capsuleHandoffs.get(key) : null;
    if (handoff) {
      capsuleHandoffs.delete(key);
      group.dataset.capsuleReady = "true";
      setCapsuleMetrics(capsule, target);
      if (performance.now() - handoff.at < 1500) {
        const start = { left: handoff.left, top: handoff.top, width: handoff.width, height: handoff.height };
        if (!prefersReducedMotion()) glideCapsule(capsule, start, target, variant.glide);
        return;
      }
    }
    const wasReady = group.dataset.capsuleReady === "true";
    if (!wasReady) {
      cancelCapsuleGlide(capsule);
      capsule.classList.add("no-transition");
      setCapsuleMetrics(capsule, target);
      group.dataset.capsuleReady = "true";
      requestAnimationFrame(() => capsule.classList.remove("no-transition"));
      return;
    }
    setCapsuleMetrics(capsule, target);
  });
}

export function animateGlassFilterSelection(control) {
  const group = control?.closest?.(".explore-filter-options, .glass-tab-options");
  if (!group) return null;
  const variant = variantFor(group);
  const capsule = ensureCapsule(group, variant);
  const target = capsuleMetrics(group, control);
  capsule.hidden = false;
  group.dataset.capsuleReady = "true";
  if (prefersReducedMotion()) {
    cancelCapsuleGlide(capsule);
    setCapsuleMetrics(capsule, target);
    return null;
  }
  const key = group.dataset.capsuleKey || "";
  if (key) {
    capsuleHandoffs.set(key, { ...currentCapsuleMetrics(group, capsule), at: performance.now() });
  }
  const start = currentCapsuleMetrics(group, capsule);
  setCapsuleMetrics(capsule, target);
  return glideCapsule(capsule, start, target, variant.glide);
}

/* ---- 底部主导航的胶囊 ---- */

function dockCapsuleMetrics(active) {
  const insetX = 2;
  const insetY = 6;
  return {
    left: active.offsetLeft + insetX,
    top: active.offsetTop + insetY,
    width: Math.max(20, active.offsetWidth - insetX * 2),
    height: Math.max(20, active.offsetHeight - insetY * 2),
  };
}

export function syncDockActive(options = {}) {
  const dock = document.querySelector("#app-dock");
  if (!dock) return;
  let capsule = dock.querySelector(".dock-active");
  if (!capsule) {
    capsule = document.createElement("span");
    capsule.className = "dock-active";
    capsule.setAttribute("aria-hidden", "true");
    dock.prepend(capsule);
  }
  const active = dock.querySelector(".app-dock-link.is-active");
  dock.querySelectorAll(".app-dock-link").forEach((item) => {
    if (item === active) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  });
  if (!active) {
    dock.classList.remove("has-active");
    capsule.hidden = true;
    return;
  }
  capsule.hidden = false;
  dock.classList.add("has-active");
  const target = dockCapsuleMetrics(active);
  const firstPaint = dock.dataset.ready !== "true";
  if (firstPaint || options.instant || prefersReducedMotion()) {
    cancelCapsuleGlide(capsule);
    capsule.classList.add("no-transition");
    setCapsuleMetrics(capsule, target);
    requestAnimationFrame(() => capsule.classList.remove("no-transition"));
  } else {
    const start = currentCapsuleMetrics(dock, capsule);
    setCapsuleMetrics(capsule, target);
    glideCapsule(capsule, start, target, {
      duration: 560,
      minStretch: 7,
      stretchRatio: 0.17,
      stretchLimit: 28,
    });
  }
  dock.dataset.ready = "true";
  dock.dataset.activeNav = active.dataset.nav || "";
}

function resetDockMagnification(items) {
  if (!dockFrame && !dockMagnificationActive) return;
  cancelAnimationFrame(dockFrame);
  dockFrame = 0;
  dockMagnificationActive = false;
  items.forEach((item) => {
    item.style.setProperty("--dock-scale", "1");
    item.style.setProperty("--dock-lift", "0");
  });
}

function initDock() {
  const dock = document.querySelector("#app-dock");
  if (!dock) return;
  const items = [...dock.querySelectorAll(".app-dock-link")];
  const centers = [];
  let pointerInside = false;

  const measure = () => {
    centers.length = 0;
    items.forEach((item) => {
      centers.push(item.offsetLeft + item.offsetWidth / 2);
    });
    syncDockActive({ instant: true });
  };

  const magnify = (clientX) => {
    const dockRect = dock.getBoundingClientRect();
    const pointerX = clientX - dockRect.left;
    dockMagnificationActive = true;
    items.forEach((item, index) => {
      const distance = Math.abs(pointerX - centers[index]);
      const influence = Math.exp(-((distance / 82) ** 2));
      item.style.setProperty("--dock-scale", (1 + influence * 0.28).toFixed(3));
      item.style.setProperty("--dock-lift", (influence * 9).toFixed(2));
    });
  };

  dock.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || prefersReducedMotion()) return;
    pointerInside = true;
    cancelAnimationFrame(dockFrame);
    dockFrame = requestAnimationFrame(() => magnify(event.clientX));
  });
  dock.addEventListener("pointerenter", () => {
    pointerInside = true;
  });
  const resetDock = () => {
    pointerInside = false;
    resetDockMagnification(items);
  };
  dock.addEventListener("pointerleave", resetDock);
  dock.addEventListener("pointercancel", resetDock);
  dock.addEventListener("blur", resetDock);
  document.addEventListener(
    "pointermove",
    (event) => {
      if (pointerInside || dock.contains(event.target)) return;
      resetDockMagnification(items);
    },
    { passive: true },
  );
  window.addEventListener("scroll", resetDock, { passive: true });
  window.addEventListener("blur", resetDock);
  dock.querySelectorAll(".app-dock-link").forEach((item) => {
    item.addEventListener("focus", () => {
      dockMagnificationActive = true;
      items.forEach((candidate) => {
        const distance = Math.abs(candidate.offsetLeft - item.offsetLeft);
        const influence = Math.exp(-((distance / 92) ** 2));
        candidate.style.setProperty("--dock-scale", (1 + influence * 0.2).toFixed(3));
        candidate.style.setProperty("--dock-lift", (influence * 6).toFixed(2));
      });
    });
    item.addEventListener("click", () => {
      playDockTap();
      resetDock();
      if (!item.matches(":focus-visible")) item.blur();
    });
  });
  window.addEventListener("resize", measure, { passive: true });
  measure();
}

function initGlassTabs() {
  document.addEventListener("click", (event) => {
    const control = event.target?.closest?.(".glass-tab-options > button");
    if (!control) return;
    requestAnimationFrame(() => animateGlassFilterSelection(control));
  });
  document.addEventListener(
    "toggle",
    (event) => {
      if (event.target?.open) syncGlassFilterCapsules(event.target);
    },
    true,
  );
}

function initReaderToolsDrawer() {
  const closeDrawer = () => {
    const drawer = document.querySelector(".reader-tools-drawer");
    const toggle = document.querySelector('[data-action="toggle-reader-tools"]');
    if (!drawer || drawer.hidden) return;
    drawer.hidden = true;
    toggle?.setAttribute("aria-expanded", "false");
  };

  document.addEventListener("click", (event) => {
    const toggle = event.target?.closest?.('[data-action="toggle-reader-tools"]');
    if (toggle) {
      const tools = toggle.closest(".reader-tools");
      const drawer = tools?.querySelector(".reader-tools-drawer");
      if (!drawer) return;
      const opening = drawer.hidden;
      drawer.hidden = !opening;
      toggle.setAttribute("aria-expanded", String(opening));
      if (opening) {
        drawer.querySelector("button, select, input")?.focus({ preventScroll: true });
      }
      return;
    }
    if (!event.target?.closest?.(".reader-tools")) closeDrawer();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeDrawer();
  });
}

export function initMotionSurfaces() {
  initDock();
  syncGlassFilterCapsules();
  initGlassTabs();
  initReaderToolsDrawer();
}
