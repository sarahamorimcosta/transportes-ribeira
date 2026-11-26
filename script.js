/* Transportes Ribeira · "Gente que move" */
const WHATS = "5500000000000";
const TRACKING_URL = "#";

(() => {
  "use strict";
  const raiz = document.documentElement;
  const movimentoReduzido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const linkWhats = (texto) => `https://wa.me/${WHATS}?text=${encodeURIComponent(texto)}`;

  /* ---------- links de WhatsApp e rastreamento ---------- */
  document.querySelectorAll("[data-whats]").forEach((a) => {
    a.href = linkWhats(a.dataset.whats);
    a.target = "_blank";
    a.rel = "noopener";
  });
  document.querySelectorAll("[data-rastrear]").forEach((a) => {
    if (TRACKING_URL && TRACKING_URL !== "#") {
      a.href = TRACKING_URL;
      a.target = "_blank";
      a.rel = "noopener";
    } else {
      // enquanto o sistema de rastreamento não estiver ligado, o pedido vai pelo WhatsApp
      a.href = linkWhats("Olá, Ribeira! Quero acompanhar a minha carga. Nota fiscal nº: ");
      a.target = "_blank";
      a.rel = "noopener";
    }
  });

  /* ---------- cabeçalho ---------- */
  const cab = document.querySelector(".cabecalho");
  const heroi = document.querySelector(".heroi");
  const atualizaCab = () => {
    const limite = heroi ? heroi.offsetHeight - 120 : 20;
    cab.classList.toggle("solido", scrollY > Math.max(limite * 0.15, 40));
  };
  atualizaCab();
  addEventListener("scroll", atualizaCab, { passive: true });

  const botaoMenu = document.querySelector(".abre-menu");
  if (botaoMenu) {
    const fecha = () => { raiz.classList.remove("menu-aberto"); botaoMenu.setAttribute("aria-expanded", "false"); };
    botaoMenu.addEventListener("click", () => {
      const abre = !raiz.classList.contains("menu-aberto");
      raiz.classList.toggle("menu-aberto", abre);
      botaoMenu.setAttribute("aria-expanded", String(abre));
    });
    document.querySelectorAll(".menu a").forEach((a) => a.addEventListener("click", fecha));
    addEventListener("keydown", (e) => { if (e.key === "Escape") fecha(); });
  }

  /* ---------- revelação ao rolar ---------- */
  const revelaveis = document.querySelectorAll(".revela, .mapa");
  if (movimentoReduzido || !("IntersectionObserver" in window)) {
    revelaveis.forEach((el) => el.classList.add("visivel"));
  } else {
    const io = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("visivel"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.08 });
    revelaveis.forEach((el) => io.observe(el));
  }

  /* ---------- parallax leve (só transform, só no que está na tela) ---------- */
  if (!movimentoReduzido) {
    const alvos = [...document.querySelectorAll(".parallax img, .heroi .foto-fundo img")];
    const visiveis = new Set();
    const ioP = new IntersectionObserver((ents) => ents.forEach((e) => (e.isIntersecting ? visiveis.add(e.target) : visiveis.delete(e.target))), { rootMargin: "120px 0px" });
    alvos.forEach((img) => ioP.observe(img));
    let pedido = 0;
    const quadro = () => {
      pedido = 0;
      const h = innerHeight;
      visiveis.forEach((img) => {
        const caixa = img.parentElement.getBoundingClientRect();
        const progresso = (caixa.top + caixa.height / 2 - h / 2) / (h + caixa.height); // -0.5 … 0.5
        const amplitude = img.closest(".heroi") ? 0.09 : 0.12;
        img.style.transform = `translate3d(0, ${(-progresso * caixa.height * amplitude - caixa.height * 0.06).toFixed(1)}px, 0)`;
      });
    };
    const pede = () => { if (!pedido) pedido = requestAnimationFrame(quadro); };
    addEventListener("scroll", pede, { passive: true });
    addEventListener("resize", pede);
    pede();
  }

  /* ---------- segurança: a foto fixa acompanha o texto ---------- */
  const segFotos = document.querySelectorAll(".seg-fotos .foto");
  const segItens = document.querySelectorAll(".seg-item[data-foto]");
  if (segFotos.length && "IntersectionObserver" in window) {
    const ioS = new IntersectionObserver((ents) => {
      ents.forEach((e) => {
        if (!e.isIntersecting) return;
        const alvo = e.target.dataset.foto;
        segFotos.forEach((f) => f.classList.toggle("ativa", f.dataset.foto === alvo));
      });
    }, { rootMargin: "-45% 0px -45% 0px" });
    segItens.forEach((i) => ioS.observe(i));
  }

  /* ---------- mapa: medir o comprimento das rotas ---------- */
  document.querySelectorAll(".mapa .rota").forEach((p) => p.style.setProperty("--c", Math.ceil(p.getTotalLength() + 2)));

  /* ---------- aviso de cookies ---------- */
  const aviso = document.querySelector(".cookies");
  const CHAVE = "ribeira-aviso-cookies";
  let jaViu = false;
  try { jaViu = localStorage.getItem(CHAVE) === "ok"; } catch (e) { /* navegação privada */ }
  if (aviso && !jaViu) {
    setTimeout(() => aviso.classList.add("mostra"), 1800);
    aviso.querySelector("button").addEventListener("click", () => {
      aviso.classList.remove("mostra");
      try { localStorage.setItem(CHAVE, "ok"); } catch (e) { /* ignora */ }
    });
  } else if (aviso) {
    aviso.hidden = true;
  }

  /* ---------- formulário de cotação ---------- */
  const form = document.getElementById("form-cotacao");
  if (!form) return;

  const params = new URLSearchParams(location.search);
  const servicoPedido = params.get("servico");
  if (servicoPedido && form.tipo.querySelector(`option[value="${CSS.escape(servicoPedido)}"]`)) form.tipo.value = servicoPedido;

  const regras = {
    nome: (v) => (v.trim().length < 2 ? "Escreva o seu nome para a gente saber com quem fala." : ""),
    empresa: (v) => (v.trim().length < 2 ? "Informe a empresa (ou “pessoa física”)." : ""),
    origem: (v) => (v.trim().length < 2 ? "De onde a carga sai? Cidade e estado bastam." : ""),
    destino: (v) => (v.trim().length < 2 ? "Para onde a carga vai? Cidade e estado bastam." : ""),
    tipo: (v) => (!v ? "Escolha o tipo de operação." : ""),
    peso: (v) => {
      const n = Number(String(v).replace(/\./g, "").replace(",", "."));
      if (!String(v).trim()) return "Informe o peso aproximado, em quilos.";
      if (!Number.isFinite(n) || n <= 0) return "Use só números, por exemplo 1200 ou 850,5.";
      return "";
    },
  };

  const mostraErro = (nome, msg) => {
    const campo = form.elements[nome];
    const caixa = campo.closest(".campo");
    const saida = caixa.querySelector(".erro-campo");
    caixa.classList.toggle("invalido", !!msg);
    campo.setAttribute("aria-invalid", msg ? "true" : "false");
    saida.textContent = msg;
  };

  Object.keys(regras).forEach((nome) => {
    const campo = form.elements[nome];
    campo.addEventListener("blur", () => { if (campo.value || campo.closest(".invalido")) mostraErro(nome, regras[nome](campo.value)); });
    campo.addEventListener("input", () => { if (campo.closest(".invalido")) mostraErro(nome, regras[nome](campo.value)); });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let primeiro = null;
    Object.keys(regras).forEach((nome) => {
      const msg = regras[nome](form.elements[nome].value);
      mostraErro(nome, msg);
      if (msg && !primeiro) primeiro = form.elements[nome];
    });
    const resumo = form.querySelector(".resumo-erro");
    if (primeiro) {
      resumo.textContent = "Faltam alguns dados. Os campos estão marcados acima.";
      primeiro.focus();
      return;
    }
    resumo.textContent = "";
    const f = form.elements;
    const tipoTexto = f.tipo.options[f.tipo.selectedIndex].text;
    const linhas = [
      "Olá, Ribeira! Quero uma cotação.",
      "",
      `*Nome:* ${f.nome.value.trim()}`,
      `*Empresa:* ${f.empresa.value.trim()}`,
      `*Origem:* ${f.origem.value.trim()}`,
      `*Destino:* ${f.destino.value.trim()}`,
      `*Tipo de carga:* ${tipoTexto}`,
      `*Peso aproximado:* ${f.peso.value.trim()} kg`,
    ];
    if (f.obs.value.trim()) linhas.push(`*Observações:* ${f.obs.value.trim()}`);
    window.open(linkWhats(linhas.join("\n")), "_blank", "noopener");
  });
})();
