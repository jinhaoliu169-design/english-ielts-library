(() => {
  const stageFilters = Array.from(document.querySelectorAll("#stage-filters button[data-stage]"));
  const rows = Array.from(document.querySelectorAll(".book-row"));
  const searchInput = document.querySelector("#book-search");
  const sortSelect = document.querySelector("#book-sort");
  const clearButton = document.querySelector("#clear-filter");
  const emptyState = document.querySelector("#empty-state");
  const emptyReset = document.querySelector("#empty-reset");
  const resultCount = document.querySelector("#result-count");
  const routeInk = document.querySelector("#route-ink");
  const bookList = document.querySelector("#book-list");

  let activeStage = "all";

  const normalize = (value) => value.toLocaleLowerCase("zh-CN").trim();

  function setRoute(aButton) {
    stageFilters.forEach((button) => {
      const active = button === aButton;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    const routeIndex = Number(aButton.dataset.route);
    const width = routeIndex === -1 ? 100 : ((routeIndex + 2) / 9) * 100;
    routeInk.style.setProperty("--route-scale", String(width / 100));
  }

  function sortRows(visibleRows) {
    const mode = sortSelect.value;
    visibleRows.sort((a, b) => {
      if (mode === "title") {
        return a.dataset.title.localeCompare(b.dataset.title, "zh-CN");
      }

      if (mode === "pages") {
        return Number(a.dataset.pages) - Number(b.dataset.pages);
      }

      return Number(a.dataset.order) - Number(b.dataset.order);
    });

    visibleRows.forEach((row) => bookList.append(row));
  }

  function applyFilters() {
    const query = normalize(searchInput.value);
    const visibleRows = [];

    rows.forEach((row) => {
      const stageMatches = activeStage === "all" || row.dataset.stage === activeStage;
      const queryMatches = !query || normalize(row.dataset.search).includes(query);
      const visible = stageMatches && queryMatches;

      row.hidden = !visible;
      if (visible) {
        visibleRows.push(row);
      }
    });

    sortRows(visibleRows);
    resultCount.textContent = `显示 ${visibleRows.length} / ${rows.length} 本`;
    emptyState.hidden = visibleRows.length !== 0;
    clearButton.hidden = activeStage === "all" && !query;
  }

  stageFilters.forEach((button) => {
    button.addEventListener("click", () => {
      activeStage = button.dataset.stage;
      setRoute(button);
      applyFilters();
    });
  });

  searchInput.addEventListener("input", applyFilters);
  sortSelect.addEventListener("change", applyFilters);

  searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && searchInput.value) {
      searchInput.value = "";
      applyFilters();
    }
  });

  function resetFilters() {
    activeStage = "all";
    searchInput.value = "";
    sortSelect.value = "recommended";
    setRoute(stageFilters[0]);
    applyFilters();
    searchInput.focus({ preventScroll: true });
  }

  clearButton.addEventListener("click", resetFilters);
  emptyReset.addEventListener("click", resetFilters);

  applyFilters();
})();
