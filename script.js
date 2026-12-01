/**
 * KR Insights — Interatividade da Landing Page
 * 1. Dashboard interativo multi-contas e filtro por plataforma (Meta, Google, LinkedIn, TikTok, Twitter)
 * 2. Simulador transparente de preço multi-unidades (R$ 99,90 / anunciante)
 * 3. Navegação mobile e modal de ativação
 */

(() => {
  "use strict";

  const PRICE_PER_ADVERTISER = 99.9;

  // Dados ilustrativos do painel para demonstrar consolidação multi-contas e multi-canais
  const DASHBOARD_DATA = {
    all: {
      note: "4 contas ativas",
      channels: {
        meta: { label: "Meta", spend: 52400, revenue: 298680, conv: 2410, deltaRoas: "+21,0% vs. mês anterior", deltaCpa: "-16,4% custo/aq." },
        google: { label: "Google", spend: 46800, revenue: 271440, conv: 1980, deltaRoas: "+18,2% vs. mês anterior", deltaCpa: "-13,8% custo/aq." },
        linkedin: { label: "LinkedIn", spend: 22600, revenue: 108480, conv: 424, deltaRoas: "+14,5% vs. mês anterior", deltaCpa: "-9,2% custo/aq." },
        tiktok: { label: "TikTok", spend: 17200, revenue: 87720, conv: 810, deltaRoas: "+24,1% vs. mês anterior", deltaCpa: "-18,0% custo/aq." },
        twitter: { label: "Twitter", spend: 9400, revenue: 37980, conv: 360, deltaRoas: "+11,3% vs. mês anterior", deltaCpa: "-8,5% custo/aq." }
      }
    },
    varejo: {
      note: "Conta: Varejo Prime BR",
      channels: {
        meta: { label: "Meta", spend: 28000, revenue: 173600, conv: 1490, deltaRoas: "+25,4% vs. mês anterior", deltaCpa: "-19,0% custo/aq." },
        google: { label: "Google", spend: 21500, revenue: 131150, conv: 1020, deltaRoas: "+19,7% vs. mês anterior", deltaCpa: "-14,6% custo/aq." },
        linkedin: { label: "LinkedIn", spend: 3200, revenue: 11840, conv: 48, deltaRoas: "+8,4% vs. mês anterior", deltaCpa: "-5,1% custo/aq." },
        tiktok: { label: "TikTok", spend: 12400, revenue: 66960, conv: 620, deltaRoas: "+27,2% vs. mês anterior", deltaCpa: "-20,3% custo/aq." },
        twitter: { label: "Twitter", spend: 4500, revenue: 19350, conv: 185, deltaRoas: "+12,0% vs. mês anterior", deltaCpa: "-9,8% custo/aq." }
      }
    },
    saas: {
      note: "Conta: TechFlow B2B",
      channels: {
        meta: { label: "Meta", spend: 9400, revenue: 43240, conv: 190, deltaRoas: "+13,1% vs. mês anterior", deltaCpa: "-10,4% custo/aq." },
        google: { label: "Google", spend: 14800, revenue: 84360, conv: 410, deltaRoas: "+16,8% vs. mês anterior", deltaCpa: "-12,5% custo/aq." },
        linkedin: { label: "LinkedIn", spend: 16800, revenue: 85680, conv: 322, deltaRoas: "+22,6% vs. mês anterior", deltaCpa: "-15,9% custo/aq." },
        tiktok: { label: "TikTok", spend: 1800, revenue: 6480, conv: 44, deltaRoas: "+9,0% vs. mês anterior", deltaCpa: "-6,2% custo/aq." },
        twitter: { label: "Twitter", spend: 3200, revenue: 12480, conv: 98, deltaRoas: "+10,5% vs. mês anterior", deltaCpa: "-7,4% custo/aq." }
      }
    },
    clinica: {
      note: "Conta: Rede Saúde Mais",
      channels: {
        meta: { label: "Meta", spend: 15000, revenue: 81840, conv: 730, deltaRoas: "+17,9% vs. mês anterior", deltaCpa: "-14,1% custo/aq." },
        google: { label: "Google", spend: 10500, revenue: 55930, conv: 550, deltaRoas: "+15,4% vs. mês anterior", deltaCpa: "-13,0% custo/aq." },
        linkedin: { label: "LinkedIn", spend: 2600, revenue: 10960, conv: 54, deltaRoas: "+7,8% vs. mês anterior", deltaCpa: "-4,8% custo/aq." },
        tiktok: { label: "TikTok", spend: 3000, revenue: 14280, conv: 146, deltaRoas: "+18,5% vs. mês anterior", deltaCpa: "-12,9% custo/aq." },
        twitter: { label: "Twitter", spend: 1700, revenue: 6150, conv: 77, deltaRoas: "+8,9% vs. mês anterior", deltaCpa: "-6,7% custo/aq." }
      }
    }
  };

  const brlFormatter = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  const brlCompactFormatter = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0
  });

  const intFormatter = new Intl.NumberFormat("pt-BR");

  // Elementos do Dashboard
  const accountSelect = document.getElementById("accountSelect");
  const filterButtons = document.querySelectorAll(".filter-pill");
  const kpiRoas = document.getElementById("kpiRoas");
  const kpiRoasDelta = document.getElementById("kpiRoasDelta");
  const kpiSpend = document.getElementById("kpiSpend");
  const kpiSpendNote = document.getElementById("kpiSpendNote");
  const kpiCpa = document.getElementById("kpiCpa");
  const kpiCpaDelta = document.getElementById("kpiCpaDelta");
  const kpiConv = document.getElementById("kpiConv");
  const kpiConvDelta = document.getElementById("kpiConvDelta");
  const channelBars = document.getElementById("channelBars");

  let activeAccount = "all";
  let activePlatform = "all";

  /**
   * Atualiza os KPIs e as barras comparativas do mockup interativo do Hero.
   */
  function renderDashboard() {
    const accountData = DASHBOARD_DATA[activeAccount];
    if (!accountData || !channelBars) return;

    const entries = Object.entries(accountData.channels);
    const selectedEntries =
      activePlatform === "all"
        ? entries
        : entries.filter(([key]) => key === activePlatform);

    let totalSpend = 0;
    let totalRevenue = 0;
    let totalConv = 0;

    selectedEntries.forEach(([, item]) => {
      totalSpend += item.spend;
      totalRevenue += item.revenue;
      totalConv += item.conv;
    });

    const roas = totalSpend > 0 ? totalRevenue / totalSpend : 0;
    const cpa = totalConv > 0 ? totalSpend / totalConv : 0;

    kpiRoas.textContent = `${roas.toFixed(2).replace(".", ",")}x`;
    kpiSpend.textContent = brlCompactFormatter.format(totalSpend);
    kpiCpa.textContent = brlFormatter.format(cpa);
    kpiConv.textContent = intFormatter.format(totalConv);
    kpiConvDelta.textContent = `Receita: R$ ${(totalRevenue / 1000).toFixed(1).replace(".", ",")}k`;

    if (activePlatform === "all") {
      kpiRoasDelta.textContent = "+18,4% vs. mês anterior";
      kpiCpaDelta.textContent = "-14,2% custo/aq.";
      kpiSpendNote.textContent = accountData.note;
    } else {
      const single = accountData.channels[activePlatform];
      kpiRoasDelta.textContent = single.deltaRoas;
      kpiCpaDelta.textContent = single.deltaCpa;
      kpiSpendNote.textContent = `${accountData.note} • ${single.label}`;
    }

    // Calcula largura relativa da barra usando o maior ROAS da seleção
    const roasValues = entries.map(([, item]) => item.revenue / item.spend);
    const maxRoas = Math.max(...roasValues, 1);

    channelBars.innerHTML = "";
    entries.forEach(([key, item]) => {
      const chRoas = item.revenue / item.spend;
      const pct = Math.min(100, Math.round((chRoas / maxRoas) * 100));
      const dimmed = activePlatform !== "all" && activePlatform !== key;

      const row = document.createElement("div");
      row.className = "channel-row";
      if (dimmed) {
        row.style.opacity = "0.35";
      }

      row.innerHTML = `
        <span class="channel-name">${item.label}</span>
        <div class="channel-track" aria-hidden="true">
          <div class="channel-fill" style="width: ${pct}%"></div>
        </div>
        <span class="channel-roas">${chRoas.toFixed(2).replace(".", ",")}x ROAS</span>
      `;
      channelBars.appendChild(row);
    });
  }

  if (accountSelect) {
    accountSelect.addEventListener("change", (event) => {
      activeAccount = event.target.value;
      renderDashboard();
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activePlatform = btn.dataset.platform || "all";
      filterButtons.forEach((item) => {
        const isCurrent = item === btn;
        item.classList.toggle("is-active", isCurrent);
        item.setAttribute("aria-selected", String(isCurrent));
      });
      renderDashboard();
    });
  });

  renderDashboard();

  // ==========================================================================
  // SIMULADOR DE PREÇO MULTI-CONTAS (R$ 99,90 / ANUNCIANTE)
  // ==========================================================================
  const advertiserRange = document.getElementById("advertiserRange");
  const advertiserCountLabel = document.getElementById("advertiserCountLabel");
  const calcTotalPrice = document.getElementById("calcTotalPrice");
  const calcFormulaNote = document.getElementById("calcFormulaNote");
  const calcHoursSaved = document.getElementById("calcHoursSaved");
  const ctaCountText = document.getElementById("ctaCountText");
  const modalAccountsInput = document.getElementById("modalAccounts");
  const modalEstimatedTotal = document.getElementById("modalEstimatedTotal");

  function updateCalculator(count) {
    const qty = Math.max(1, Number(count) || 1);
    const total = qty * PRICE_PER_ADVERTISER;
    const hoursSaved = qty * 4; // Estimativa ilustrativa de 4h/mês economizadas por anunciante
    const unitWord = qty === 1 ? "anunciante" : "anunciantes";

    if (advertiserCountLabel) advertiserCountLabel.textContent = `${qty} ${unitWord}`;
    if (calcTotalPrice) calcTotalPrice.textContent = brlFormatter.format(total);
    if (calcFormulaNote) calcFormulaNote.textContent = `${qty} × R$ 99,90 / anunciante`;
    if (calcHoursSaved) calcHoursSaved.textContent = `~${hoursSaved}h / mês`;
    if (ctaCountText) ctaCountText.textContent = `${qty} ${unitWord}`;

    if (modalAccountsInput && modalAccountsInput.value !== String(qty)) {
      modalAccountsInput.value = String(qty);
    }
    updateModalSummary(qty);
  }

  function updateModalSummary(count) {
    const qty = Math.max(1, Number(count) || 1);
    const total = qty * PRICE_PER_ADVERTISER;
    if (modalEstimatedTotal) {
      modalEstimatedTotal.textContent = `${brlFormatter.format(total)} (${qty} × R$ 99,90)`;
    }
  }

  if (advertiserRange) {
    advertiserRange.addEventListener("input", (event) => {
      updateCalculator(event.target.value);
    });
    updateCalculator(advertiserRange.value);
  }

  if (modalAccountsInput) {
    modalAccountsInput.addEventListener("input", (event) => {
      updateModalSummary(event.target.value);
    });
  }

  // ==========================================================================
  // MENU MOBILE
  // ==========================================================================
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileNav = document.getElementById("mobileNav");
  const mobileLinks = document.querySelectorAll(".mobile-nav-link");

  function toggleMobileMenu(forceClose = false) {
    if (!mobileMenuBtn || !mobileNav) return;
    const shouldOpen = forceClose ? false : mobileNav.hasAttribute("hidden");
    if (shouldOpen) {
      mobileNav.removeAttribute("hidden");
      mobileMenuBtn.setAttribute("aria-expanded", "true");
    } else {
      mobileNav.setAttribute("hidden", "");
      mobileMenuBtn.setAttribute("aria-expanded", "false");
    }
  }

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener("click", () => toggleMobileMenu());
  }

  mobileLinks.forEach((link) => {
    link.addEventListener("click", () => toggleMobileMenu(true));
  });

  // ==========================================================================
  // MODAL DE ATIVAÇÃO / ONBOARDING
  // ==========================================================================
  const signupModal = document.getElementById("signupModal");
  const openModalBtns = document.querySelectorAll("[data-open-modal]");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const doneModalBtn = document.getElementById("doneModalBtn");
  const onboardingForm = document.getElementById("onboardingForm");
  const modalFormContainer = document.getElementById("modalFormContainer");
  const modalSuccessContainer = document.getElementById("modalSuccessContainer");
  const modalSuccessText = document.getElementById("modalSuccessText");

  function openModal() {
    if (!signupModal) return;
    toggleMobileMenu(true);
    if (modalFormContainer) modalFormContainer.removeAttribute("hidden");
    if (modalSuccessContainer) modalSuccessContainer.setAttribute("hidden", "");
    signupModal.removeAttribute("hidden");
    document.body.style.overflow = "hidden";
    const firstInput = document.getElementById("agencyName");
    if (firstInput) firstInput.focus();
  }

  function closeModal() {
    if (!signupModal) return;
    signupModal.setAttribute("hidden", "");
    document.body.style.overflow = "";
  }

  openModalBtns.forEach((btn) => btn.addEventListener("click", openModal));
  if (closeModalBtn) closeModalBtn.addEventListener("click", closeModal);
  if (doneModalBtn) doneModalBtn.addEventListener("click", closeModal);

  if (signupModal) {
    signupModal.addEventListener("click", (event) => {
      if (event.target === signupModal) {
        closeModal();
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && signupModal && !signupModal.hasAttribute("hidden")) {
      closeModal();
    }
  });

  if (onboardingForm) {
    onboardingForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const agency = document.getElementById("agencyName").value.trim() || "Sua agência";
      const qty = Math.max(1, Number(modalAccountsInput?.value) || 1);
      const total = brlFormatter.format(qty * PRICE_PER_ADVERTISER);

      if (modalSuccessText) {
        modalSuccessText.textContent = `${agency}, esta é uma demonstração do projeto fictício KR Insights: sua simulação para ${qty} ${
          qty === 1 ? "anunciante" : "anunciantes"
        } (${total}/mês) foi registrada localmente.`;
      }

      if (modalFormContainer) modalFormContainer.setAttribute("hidden", "");
      if (modalSuccessContainer) modalSuccessContainer.removeAttribute("hidden");
    });
  }
})();
