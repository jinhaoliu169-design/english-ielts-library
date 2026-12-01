const SVG_NS = "http://www.w3.org/2000/svg";
const GRAPH_WIDTH = 460;
const GRAPH_HEIGHT = 286;

const STOP_WORDS = new Set(
  `
  a about above after again against all almost along already also although always am among an and another any
  anyone anything are around as at away be became because become been before being below between both but by
  can cannot could did do does doing done down during each either else enough even ever every few first for
  from further get gets getting give goes going had has have having he her here hers herself him himself his how
  however i if in into is it its itself just keep know last less let like made make many may me might more most
  much must my myself near need never new no nor not now of off often on once one only or other our ours ourselves
  out over own perhaps put rather really same say says see she should since so some something still such take than
  that the their theirs them themselves then there these they thing this those though through thus time to too
  toward under until up upon us use used using very via was way we well were what when where whether which while
  who why will with within without would year years you your yours yourself yourselves
  `.trim().split(/\s+/),
);

const GENERIC_TITLE_TERMS = new Set(
  `
  amid beyond challenge challenges change changes concern concerns crisis debate discovery first global historic
  home impact impacts issue issues life modern pressure pressures record reveal reveals risk risks rise rising
  spark sparks study top understanding win wins
  `.trim().split(/\s+/),
);

const DISPLAY_FORMS = new Map([
  ["ai", "AI"],
  ["fda", "FDA"],
  ["nasa", "NASA"],
  ["olympic", "Olympic"],
]);

function svgElement(tag, attributes = {}) {
  const element = document.createElementNS(SVG_NS, tag);
  Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, String(value)));
  return element;
}

function normalizedWord(word) {
  return String(word || "")
    .toLowerCase()
    .replace(/[’]/g, "'")
    .replace(/'s$/, "")
    .replace(/^-+|-+$/g, "");
}

function displayWord(word) {
  if (DISPLAY_FORMS.has(word)) return DISPLAY_FORMS.get(word);
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function wordsInArticle(article) {
  const source = `${article?.title || ""} ${article?.summary || ""}`;
  return new Set(
    (source.match(/[A-Za-z][A-Za-z'-]{1,}/g) || [])
      .map(normalizedWord)
      .filter((word) => word.length >= 3 || word === "ai")
      .filter((word) => !STOP_WORDS.has(word) && !GENERIC_TITLE_TERMS.has(word)),
  );
}

function pairKey(left, right) {
  return [left, right].sort().join("|");
}

function hashString(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededUnit(seed) {
  let value = seed >>> 0;
  value += 0x6d2b79f5;
  value = Math.imul(value ^ (value >>> 15), value | 1);
  value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
  return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
}

export function buildWordNetworkGraph(articles, { limit = 15 } = {}) {
  const safeArticles = Array.isArray(articles) ? articles.filter(Boolean) : [];
  const documentFrequency = new Map();
  const topicFrequency = new Map();
  const cooccurrence = new Map();
  const articleMatches = new Map();

  for (const article of safeArticles) {
    const words = [...wordsInArticle(article)];
    if (!words.length) continue;
    const topic = String(article.topic || "其他");
    for (const word of words) {
      documentFrequency.set(word, (documentFrequency.get(word) || 0) + 1);
      if (!topicFrequency.has(word)) topicFrequency.set(word, new Map());
      const topics = topicFrequency.get(word);
      topics.set(topic, (topics.get(topic) || 0) + 1);
      if (!articleMatches.has(word)) articleMatches.set(word, []);
      articleMatches.get(word).push(article);
    }
    for (let left = 0; left < words.length; left += 1) {
      for (let right = left + 1; right < words.length; right += 1) {
        const key = pairKey(words[left], words[right]);
        cooccurrence.set(key, (cooccurrence.get(key) || 0) + 1);
      }
    }
  }

  const candidates = [...documentFrequency.entries()]
    .filter(([word, count]) => count >= 2 && (word.length >= 4 || word === "ai"))
    .map(([word, count]) => {
      const topics = topicFrequency.get(word) || new Map();
      const dominantTopic = [...topics.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || "其他";
      return {
        word,
        count,
        topics,
        dominantTopic,
        score: count * 1.25 + topics.size * 1.8 + Math.min(word.length, 10) * 0.12,
      };
    })
    .sort((left, right) => right.score - left.score);

  const selected = [];
  const selectedByTopic = new Map();
  while (selected.length < limit && candidates.length) {
    let bestIndex = 0;
    let bestAdjustedScore = -Infinity;
    candidates.forEach((candidate, index) => {
      const sameTopicCount = selectedByTopic.get(candidate.dominantTopic) || 0;
      const score = candidate.score / (1 + sameTopicCount * 0.42);
      if (score > bestAdjustedScore) {
        bestAdjustedScore = score;
        bestIndex = index;
      }
    });
    const [candidate] = candidates.splice(bestIndex, 1);
    selected.push(candidate);
    selectedByTopic.set(
      candidate.dominantTopic,
      (selectedByTopic.get(candidate.dominantTopic) || 0) + 1,
    );
  }

  if (!selected.length) return { nodes: [], edges: [] };

  const counts = selected.map((item) => item.count);
  const minCount = Math.min(...counts);
  const maxCount = Math.max(...counts);
  const countSpan = Math.max(1, maxCount - minCount);
  const nodes = selected.map((candidate) => {
    const matches = articleMatches.get(candidate.word) || [];
    return {
      id: candidate.word,
      label: displayWord(candidate.word),
      word: candidate.word,
      weight: 0.22 + ((candidate.count - minCount) / countSpan) * 0.78,
      count: candidate.count,
      articleCount: matches.length,
      articleId: matches[0]?.id || "",
      articleTitle: matches[0]?.title || "",
      topic: candidate.dominantTopic,
      topics: candidate.topics,
    };
  });
  const nodeById = new Map(nodes.map((node) => [node.id, node]));
  const pairScores = [];

  for (let left = 0; left < nodes.length; left += 1) {
    for (let right = left + 1; right < nodes.length; right += 1) {
      const first = nodes[left];
      const second = nodes[right];
      const sharedDocuments = cooccurrence.get(pairKey(first.id, second.id)) || 0;
      let topicOverlap = 0;
      for (const [topic, count] of first.topics.entries()) {
        const otherCount = second.topics.get(topic) || 0;
        if (!otherCount) continue;
        topicOverlap += Math.min(count / first.count, otherCount / second.count);
      }
      if (!sharedDocuments && !topicOverlap) continue;
      pairScores.push({
        source: first.id,
        target: second.id,
        score: sharedDocuments * 3.4 + topicOverlap * 1.7,
      });
    }
  }

  pairScores.sort((left, right) => right.score - left.score);
  const degree = new Map(nodes.map((node) => [node.id, 0]));
  const edges = [];
  for (const edge of pairScores) {
    if ((degree.get(edge.source) || 0) >= 3 || (degree.get(edge.target) || 0) >= 3) continue;
    edges.push(edge);
    degree.set(edge.source, (degree.get(edge.source) || 0) + 1);
    degree.set(edge.target, (degree.get(edge.target) || 0) + 1);
    if (edges.length >= Math.min(30, nodes.length + 10)) break;
  }

  for (const node of nodes) {
    if (degree.get(node.id)) continue;
    const partner = nodes
      .filter((candidate) => candidate.id !== node.id)
      .map((candidate) => ({
        candidate,
        score:
          (cooccurrence.get(pairKey(node.id, candidate.id)) || 0) * 3.4 +
          [...node.topics.entries()].reduce(
            (total, [topic, count]) =>
              total +
              Math.min(count / node.count, (candidate.topics.get(topic) || 0) / candidate.count),
            0,
          ) *
            1.7,
      }))
      .sort((left, right) => right.score - left.score)[0];
    if (!partner) continue;
    const key = [node.id, partner.candidate.id].sort().join("|");
    if (edges.some((edge) => [edge.source, edge.target].sort().join("|") === key)) continue;
    edges.push({
      source: node.id,
      target: partner.candidate.id,
      score: Math.max(0.8, partner.score),
    });
    degree.set(node.id, 1);
  }

  const maxEdgeScore = Math.max(1, ...edges.map((edge) => edge.score));
  return {
    nodes,
    edges: edges.map((edge) => ({
      ...edge,
      weight: 0.3 + (edge.score / maxEdgeScore) * 0.7,
      sourceNode: nodeById.get(edge.source),
      targetNode: nodeById.get(edge.target),
    })),
  };
}

export function createWordNetwork(container, { articles = [], onSelect = () => {} } = {}) {
  if (!container) return { destroy() {} };

  const graph = buildWordNetworkGraph(articles);
  if (!graph.nodes.length) {
    container.innerHTML = `<p class="word-network-empty">词汇关系正在整理中。</p>`;
    return { destroy() {} };
  }

  const abortController = new AbortController();
  const { signal } = abortController;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const adjacency = new Map(graph.nodes.map((node) => [node.id, new Set()]));
  for (const edge of graph.edges) {
    adjacency.get(edge.source)?.add(edge.target);
    adjacency.get(edge.target)?.add(edge.source);
  }

  container.classList.add("is-ready");
  const heading = document.createElement("div");
  heading.className = "word-network-meta";
  heading.innerHTML = `
    <span>词汇关系</span>
    <small data-word-network-status>${graph.nodes.length} 个词 · ${articles.length} 篇外刊</small>
  `;
  const stage = document.createElement("div");
  stage.className = "word-network-stage";
  const svg = svgElement("svg", {
    class: "word-network-svg",
    viewBox: `0 0 ${GRAPH_WIDTH} ${GRAPH_HEIGHT}`,
    role: "group",
    "aria-label": "可拖动的外刊词汇关系网络",
    preserveAspectRatio: "xMidYMid meet",
  });
  const edgeLayer = svgElement("g", { class: "word-network-edges", "aria-hidden": "true" });
  const nodeLayer = svgElement("g", { class: "word-network-nodes" });
  svg.append(edgeLayer, nodeLayer);
  stage.append(svg);
  const foot = document.createElement("div");
  foot.className = "word-network-foot";
  foot.innerHTML = `
    <span>${graph.nodes.length} 个核心词</span>
    <span>拖动探索 · 点击进入原文</span>
  `;
  container.replaceChildren(heading, stage, foot);

  const status = heading.querySelector("[data-word-network-status]");
  const nodes = graph.nodes.map((node, index) => {
    const seed = hashString(node.id);
    const angle = (index / graph.nodes.length) * Math.PI * 2 + seededUnit(seed) * 0.5;
    const ring = 134 + seededUnit(seed ^ 0xa5a5a5) * 48;
    const fontSize = 13.5 + node.weight * 12;
    const radius = 2.4 + node.weight * 3.2;
    const x = GRAPH_WIDTH / 2 + Math.cos(angle) * ring;
    const y = GRAPH_HEIGHT / 2 + Math.sin(angle) * ring * 0.58;
    const group = svgElement("g", {
      class: "word-network-node",
      tabindex: "0",
      role: "button",
      "aria-label": `${node.label}，${node.articleCount} 篇相关外刊，点击阅读`,
    });
    const title = svgElement("title");
    title.textContent = `${node.label} · ${node.articleCount} 篇相关外刊 · 点击进入原文`;
    const halo = svgElement("circle", {
      class: "word-network-node-halo",
      cx: 0,
      cy: 0,
      r: radius + 9,
    });
    const dot = svgElement("circle", {
      class: "word-network-node-dot",
      cx: 0,
      cy: 0,
      r: radius,
    });
    const label = svgElement("text", {
      class: "word-network-node-label",
      x: 0,
      y: -(radius + 4),
      "text-anchor": "middle",
      "font-size": fontSize,
    });
    label.textContent = node.label;
    group.append(title, halo, dot, label);
    nodeLayer.append(group);
    return {
      ...node,
      x,
      y,
      vx: (seededUnit(seed ^ 0x55aa55) - 0.5) * 0.18,
      vy: (seededUnit(seed ^ 0xaa55aa) - 0.5) * 0.18,
      radius,
      fontSize,
      phase: seededUnit(seed ^ 0x123456) * Math.PI * 2,
      scale: 1,
      targetScale: 1,
      group,
      halo,
      label,
    };
  });
  const nodeMap = new Map(nodes.map((node) => [node.id, node]));
  const edgeElements = graph.edges.map((edge) => {
    const line = svgElement("line", {
      class: "word-network-edge",
      "stroke-width": 0.65 + edge.weight * 1.15,
      "stroke-opacity": 0.28 + edge.weight * 0.34,
    });
    line.dataset.source = edge.source;
    line.dataset.target = edge.target;
    edgeLayer.append(line);
    return line;
  });

  let hoveredId = "";
  let focusedId = "";
  let drag = null;
  let visible = true;
  let frameId = 0;
  let stopped = false;
  let lastFrame = 0;
  let elapsed = 0;

  function setActive(nodeId) {
    const neighbors = adjacency.get(nodeId) || new Set();
    nodes.forEach((node) => {
      const active = node.id === nodeId;
      const adjacent = neighbors.has(node.id);
      node.targetScale = active ? 1.16 : adjacent ? 1.07 : 1;
      node.group.classList.toggle("is-active", active);
      node.group.classList.toggle("is-neighbor", adjacent);
      node.group.classList.toggle("is-dimmed", Boolean(nodeId) && !active && !adjacent);
    });
    edgeElements.forEach((line) => {
      const connected = line.dataset.source === nodeId || line.dataset.target === nodeId;
      line.classList.toggle("is-active", connected);
      line.parentElement.classList.toggle("has-active-node", Boolean(nodeId));
      line.classList.toggle("is-dimmed", Boolean(nodeId) && !connected);
    });
    if (nodeId) {
      const node = nodeMap.get(nodeId);
      status.textContent = `${node.label} · ${node.articleCount} 篇相关外刊`;
    } else {
      status.textContent = `${graph.nodes.length} 个词 · ${articles.length} 篇外刊`;
    }
  }

  function clearPointerActive(nodeId) {
    if (hoveredId === nodeId) hoveredId = "";
    setActive(focusedId || hoveredId || "");
  }

  function selectNode(node) {
    if (!node.articleId || stopped) return;
    node.group.classList.add("is-selected");
    onSelect(node);
  }

  for (const node of nodes) {
    node.group.addEventListener(
      "pointerenter",
      () => {
        if (drag) return;
        hoveredId = node.id;
        setActive(node.id);
      },
      { signal },
    );
    node.group.addEventListener(
      "pointerleave",
      () => {
        if (!drag) clearPointerActive(node.id);
      },
      { signal },
    );
    node.group.addEventListener(
      "focus",
      () => {
        focusedId = node.id;
        setActive(node.id);
      },
      { signal },
    );
    node.group.addEventListener(
      "blur",
      () => {
        if (focusedId === node.id) focusedId = "";
        setActive(hoveredId || "");
      },
      { signal },
    );
    node.group.addEventListener(
      "keydown",
      (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        selectNode(node);
      },
      { signal },
    );
    node.group.addEventListener(
      "pointerdown",
      (event) => {
        if (event.button !== 0 && event.pointerType === "mouse") return;
        event.preventDefault();
        event.stopPropagation();
        node.group.setPointerCapture?.(event.pointerId);
        node.group.classList.add("is-dragging");
        drag = {
          node,
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          moved: false,
        };
        hoveredId = node.id;
        setActive(node.id);
      },
      { signal },
    );
    node.group.addEventListener(
      "pointermove",
      (event) => {
        if (!drag || drag.node !== node || drag.pointerId !== event.pointerId) return;
        const rect = svg.getBoundingClientRect();
        if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 5) {
          drag.moved = true;
        }
        const nextX = ((event.clientX - rect.left) / Math.max(1, rect.width)) * GRAPH_WIDTH;
        const nextY = ((event.clientY - rect.top) / Math.max(1, rect.height)) * GRAPH_HEIGHT;
        node.x = Math.max(42, Math.min(GRAPH_WIDTH - 42, nextX));
        node.y = Math.max(30, Math.min(GRAPH_HEIGHT - 24, nextY));
        node.vx = 0;
        node.vy = 0;
        render();
      },
      { signal },
    );
    node.group.addEventListener(
      "pointerup",
      (event) => {
        if (!drag || drag.node !== node || drag.pointerId !== event.pointerId) return;
        const shouldSelect = !drag.moved;
        drag = null;
        node.group.classList.remove("is-dragging");
        node.group.releasePointerCapture?.(event.pointerId);
        const pointerTarget = document.elementFromPoint(event.clientX, event.clientY);
        const pointerStillOnNode =
          pointerTarget === node.group || Boolean(pointerTarget && node.group.contains(pointerTarget));
        hoveredId = pointerStillOnNode ? node.id : "";
        setActive(focusedId || hoveredId || "");
        if (shouldSelect) selectNode(node);
      },
      { signal },
    );
    node.group.addEventListener(
      "pointercancel",
      () => {
        if (drag?.node === node) drag = null;
        node.group.classList.remove("is-dragging");
      },
      { signal },
    );
  }

  svg.addEventListener(
    "pointerleave",
    () => {
      if (drag) return;
      hoveredId = "";
      setActive(focusedId || "");
    },
    { signal },
  );

  function simulate(delta) {
    if (drag) {
      drag.node.vx = 0;
      drag.node.vy = 0;
    }
    const centerX = GRAPH_WIDTH / 2;
    const centerY = GRAPH_HEIGHT / 2;
    for (const node of nodes) {
      node.vx += (centerX - node.x) * 0.00022 * delta;
      node.vy += (centerY - node.y) * 0.00027 * delta;
      node.vx += Math.sin(elapsed * 0.00042 + node.phase) * 0.0018 * delta;
      node.vy += Math.cos(elapsed * 0.00037 + node.phase * 1.17) * 0.0016 * delta;
      const offsetX = node.x - centerX;
      const offsetY = node.y - centerY;
      node.vx += -offsetY * 0.000011 * delta;
      node.vy += offsetX * 0.000011 * delta;
    }

    for (let left = 0; left < nodes.length; left += 1) {
      const first = nodes[left];
      for (let right = left + 1; right < nodes.length; right += 1) {
        const second = nodes[right];
        let dx = second.x - first.x;
        let dy = second.y - first.y;
        let distance = Math.hypot(dx, dy);
        if (distance < 0.01) {
          dx = (seededUnit(hashString(first.id + second.id)) - 0.5) * 2;
          dy = 1;
          distance = Math.hypot(dx, dy);
        }
        const repelRange = first.fontSize + second.fontSize + 108;
        if (distance < repelRange) {
          const force = (1 - distance / repelRange) * 0.058 * delta;
          const ux = dx / distance;
          const uy = dy / distance;
          first.vx -= ux * force;
          first.vy -= uy * force;
          second.vx += ux * force;
          second.vy += uy * force;
        }
        const labelClearance =
          (first.label.textContent.length * first.fontSize +
            second.label.textContent.length * second.fontSize) *
          0.23;
        const minDistance = Math.max(
          70,
          first.radius + second.radius + first.fontSize * 1.45 + 22,
          labelClearance,
        );
        if (distance < minDistance) {
          const force = (minDistance - distance) * 0.04 * delta;
          const ux = dx / distance;
          const uy = dy / distance;
          first.vx -= ux * force;
          first.vy -= uy * force;
          second.vx += ux * force;
          second.vy += uy * force;
        }
      }
    }

    for (const edge of graph.edges) {
      const first = nodeMap.get(edge.source);
      const second = nodeMap.get(edge.target);
      const dx = second.x - first.x;
      const dy = second.y - first.y;
      const distance = Math.max(0.001, Math.hypot(dx, dy));
      const targetLength = 78 + (1 - edge.weight) * 54;
      const force = (distance - targetLength) * 0.0028 * delta;
      const ux = dx / distance;
      const uy = dy / distance;
      if (drag?.node !== first) {
        first.vx += ux * force;
        first.vy += uy * force;
      }
      if (drag?.node !== second) {
        second.vx -= ux * force;
        second.vy -= uy * force;
      }
    }

    for (const node of nodes) {
      if (drag?.node === node) continue;
      node.vx *= 0.9;
      node.vy *= 0.9;
      const speed = Math.hypot(node.vx, node.vy);
      if (speed > 0.85) {
        node.vx = (node.vx / speed) * 0.85;
        node.vy = (node.vy / speed) * 0.85;
      }
      node.x += node.vx * delta;
      node.y += node.vy * delta;
      const marginX = Math.max(46, node.label.textContent.length * node.fontSize * 0.28);
      node.x = Math.max(marginX, Math.min(GRAPH_WIDTH - marginX, node.x));
      node.y = Math.max(28, Math.min(GRAPH_HEIGHT - 22, node.y));
    }
  }

  function render() {
    for (const node of nodes) {
      node.scale += (node.targetScale - node.scale) * 0.16;
      const labelWidth = node.label.textContent.length * node.fontSize * 0.58;
      const anchorX = node.x < labelWidth / 2 + 8 ? labelWidth / 2 + 8 : node.x;
      node.group.setAttribute(
        "transform",
        `translate(${anchorX.toFixed(2)} ${node.y.toFixed(2)}) scale(${node.scale.toFixed(3)})`,
      );
    }
    for (let index = 0; index < graph.edges.length; index += 1) {
      const edge = graph.edges[index];
      const first = nodeMap.get(edge.source);
      const second = nodeMap.get(edge.target);
      edgeElements[index].setAttribute("x1", first.x.toFixed(2));
      edgeElements[index].setAttribute("y1", first.y.toFixed(2));
      edgeElements[index].setAttribute("x2", second.x.toFixed(2));
      edgeElements[index].setAttribute("y2", second.y.toFixed(2));
    }
  }

  function stopAnimation() {
    if (!frameId) return;
    cancelAnimationFrame(frameId);
    frameId = 0;
  }

  function animate(time) {
    if (stopped || reducedMotion.matches || !visible || document.hidden) {
      frameId = 0;
      return;
    }
    const delta = lastFrame ? Math.min(2.4, Math.max(0.45, (time - lastFrame) / 16.67)) : 1;
    lastFrame = time;
    elapsed += delta * 16.67;
    simulate(delta);
    render();
    frameId = requestAnimationFrame(animate);
  }

  function startAnimation() {
    if (frameId || reducedMotion.matches || !visible || document.hidden) return;
    lastFrame = 0;
    frameId = requestAnimationFrame(animate);
  }

  function settleStaticLayout() {
    for (let step = 0; step < 180; step += 1) {
      elapsed += 16.67;
      simulate(1);
    }
    nodes.forEach((node) => {
      node.scale = node.targetScale;
    });
    render();
  }

  const visibilityObserver = new IntersectionObserver(
    ([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      if (visible) startAnimation();
      else stopAnimation();
    },
    { threshold: 0.08 },
  );
  visibilityObserver.observe(container);

  const handleVisibilityChange = () => {
    if (document.hidden) stopAnimation();
    else startAnimation();
  };
  const handleReducedMotionChange = () => {
    if (reducedMotion.matches) {
      stopAnimation();
      settleStaticLayout();
    } else {
      startAnimation();
    }
  };
  document.addEventListener("visibilitychange", handleVisibilityChange, { signal });
  reducedMotion.addEventListener?.("change", handleReducedMotionChange, { signal });

  if (reducedMotion.matches) settleStaticLayout();
  else startAnimation();

  return {
    destroy() {
      stopped = true;
      abortController.abort();
      stopAnimation();
      visibilityObserver.disconnect();
    },
    refreshActive() {
      setActive(focusedId || hoveredId || "");
    },
  };
}
