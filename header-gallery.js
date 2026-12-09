const headerArtwork = [
  {
    "project": "homepage-refresh",
    "width": 1100,
    "height": 681,
    "smallWidth": 640,
    "alt": "Archival view of Cornell’s Arts Quadrangle"
  },
  {
    "project": "newsletter",
    "width": 1280,
    "height": 991,
    "smallWidth": 640,
    "alt": "Archival photograph of the Oxford College reading room"
  },
  {
    "project": "event-campaign",
    "width": 960,
    "height": 1280,
    "smallWidth": 480,
    "alt": "Visitors at the University of Hong Kong information day"
  },
  {
    "project": "accessibility-review",
    "width": 1280,
    "height": 686,
    "smallWidth": 640,
    "alt": "Close-up of the keys on a computer keyboard"
  },
  {
    "project": "student-story",
    "width": 1280,
    "height": 851,
    "smallWidth": 640,
    "alt": "A radio studio with microphones and recording equipment"
  },
  {
    "project": "cms-guide",
    "width": 960,
    "height": 1280,
    "smallWidth": 480,
    "alt": "A stone arch and tower at Duke University"
  }
];

function mountHeaderGallery(projects) {
  const gallery = document.querySelector(".exhibition");
  const viewport = gallery.querySelector(".exhibition-viewport");
  const track = gallery.querySelector(".exhibition-track");
  const pause = gallery.querySelector(".exhibition-pause");
  const current = gallery.querySelector(".exhibition-current");
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const art = headerArtwork.flatMap(image => {
    const project = projects.find(item => item.slug === image.project);
    return project ? [{ image, project }] : [];
  });
  if (!art.length) return;

  const row = document.createElement("div");
  row.className = "exhibition-row";
  const originals = art.map(({ image, project }, index) => {
    const link = document.createElement("a");
    link.className = "exhibition-piece";
    link.href = "#project-" + project.slug;
    link.dataset.piece = index;
    link.style.setProperty("--image-ratio", image.width / image.height);
    link.setAttribute("aria-label", project.title);
    const picture = document.createElement("img");
    const source = "artwork/" + image.project;
    picture.sizes = "(max-width: 600px) 72vw, (max-width: 1230px) 48vw, 590px";
    picture.srcset = source + "-small.webp " + image.smallWidth + "w, " +
      source + ".webp " + image.width + "w";
    picture.src = source + ".webp";
    picture.width = image.width;
    picture.height = image.height;
    picture.decoding = "async";
    picture.alt = image.alt;
    const caption = document.createElement("span");
    caption.className = "exhibition-caption";
    caption.textContent = project.title;
    link.append(picture, caption);
    row.append(link);
    return link;
  });
  track.append(row);
  gallery.hidden = false;

  let cycle = 0;
  let stageWidth = 0;
  let pieces = [];
  let featuredIndex = -1;
  let repeats = 0;
  let phase = 0;
  let frame = 0;
  let lastTime = 0;
  let hover = false;
  let focus = false;
  let visible = false;
  let paused = false;
  let pointer = null;
  let suppressClick = false;
  let resumeTimer = 0;

  const normalize = value => ((value % cycle) + cycle) % cycle;

  function draw() {
    if (preference.matches || !cycle) {
      track.style.transform = "";
      return;
    }

    const offset = -repeats * cycle - phase;
    track.style.transform = "translate3d(" + offset + "px, 0, 0)";
    let nearest = null;
    let closest = Infinity;
    for (const piece of pieces) {
      const distance = (piece.center + offset - stageWidth / 2) / (stageWidth / 2);
      if (Math.abs(distance) < closest) {
        nearest = piece;
        closest = Math.abs(distance);
      }
      if (Math.abs(distance) > 1.8) continue;
      const turn = Math.max(-1, Math.min(1, distance));
      const angle = stageWidth < 601 ? 18 : 32;
      const scale = 1 - Math.abs(turn) * (stageWidth < 601 ? .075 : .12);
      piece.node.style.transform = "perspective(900px) rotateY(" + (-turn * angle) +
        "deg) scale(" + scale + ")";
    }
    if (nearest && featuredIndex !== nearest.index) {
      featuredIndex = nearest.index;
      current.textContent = art[featuredIndex].project.title;
    }
  }

  function advance(now) {
    if (lastTime) {
      phase = normalize(phase + Math.min(now - lastTime, 40) * .023);
      draw();
    }
    lastTime = now;
    frame = requestAnimationFrame(advance);
  }

  function syncMotion() {
    const stop = !cycle || !visible || document.hidden || preference.matches ||
      paused || hover || focus || pointer || resumeTimer;
    if (stop && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
    } else if (!stop && !frame) {
      phase = normalize(phase);
      draw();
      frame = requestAnimationFrame(advance);
    }
  }

  function repeatRow() {
    const copy = row.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    for (const link of [...copy.children]) {
      const piece = document.createElement("div");
      piece.className = link.className;
      piece.style.cssText = link.style.cssText;
      piece.dataset.piece = link.dataset.piece;
      piece.append(...link.childNodes);
      link.replaceWith(piece);
    }
    return copy;
  }

  function layout() {
    if (preference.matches) {
      for (const copy of track.querySelectorAll('[aria-hidden="true"]')) copy.remove();
      repeats = 0;
      cycle = 0;
      for (const node of originals) node.style.transform = "";
      pause.hidden = true;
      draw();
      syncMotion();
      return;
    }
    pause.hidden = false;
    const width = row.getBoundingClientRect().width;
    if (!width) return;
    stageWidth = viewport.clientWidth;
    phase = cycle
      ? phase * width / cycle
      : originals[0].offsetLeft + originals[0].offsetWidth / 2 - stageWidth / 2;
    cycle = width;
    const copies = Math.ceil(viewport.clientWidth / cycle) + 1;
    if (copies !== repeats) {
      for (const copy of track.querySelectorAll('[aria-hidden="true"]')) copy.remove();
      for (let i = 0; i < copies; i++) {
        row.before(repeatRow());
        track.append(repeatRow());
      }
      repeats = copies;
    }
    pieces = [...track.querySelectorAll(".exhibition-piece")].map(node => ({
      node,
      index: Number(node.dataset.piece),
      center: node.offsetLeft + node.offsetWidth / 2
    }));
    if (!focus) phase = normalize(phase);
    draw();
    syncMotion();
  }

  new ResizeObserver(layout).observe(viewport);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncMotion();
  }).observe(viewport);
  preference.addEventListener("change", layout);
  document.addEventListener("visibilitychange", syncMotion);

  pause.addEventListener("click", () => {
    paused = !paused;
    pause.textContent = paused ? "Play motion" : "Pause motion";
    syncMotion();
  });

  viewport.addEventListener("pointerenter", event => {
    if (event.pointerType === "mouse" || event.pointerType === "pen") {
      hover = true;
      syncMotion();
    }
  });
  viewport.addEventListener("pointerleave", () => {
    hover = false;
    syncMotion();
  });

  viewport.addEventListener("focusin", event => {
    focus = true;
    syncMotion();
    const piece = event.target.closest("a.exhibition-piece");
    if (!piece || !piece.matches(":focus-visible") || preference.matches || !cycle) return;
    const entry = pieces.find(item => item.node === piece);
    if (entry) {
      phase = entry.center - repeats * cycle - stageWidth / 2;
      draw();
    }
  });
  viewport.addEventListener("focusout", event => {
    focus = viewport.contains(event.relatedTarget);
    syncMotion();
  });

  viewport.addEventListener("dragstart", event => event.preventDefault());
  viewport.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick = false;
    if (preference.matches) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, start: phase, axis: null };
    syncMotion();
  });
  window.addEventListener("pointermove", event => {
    if (!pointer || event.pointerId !== pointer.id) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (!pointer.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 7) {
      pointer.axis = Math.abs(dx) > Math.abs(dy) ? "horizontal" : "vertical";
      if (pointer.axis === "horizontal") {
        suppressClick = true;
        const focusedPiece = document.activeElement;
        if (viewport.contains(focusedPiece) && !focusedPiece.matches(":focus-visible")) focusedPiece.blur();
        viewport.setPointerCapture(event.pointerId);
        viewport.classList.add("is-dragging");
      }
    }
    if (pointer.axis === "horizontal") {
      phase = normalize(pointer.start - dx);
      draw();
    }
  });
  function release(event) {
    if (!pointer || event.pointerId !== pointer.id) return;
    if (pointer.axis === "horizontal" || event.pointerType === "touch") {
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => {
        resumeTimer = 0;
        syncMotion();
      }, 850);
    }
    pointer = null;
    viewport.classList.remove("is-dragging");
    syncMotion();
  }
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);
  viewport.addEventListener("lostpointercapture", event => {
    if (event.target === viewport) release(event);
  });

  viewport.addEventListener("click", event => {
    if (suppressClick && event.detail > 0) {
      event.preventDefault();
      return;
    }
    const copy = event.target.closest("div.exhibition-piece");
    if (copy) originals[Number(copy.dataset.piece)].click();
  });

  layout();
}
