const PONTOVIVO_V2_CONFIG = {
  whatsappNumero: "5584987065678",
  mensagemPadrao: "Olá! Vi o novo site da PontoVivo, testei os apps ao vivo e quero uma prévia para o meu negócio."
};

document.addEventListener("DOMContentLoaded", () => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const anoEl = document.getElementById("ano-atual");
  if (anoEl) anoEl.textContent = new Date().getFullYear();

  const buildWa = (msg) =>
    `https://wa.me/${PONTOVIVO_V2_CONFIG.whatsappNumero}?text=${encodeURIComponent(msg)}`;

  document.querySelectorAll("[data-whatsapp-link]").forEach((el) => {
    el.setAttribute("href", buildWa(PONTOVIVO_V2_CONFIG.mensagemPadrao));
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener noreferrer");
  });

  /* ---------- Scroll: progresso + parallax + texto scroll-linked (1 rAF) ---------- */
  const progress = document.getElementById("scrollProgress");
  const header = document.querySelector(".site-header");
  const parallaxEls = reducedMotion ? [] : [...document.querySelectorAll("[data-parallax]")];
  const linkedText = document.querySelector(".scroll-linked-text");
  let linkedWords = [];
  if (linkedText && !reducedMotion) {
    const words = linkedText.textContent.trim().split(/\s+/);
    linkedText.textContent = "";
    words.forEach((word, i) => {
      const span = document.createElement("span");
      span.className = "sl-word";
      span.textContent = word;
      linkedText.append(span, document.createTextNode(i < words.length - 1 ? " " : ""));
    });
    linkedWords = [...linkedText.querySelectorAll(".sl-word")];
  }

  let ticking = false;
  const onScrollFrame = () => {
    ticking = false;
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    if (header) header.classList.toggle("is-scrolled", y > 12);

    // Parallax sutil só enquanto a hero está na tela
    if (parallaxEls.length && y < window.innerHeight * 1.2) {
      parallaxEls.forEach((el) => {
        const speed = parseFloat(el.dataset.parallax) || 0;
        el.style.transform = `translate3d(0, ${(y * speed).toFixed(1)}px, 0)`;
      });
    }

    // Palavras acendem conforme o parágrafo atravessa a tela (vai e volta)
    if (linkedWords.length) {
      const rect = linkedText.getBoundingClientRect();
      const start = window.innerHeight * 0.88;
      const end = window.innerHeight * 0.38;
      const p = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));
      const lit = Math.round(p * linkedWords.length);
      linkedWords.forEach((w, i) => { w.style.opacity = i < lit ? "1" : ""; });
      linkedText.classList.toggle("sl-done", p >= 1);
    }
  };
  const requestFrame = () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScrollFrame); }
  };
  window.addEventListener("scroll", requestFrame, { passive: true });
  window.addEventListener("resize", requestFrame, { passive: true });
  onScrollFrame();

  /* ---------- Scroll-trigger: reveal + stagger escalonado ---------- */
  const staggerGroups = document.querySelectorAll("[data-stagger]");
  staggerGroups.forEach((group) => {
    [...group.children].forEach((child, i) => {
      child.style.setProperty("--d", `${Math.min(i, 7) * 80}ms`);
    });
  });
  const revealTargets = document.querySelectorAll(".reveal, [data-stagger]");
  const markVisible = (el) => {
    el.classList.add("is-visible");
    if (el.hasAttribute("data-stagger")) {
      setTimeout(() => el.classList.add("stagger-done"), 1200);
    }
  };
  const revealVisible = () => {
    revealTargets.forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight + 120) markVisible(el);
    });
  };
  if ("IntersectionObserver" in window && !reducedMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { markVisible(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px 60px 0px" });
    revealTargets.forEach((el) => io.observe(el));
    window.addEventListener("hashchange", () => setTimeout(revealVisible, 140));
    revealVisible();
  } else {
    revealTargets.forEach((el) => markVisible(el));
  }

  /* ---------- Deep links: destaque da seção + link ativo no menu ---------- */
  const flashHashTarget = () => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const target = document.getElementById(id);
    if (target && target.tagName === "SECTION" && !reducedMotion) {
      target.classList.remove("deep-link-flash");
      void target.offsetWidth; // reinicia a animação
      target.classList.add("deep-link-flash");
      setTimeout(() => target.classList.remove("deep-link-flash"), 1500);
    }
  };
  window.addEventListener("hashchange", flashHashTarget);
  if (window.location.hash) setTimeout(flashHashTarget, 350);

  const navLinks = document.querySelectorAll('.nav-desktop a[href^="#"]');
  if ("IntersectionObserver" in window && navLinks.length) {
    const byId = new Map([...navLinks].map((a) => [a.getAttribute("href").slice(1), a]));
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting && byId.has(e.target.id)) {
          navLinks.forEach((a) => { a.classList.remove("is-active"); a.removeAttribute("aria-current"); });
          const link = byId.get(e.target.id);
          link.classList.add("is-active");
          link.setAttribute("aria-current", "true");
        }
      });
    }, { rootMargin: "-38% 0px -55% 0px" });
    byId.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* ---------- Menu mobile como bottom sheet ---------- */
  const menuBtn = document.querySelector(".menu-toggle");
  const sheet = document.getElementById("menu-mobile");
  const backdrop = document.getElementById("sheet-backdrop");
  if (menuBtn && sheet && backdrop) {
    let closeTimer = null;
    const sheetLinks = () => [...sheet.querySelectorAll("a")];

    const openSheet = () => {
      clearTimeout(closeTimer);
      sheet.hidden = false;
      backdrop.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        sheet.classList.add("is-open");
        backdrop.classList.add("is-open");
      }));
      document.body.classList.add("sheet-open");
      menuBtn.setAttribute("aria-expanded", "true");
      menuBtn.setAttribute("aria-label", "Fechar menu");
      const first = sheetLinks()[0];
      if (first) setTimeout(() => first.focus({ preventScroll: true }), reducedMotion ? 0 : 320);
    };
    const closeSheet = (returnFocus = true) => {
      sheet.classList.remove("is-open");
      backdrop.classList.remove("is-open");
      document.body.classList.remove("sheet-open");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.setAttribute("aria-label", "Abrir menu");
      closeTimer = setTimeout(() => { sheet.hidden = true; backdrop.hidden = true; },
        reducedMotion ? 0 : 400);
      if (returnFocus) menuBtn.focus({ preventScroll: true });
    };
    const isOpen = () => menuBtn.getAttribute("aria-expanded") === "true";

    menuBtn.addEventListener("click", () => (isOpen() ? closeSheet() : openSheet()));
    backdrop.addEventListener("click", () => closeSheet());
    sheetLinks().forEach((a) => a.addEventListener("click", () => closeSheet(false)));
    document.addEventListener("keydown", (e) => {
      if (!isOpen()) return;
      if (e.key === "Escape") { closeSheet(); return; }
      if (e.key === "Tab") { // foco preso dentro do sheet
        const items = sheetLinks();
        if (!items.length) return;
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    // Fechar arrastando para baixo
    let dragStartY = null, dragDelta = 0;
    sheet.addEventListener("pointerdown", (e) => {
      if (e.target.closest("a")) return;
      dragStartY = e.clientY; dragDelta = 0;
      sheet.classList.add("is-dragging");
      sheet.setPointerCapture(e.pointerId);
    });
    sheet.addEventListener("pointermove", (e) => {
      if (dragStartY === null) return;
      dragDelta = Math.max(0, e.clientY - dragStartY);
      sheet.style.transform = `translateY(${dragDelta}px)`;
    });
    const endDrag = () => {
      if (dragStartY === null) return;
      sheet.classList.remove("is-dragging");
      sheet.style.transform = "";
      if (dragDelta > 90) closeSheet();
      dragStartY = null; dragDelta = 0;
    };
    sheet.addEventListener("pointerup", endDrag);
    sheet.addEventListener("pointercancel", endDrag);
  }

  /* ---------- Bento Grid Interativo + iPhone Ao Vivo ---------- */
  const bentoCards = document.querySelectorAll(".bento-card");
  const liveFrame = document.getElementById("livePhoneFrame");
  const liveName = document.getElementById("livePhoneName");
  const liveExt = document.getElementById("livePhoneExternal");

  const selectBentoCard = (card) => {
    bentoCards.forEach((c) => { c.classList.remove("active"); c.setAttribute("aria-pressed", "false"); });
    card.classList.add("active");
    card.setAttribute("aria-pressed", "true");
    const url = card.dataset.url;
    const name = card.dataset.name;
    if (liveFrame && url && liveFrame.getAttribute("src") !== url) liveFrame.src = url;
    if (liveName && name) liveName.textContent = name;
    if (liveExt && url) liveExt.href = url;
  };
  bentoCards.forEach((card) => card.addEventListener("click", () => selectBentoCard(card)));

  const navBtns = document.querySelectorAll(".pulse-nav-btn");
  navBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      navBtns.forEach((b) => { b.classList.remove("active"); b.setAttribute("aria-pressed", "false"); });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");
      const filter = btn.dataset.filter;
      let firstVisible = null;
      bentoCards.forEach((card) => {
        const show = filter === "todos" || card.dataset.cat === filter;
        card.classList.toggle("hidden", !show);
        if (show && !firstVisible) firstVisible = card;
      });
      if (firstVisible) selectBentoCard(firstVisible);
    });
  });

  /* ---------- Vitrine horizontal: arrastar + setas (desktop) ---------- */
  const track = document.getElementById("phonesTrack");
  if (track) {
    const step = () => Math.min(track.clientWidth * 0.8, 640);
    const prev = document.querySelector("[data-phones-prev]");
    const next = document.querySelector("[data-phones-next]");
    if (prev) prev.addEventListener("click", () =>
      track.scrollBy({ left: -step(), behavior: reducedMotion ? "auto" : "smooth" }));
    if (next) next.addEventListener("click", () =>
      track.scrollBy({ left: step(), behavior: reducedMotion ? "auto" : "smooth" }));

    if (window.matchMedia("(pointer: fine)").matches) {
      let down = false, startX = 0, startScroll = 0, moved = false;
      track.addEventListener("pointerdown", (e) => {
        down = true; moved = false; startX = e.clientX; startScroll = track.scrollLeft;
      });
      track.addEventListener("pointermove", (e) => {
        if (!down) return;
        const dx = e.clientX - startX;
        if (Math.abs(dx) > 6) { moved = true; track.classList.add("is-dragging"); }
        if (moved) track.scrollLeft = startScroll - dx;
      });
      const stop = () => { down = false; track.classList.remove("is-dragging"); };
      track.addEventListener("pointerup", stop);
      track.addEventListener("pointercancel", stop);
      track.addEventListener("pointerleave", stop);
      // Arrastar não pode virar clique no app
      track.addEventListener("click", (e) => {
        if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; }
      }, true);
    }
  }

  /* ---------- Tilt 3D suave em desktop ---------- */
  if (!reducedMotion && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".tilt-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg)`;
      });
      card.addEventListener("mouseleave", () => { card.style.transform = ""; });
    });
  }

  /* ---------- FAB do WhatsApp some na seção de contato ---------- */
  const fab = document.querySelector(".wa-fab");
  const contato = document.getElementById("contato");
  if (fab && contato && "IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      entries.forEach((e) => fab.classList.toggle("is-hidden", e.isIntersecting));
    }, { threshold: 0.18 }).observe(contato);
  }

  /* ---------- Pré-seleção de plano + Formulário WhatsApp ---------- */
  const solucaoEl = document.getElementById("solucao");
  document.querySelectorAll("[data-solucao]").forEach((el) => {
    el.addEventListener("click", () => {
      if (solucaoEl && el.dataset.solucao) solucaoEl.value = el.dataset.solucao;
    });
  });

  const form = document.getElementById("form-contato");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const nome = document.getElementById("nome").value.trim();
      const empresa = document.getElementById("empresa").value.trim();
      const segmento = document.getElementById("segmento").value.trim();
      const solucao = document.getElementById("solucao").value;
      const msg = [
        `Olá, PontoVivo! Sou *${nome}*.`,
        `Empresa: *${empresa}* (${segmento})`,
        `Interesse: *${solucao}*`,
        `Quero uma prévia personalizada para o meu negócio!`
      ].join("\n");
      window.open(buildWa(msg), "_blank", "noopener,noreferrer");
    });
  }
});
