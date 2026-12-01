/* =========================================================
   COPAL · Landing Calendário 2027 — interações
   ========================================================= */
(() => {
  "use strict";
  const CFG = window.COPAL_CONFIG || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const mqMobile = matchMedia("(max-width: 767px)");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = navigator.connection && navigator.connection.saveData;
  const LS_KEY = "copal_kit2027";

  /* ---------- Rastreamento (Meta Pixel / GA4) ---------- */
  function loadTracking() {
    if (CFG.metaPixelId) {
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
      fbq("init", CFG.metaPixelId);
      fbq("track", "PageView");
    }
    if (CFG.ga4Id) {
      const s = document.createElement("script");
      s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + CFG.ga4Id;
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { dataLayer.push(arguments); };
      gtag("js", new Date()); gtag("config", CFG.ga4Id);
    }
  }
  function track(event, params = {}) {
    window.dataLayer = window.dataLayer || [];
    dataLayer.push({ event, ...params });
    if (window.fbq) {
      if (event === "lead") fbq("track", "Lead", { content_name: "Kit Calendário 2027" });
      else fbq("trackCustom", event, params);
    }
    if (window.gtag) gtag("event", event === "lead" ? "generate_lead" : event, params);
  }

  /* ---------- UTMs (guardadas na sessão para enviar com o lead) ---------- */
  function captureUtms() {
    const p = new URLSearchParams(location.search);
    const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "gclid"];
    const stored = JSON.parse(sessionStorage.getItem("copal_utm") || "{}");
    keys.forEach(k => { if (p.get(k)) stored[k] = p.get(k).slice(0, 200); });
    sessionStorage.setItem("copal_utm", JSON.stringify(stored));
    return stored;
  }

  /* ---------- Contatos a partir do config ---------- */
  function fillContacts() {
    const wa = CFG.whatsapp ? `https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(CFG.whatsappMessage || "")}` : "";
    const links = {
      whatsapp: wa,
      phone: CFG.phone ? `tel:+55${CFG.phone}` : "",
      instagram: CFG.instagram ? `https://instagram.com/${CFG.instagram}` : "",
      site: CFG.site || "",
      ecommerce: CFG.ecommerce || CFG.site || ""
    };
    const labels = {
      whatsappLabel: CFG.whatsapp ? formatPhone(CFG.whatsapp.replace(/^55/, "")) : "",
      phoneLabel: CFG.phoneLabel || "",
      instagramLabel: CFG.instagram ? "@" + CFG.instagram : "",
      siteLabel: (CFG.site || "").replace(/^https?:\/\/(www\.)?/, "")
    };
    $$("[data-link]").forEach(a => {
      const url = links[a.dataset.link];
      if (url) { a.href = url; a.addEventListener("click", () => track("contact_click", { channel: a.dataset.link })); }
      else a.hidden = true;
    });
    $$("[data-text]").forEach(el => { el.textContent = labels[el.dataset.text] || ""; });
    ["#waAfter", "#waFloat"].forEach(sel => {
      const el = $(sel);
      if (wa) { el.href = wa; el.addEventListener("click", () => track("contact_click", { channel: sel.slice(1) })); }
      else el.hidden = true;
    });
    $("#year").textContent = new Date().getFullYear();
  }

  /* ---------- Vídeo do hero (versão leve no celular) ---------- */
  function initHeroVideo() {
    const v = $("#heroVideo");
    const media = $(".hero__media");
    const key = mqMobile.matches ? "mobile" : "desktop";
    const poster = v.dataset["poster" + key[0].toUpperCase() + key.slice(1)];
    media.style.backgroundImage = `url(${poster})`;
    v.poster = poster;
    if (reduceMotion || saveData) return;
    v.src = v.dataset["src" + key[0].toUpperCase() + key.slice(1)];
    v.load();
    const p = v.play();
    if (p && p.catch) p.catch(() => {});
    // pausa quando fora da tela para poupar bateria
    new IntersectionObserver(([e]) => { e.isIntersecting ? v.play().catch(() => {}) : v.pause(); }).observe(v);
  }

  /* ---------- Pilha de capas: flutuação + inclinação 3D ---------- */
  function initStack() {
    const stack = $("#heroStack");
    if (!stack) return;
    $$(".stack__item", stack).forEach(item => {
      item.addEventListener("animationend", e => { if (e.animationName === "stackIn") item.classList.add("is-float"); }, { once: true });
    });
    if (reduceMotion || !matchMedia("(hover: hover)").matches) return;
    const hero = $(".hero");
    let raf = 0;
    hero.addEventListener("pointermove", e => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = hero.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;
        stack.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 10}deg)`;
      });
    });
    hero.addEventListener("pointerleave", () => { stack.style.transform = ""; });
    stack.style.transition = "transform .6s cubic-bezier(.2,.8,.2,1)";
    stack.style.transformStyle = "preserve-3d";
  }

  /* ---------- Header ---------- */
  function initHeader() {
    const bar = $("#topbar");
    let last = scrollY;
    const onScroll = () => {
      const y = scrollY;
      bar.classList.toggle("is-solid", y > 30);
      bar.classList.toggle("is-hidden", y > innerHeight && y > last + 4);
      if (y < last - 4) bar.classList.remove("is-hidden");
      last = y;
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    // destaca no menu a seção visível
    const links = $$(".topbar__nav a");
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id));
    }), { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(a => { const s = $(a.getAttribute("href")); if (s) io.observe(s); });
  }

  /* ---------- CTA fixo no celular ---------- */
  function initMobileCta() {
    const cta = $("#mobileCta");
    const state = { hero: true, form: false, final: false };
    const update = () => {
      const on = !state.hero && !state.form && !state.final && mqMobile.matches;
      cta.classList.toggle("is-visible", on);
      document.body.classList.toggle("cta-on", on);
    };
    const watch = (el, k) => el && new IntersectionObserver(([e]) => { state[k] = e.isIntersecting; update(); }, { threshold: 0.05 }).observe(el);
    watch($(".hero"), "hero"); watch($("#form"), "form"); watch($(".final"), "final");
    cta.querySelector("a").addEventListener("click", () => track("sticky_cta_click"));
  }

  /* ---------- Revelar ao rolar ---------- */
  function initReveal() {
    const els = $$(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) { els.forEach(el => el.classList.add("is-in")); return; }
    // atraso em cascata para elementos irmãos
    els.forEach(el => {
      const sibs = [...el.parentElement.children].filter(c => c.classList.contains("reveal"));
      const i = sibs.indexOf(el);
      if (i > 0) el.style.setProperty("--rd", `${Math.min(i, 6) * 80}ms`);
    });
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    els.forEach(el => io.observe(el));
  }

  /* ---------- Contadores ---------- */
  function initCounters() {
    const fmt = (n, d) => n.toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d });
    const run = el => {
      const target = parseFloat(el.dataset.count), dec = +(el.dataset.decimals || 0), suf = el.dataset.suffix || "";
      if (reduceMotion) { el.textContent = fmt(target, dec) + suf; return; }
      const t0 = performance.now(), dur = 1800;
      const step = t => {
        const k = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - k, 4);
        el.textContent = fmt(target * e, dec) + suf;
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }), { threshold: .6 });
    $$("[data-count]").forEach(el => io.observe(el));
  }

  /* ---------- Termômetro de compras ---------- */
  // Conteúdo extraído do Calendário Copal 2027 (Jan–Mar abertos como prévia)
  const MONTHS = [
    { m: "Jan", datas: "Ano Novo e férias de verão", alta: "Bebidas geladas, gelo e sorvetes", hot: "Batata frita e pescados",
      pico: { nome: "Ano Novo", data: "2027-01-01" },
      dica: "Alta temporada de verão: reforce bebidas geladas e porções, óleos e pescados.",
      gastro: [["01", "Ano Novo", 1], ["04", "Dia do Espaguete"], ["16", "Dia da Comida Picante"], ["20", "Dia do Queijo"], ["27", "Dia do Vinho do Porto"], ["30", "Dia do Croissant"]] },
    { m: "Fev", datas: "Carnaval (8 e 9/02)", alta: "Cervejas, petiscos e descartáveis", hot: "Bebidas destiladas",
      pico: { nome: "Carnaval", data: "2027-02-08" },
      dica: "Carnaval (8 e 9/02): garanta bebidas, petiscos e descartáveis.",
      gastro: [["01", "Dia do Tomate"], ["08", "Carnaval", 1], ["09", "Dia da Pizza"], ["10", "Quarta-feira de Cinzas"], ["10", "Dia das Leguminosas"], ["24", "Dia do Bartender"]] },
    { m: "Mar", datas: "Quaresma e Páscoa (28/03)", alta: "Pescados, bacalhau e azeites", hot: "Chocolates e coberturas",
      pico: { nome: "Páscoa", data: "2027-03-28" },
      dica: "Quaresma e Páscoa (28/03): pescados, azeites, massas, chocolates e coberturas.",
      gastro: [["08", "Dia da Mulher"], ["11", "Dia da Pipoca"], ["15", "Dia do Consumidor"], ["21", "Dia do Pão Francês"], ["25", "Dia do Waffle"], ["26", "Paixão de Cristo", 1], ["26", "Dia do Cacau"], ["28", "Páscoa", 1]] },
    { m: "Abr" }, { m: "Mai" }, { m: "Jun" }, { m: "Jul" }, { m: "Ago" }, { m: "Set" }, { m: "Out" }, { m: "Nov" }, { m: "Dez" }
  ];
  const lockIco = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  function initThermo() {
    const wrap = $(".thermo__months"), panel = $("#thermoPanel");
    const unlocked = !!localStorage.getItem(LS_KEY);
    wrap.innerHTML = MONTHS.map((d, i) => {
      const locked = !d.datas;
      return `<button class="month${locked ? " is-locked" : ""}" role="tab" aria-selected="${i === 0}" data-i="${i}">${d.m}${locked ? lockIco : ""}</button>`;
    }).join("");
    const show = i => {
      const d = MONTHS[i];
      $$(".month", wrap).forEach(b => b.setAttribute("aria-selected", b.dataset.i == i));
      if (d.datas) {
        panel.innerHTML = `<div class="thermo-info">
          <div class="window">
            <span>Janela ideal</span>
            <p>Prepare seu pedido com antecedência, garanta estoque e melhores preços.</p>
            <div class="window__track" aria-hidden="true"><i class="window__buy"></i><i class="window__peak"></i></div>
            <div class="window__legend"><span><b>Compre</b> com 30 a 60 dias de folga</span><span><b>${d.pico.nome}</b></span></div>
          </div>
          <div class="thermo-info__row"><span>Datas fortes</span><p>${d.datas}</p></div>
          <div class="thermo-info__row thermo-info__row--hot"><span>Termômetro de compras</span><p>${d.hot}</p></div>
          <div class="thermo-info__row thermo-info__row--tip"><span>Dica Copal do mês</span><p>${d.dica}</p></div>
          <div class="dates"><span>${d.gastro.length} datas para criar promoções em ${d.m.toLowerCase()}</span>
            <ul>${d.gastro.map(([dia, nome, fer]) => `<li${fer ? ' class="is-holiday"' : ""}><b>${dia}</b>${nome}</li>`).join("")}</ul>
          </div>
        </div>`;
      } else {
        panel.innerHTML = `<div class="thermo-lock">
          <img src="img/cal-termometro.webp" alt="" loading="lazy">
          <div class="thermo-lock__box">${lockIco}
            <p>${unlocked ? "Você já recebeu o calendário. Os 12 meses completos estão no PDF." : `${d.m} e os outros meses, com janela de compra, datas e dicas, estão no calendário completo.`}</p>
            <a href="#form" class="btn btn--red">${unlocked ? "Ver meus downloads" : "Receber os 12 meses grátis"}</a>
          </div></div>`;
        track("thermo_locked_view", { month: d.m });
      }
    };
    wrap.addEventListener("click", e => { const b = e.target.closest(".month"); if (b) show(+b.dataset.i); });
    // navegação por setas (acessibilidade de tabs)
    wrap.addEventListener("keydown", e => {
      if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
      const cur = +$('.month[aria-selected="true"]', wrap).dataset.i;
      const nx = (cur + (e.key === "ArrowRight" ? 1 : 11)) % 12;
      show(nx); $$(".month", wrap)[nx].focus();
    });
    show(0);
  }

  /* ---------- Antes x depois ---------- */
  function initCompare() {
    const box = $("#compare");
    if (!box) return;
    const range = $(".compare__range", box);
    const set = v => box.style.setProperty("--pos", v + "%");
    range.addEventListener("input", () => set(range.value));
    if (reduceMotion) return;
    // dica de interação: varredura automática na primeira vez que aparece
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const frames = [50, 18, 82, 50], seg = 700;
      const t0 = performance.now();
      const step = t => {
        if (range.dataset.touched) return;
        const k = (t - t0) / seg, i = Math.floor(k);
        if (i >= frames.length - 1) { set(50); range.value = 50; return; }
        const f = k - i, ease = f < .5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
        const v = frames[i] + (frames[i + 1] - frames[i]) * ease;
        set(v); range.value = v;
        requestAnimationFrame(step);
      };
      setTimeout(() => requestAnimationFrame(step), 400);
    }, { threshold: .6 });
    io.observe(box);
    range.addEventListener("pointerdown", () => { range.dataset.touched = 1; }, { once: true });
  }

  /* ---------- Vídeo institucional ---------- */
  function initVideo() {
    const player = $("#player"), modal = $("#videoModal"), video = $("#mainVideo");
    const open = () => {
      if (!video.src) video.src = "video/copal-institucional.mp4";
      if (modal.showModal) modal.showModal(); else modal.setAttribute("open", "");
      video.play().catch(() => {});
      track("video_play");
    };
    const close = () => { video.pause(); modal.close ? modal.close() : modal.removeAttribute("open"); };
    player.addEventListener("click", open);
    $("#videoClose").addEventListener("click", close);
    modal.addEventListener("click", e => { if (e.target === modal) close(); });
    modal.addEventListener("close", () => video.pause());
  }

  /* ---------- Máscaras e validação ---------- */
  const onlyDigits = s => s.replace(/\D/g, "");
  function formatPhone(v) {
    const d = onlyDigits(v).slice(0, 11);
    if (d.length <= 2) return d.length ? `(${d}` : "";
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  }
  // CNPJ numérico e alfanumérico (novo padrão da Receita, a partir de jul/2026)
  const cleanCnpj = v => v.toUpperCase().replace(/[^0-9A-Z]/g, "").slice(0, 14);
  function formatCnpj(v) {
    const c = cleanCnpj(v);
    return c.replace(/^(\w{2})(\w)/, "$1.$2").replace(/^(\w{2})\.(\w{3})(\w)/, "$1.$2.$3")
      .replace(/\.(\w{3})(\w)/, ".$1/$2").replace(/(\w{4})(\w)/, "$1-$2");
  }
  function validCnpj(v) {
    const c = cleanCnpj(v);
    if (!/^[0-9A-Z]{12}\d{2}$/.test(c) || /^(\w)\1{13}$/.test(c)) return false;
    const val = ch => ch.charCodeAt(0) - 48;
    const dv = len => {
      let sum = 0, w = len - 7;
      for (let i = 0; i < len; i++) { sum += val(c[i]) * w--; if (w < 2) w = 9; }
      const r = sum % 11; return r < 2 ? 0 : 11 - r;
    };
    return dv(12) === +c[12] && dv(13) === +c[13];
  }
  const rules = {
    nome: v => v.trim().length >= 3 && /[a-zà-ú]/i.test(v) || "Informe seu nome.",
    email: v => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim()) || "Informe um e-mail válido.",
    // CNPJ é opcional; se preenchido, precisa ser válido
    cnpj: v => !cleanCnpj(v) || validCnpj(v) || (cleanCnpj(v).length < 14 ? "Informe os 14 caracteres do CNPJ ou deixe em branco." : "CNPJ inválido. Confira os números."),
    telefone: v => onlyDigits(v).length >= 10 || "Informe o telefone com DDD.",
    cidade: v => v.trim().length >= 2 || "Informe sua cidade.",
    consentimento: v => v === true || "Marque a autorização para receber o kit e nossas mensagens."
  };

  const CIDADES = ["Florianópolis", "São José", "Palhoça", "Biguaçu", "Santo Amaro da Imperatriz", "Tijucas", "Itapema", "Balneário Camboriú", "Camboriú", "Itajaí", "Navegantes", "Penha", "Balneário Piçarras", "Brusque", "Blumenau", "Gaspar", "Jaraguá do Sul", "Joinville", "São Francisco do Sul", "Garopaba", "Imbituba", "Laguna", "Tubarão", "Criciúma", "Araranguá", "Lages", "Rio do Sul", "Curitiba", "São José dos Pinhais", "Pinhais", "Colombo", "Araucária", "Paranaguá", "Matinhos", "Guaratuba", "Pontal do Paraná", "Ponta Grossa"];

  function initForm() {
    const form = $("#leadForm"), btn = $("#submitBtn"), msg = $("#formMsg");
    const f = name => form.elements[name];
    $("#cidades").innerHTML = CIDADES.map(c => `<option value="${c}">`).join("");

    f("cnpj").addEventListener("input", e => { e.target.value = formatCnpj(e.target.value); });
    f("telefone").addEventListener("input", e => { e.target.value = formatPhone(e.target.value); });

    const check = (name, show = true) => {
      const input = f(name);
      const res = rules[name](input.type === "checkbox" ? input.checked : input.value), ok = res === true;
      const field = input.closest(".field, .consent"), err = $(`[data-for="${name}"]`, form);
      if (show) {
        field.classList.toggle("is-invalid", !ok);
        field.classList.toggle("is-valid", ok);
        err.textContent = ok ? "" : res;
        input.setAttribute("aria-invalid", !ok);
      }
      return ok;
    };
    Object.keys(rules).forEach(name => {
      const input = f(name);
      input.setAttribute("aria-describedby", `err-${name}`);
      $(`[data-for="${name}"]`, form).id = `err-${name}`;
      if (input.type === "checkbox") { input.addEventListener("change", () => check(name)); return; }
      input.addEventListener("blur", () => { if (input.value) check(name); });
      input.addEventListener("input", () => { if (input.closest(".field").classList.contains("is-invalid")) check(name); });
    });
    const order = ["nome", "email", "cnpj", "telefone", "cidade", "consentimento"];
    // "Enter" avança para o próximo campo de texto no celular
    const textOrder = order.slice(0, 5);
    textOrder.slice(0, -1).forEach((n, i) => f(n).addEventListener("keydown", e => {
      if (e.key === "Enter") { e.preventDefault(); f(textOrder[i + 1]).focus(); }
    }));

    let started = false;
    form.addEventListener("focusin", () => { if (!started) { started = true; track("form_start"); } });

    form.addEventListener("submit", async e => {
      e.preventDefault();
      msg.textContent = "";
      const invalid = order.filter(n => !check(n));
      if (invalid.length) { f(invalid[0]).focus(); return; }
      if (f("empresa_site").value) return; // bot

      const payload = {
        nome: f("nome").value.trim(),
        email: f("email").value.trim().toLowerCase(),
        cnpj: formatCnpj(f("cnpj").value),
        consentimento: f("consentimento").checked ? "Sim" : "Não",
        telefone: f("telefone").value.trim(),
        cidade: f("cidade").value.trim(),
        ...JSON.parse(sessionStorage.getItem("copal_utm") || "{}"),
        pagina: location.href.split("?")[0],
        dispositivo: mqMobile.matches ? "celular" : "desktop",
        empresa_site: f("empresa_site").value
      };

      btn.disabled = true; btn.classList.add("is-loading");
      try {
        let downloads;
        if (!CFG.appsScriptUrl) {
          console.warn("[Copal] appsScriptUrl vazio: modo demonstração, nada foi gravado.");
          await new Promise(r => setTimeout(r, 900));
          downloads = CFG.demoDownloads || [];
        } else {
          const ctrl = new AbortController();
          const timer = setTimeout(() => ctrl.abort(), 20000);
          // text/plain evita preflight CORS no Apps Script
          const res = await fetch(CFG.appsScriptUrl, { method: "POST", body: JSON.stringify(payload), signal: ctrl.signal });
          clearTimeout(timer);
          const data = await res.json();
          if (!data.ok) throw new Error(data.error || "Falha ao enviar");
          downloads = data.downloads || [];
        }
        localStorage.setItem(LS_KEY, JSON.stringify({ downloads, t: Date.now() }));
        track("lead", { cidade: payload.cidade });
        showSuccess(downloads, payload.nome, true, payload.email);
      } catch (err) {
        console.error(err);
        msg.innerHTML = `Não conseguimos enviar agora. Tente de novo${CFG.whatsapp ? ` ou <a href="https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent("Olá! Quero receber o Calendário 2027 e o catálogo da Copal.")}" target="_blank" rel="noopener" style="text-decoration:underline">peça pelo WhatsApp</a>` : ""}.`;
      } finally {
        btn.disabled = false; btn.classList.remove("is-loading");
      }
    });

    // Quem já preencheu antes vê os downloads direto
    const saved = JSON.parse(localStorage.getItem(LS_KEY) || "null");
    if (saved && saved.downloads && saved.downloads.length) showSuccess(saved.downloads, "", false);
  }

  const dlIco = '<svg viewBox="0 0 24 24"><path d="M12 4v12m0 0-5-5m5 5 5-5M5 20h14"/></svg>';
  function showSuccess(downloads, nome, focus = true, email = "") {
    $("#leadForm").hidden = true;
    const box = $("#success");
    box.hidden = false;
    const first = (nome || "").split(" ")[0];
    $("#successTitle").textContent = first ? `Pronto, ${first}! Seu kit chegou.` : "Seu kit está aqui.";
    $("#successText").textContent = email
      ? `Toque para baixar os arquivos. Também enviamos os links para ${email}.`
      : "Toque para baixar os arquivos.";
    $("#downloads").innerHTML = downloads.map((d, i) => `
      <a class="dl" href="${d.url}" target="_blank" rel="noopener" style="animation-delay:${.6 + i * .12}s" data-i="${i}">
        <span class="dl__ico">${dlIco}</span>
        <span><b>${d.title}</b><small>${d.desc || "PDF"}</small></span>
      </a>`).join("");
    $$(".dl", box).forEach(a => a.addEventListener("click", () => track("file_download", { file: a.querySelector("b").textContent })));
    if (focus) {
      $("#form").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      setTimeout(() => $("#successTitle").focus({ preventScroll: true }), 500);
    }
  }

  /* ---------- Rastreio de CTAs ---------- */
  function initCtaTracking() {
    $$('a[href="#form"]').forEach(a => a.addEventListener("click", () => track("cta_click", { origem: a.dataset.track || a.textContent.trim().slice(0, 40) })));
  }

  /* ---------- Start ---------- */
  captureUtms();
  loadTracking();
  fillContacts();
  initHeroVideo();
  initStack();
  initHeader();
  initMobileCta();
  initReveal();
  initCounters();
  initThermo();
  initCompare();
  initVideo();
  initForm();
  initCtaTracking();
})();
