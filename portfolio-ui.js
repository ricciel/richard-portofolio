(() => {
  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  const pageType = document.body.dataset.page || "home";

  const escapeHtml = (str) =>
    String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el && val !== undefined) el.textContent = val;
  };

  // =========================================================================
  // AUTO + MANUAL LANGUAGE ENGINE (EN / ID)
  // =========================================================================
  function detectInitialLanguage() {
    const saved = localStorage.getItem("richard_portfolio_lang");
    if (saved === "en" || saved === "id") return saved;
    const langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "en"];
    return langs.some((l) => String(l).toLowerCase().startsWith("id")) ? "id" : "en";
  }

  let currentLang = detectInitialLanguage();
  let currentWorkFilter = "all";
  let currentVideoFilter = "all";
  let currentGalleryFilter = "all";
  let currentGalleryView = "grid";
  let activeGalleryIndex = -1;
  let activeCaseWork = null;

  const t = () => data.i18n[currentLang] || data.i18n.en;

  // =========================================================================
  // RENDER PAGE IN ACTIVE LANGUAGE
  // =========================================================================
  function renderAll() {
    const langData = t();
    document.documentElement.lang = currentLang;

    // Language switch active state
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === currentLang);
    });

    // Shared Nav & Footer
    setText("navMonogram", data.brand.monogram);
    setText("navBrandName", data.brand.name);
    setText("navBrandTagline", langData.nav.tagline);
    setText("navAskAi", langData.nav.askAi);

    document.querySelectorAll("[data-i18n-nav]").forEach((el) => {
      const key = el.getAttribute("data-i18n-nav");
      if (langData.nav[key]) el.textContent = langData.nav[key];
    });

    setText("footerEyebrow", langData.footer.eyebrow);
    const footerTitle = document.getElementById("footerTitle");
    if (footerTitle) {
      footerTitle.innerHTML = `${escapeHtml(langData.footer.titleStart)} <em class="gold-italic">${escapeHtml(langData.footer.titleAccent)}</em>`;
    }
    setText("footerSubtext", langData.footer.subtext);
    setText("footerEmailText", data.brand.email);
    setText("copyHint", langData.footer.copyHint);
    setText("footerCopyright", `© ${new Date().getFullYear()} ${data.brand.name.toUpperCase()}. ALL RIGHTS RESERVED.`);

    const waBtn = document.getElementById("whatsappBtn");
    if (waBtn) {
      waBtn.href = data.brand.whatsappUrl;
      waBtn.innerHTML = `<span>WhatsApp · ${escapeHtml(data.brand.phoneDisplay)}</span>`;
    }
    const igBtn = document.getElementById("instagramBtn");
    if (igBtn) {
      igBtn.href = data.brand.instagramUrl;
      igBtn.innerHTML = `<span>Instagram · ${escapeHtml(data.brand.instagramHandle)}</span>`;
    }
    const igArchiveBtn = document.getElementById("igArchiveBtn");
    if (igArchiveBtn && data.brand.archiveInstagramUrl) {
      igArchiveBtn.href = data.brand.archiveInstagramUrl;
      igArchiveBtn.innerHTML = `<span>IG Archive · ${escapeHtml(data.brand.archiveInstagramHandle)}</span>`;
    }

    const footerSocials = document.getElementById("footerSocials");
    if (footerSocials) {
      footerSocials.innerHTML = data.brand.socials
        .map((s) => `<a href="${s.href}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.label)}</a>`)
        .join("");
    }

    // Concierge text labels
    setText("drawerTitle", langData.concierge.cardTitle);
    setText("inlineConciergeTitle", langData.concierge.cardTitle);
    setText("floatingLabel", currentLang === "id" ? "Tanya AI Richard" : "Ask Richard AI");
    setText("drawerSendBtn", langData.concierge.sendBtn);
    setText("inlineSendBtn", langData.concierge.sendBtn);
    const drawerInput = document.getElementById("drawerInput");
    if (drawerInput) drawerInput.placeholder = langData.concierge.placeholder;
    const inlineInput = document.getElementById("inlineConciergeInput");
    if (inlineInput) inlineInput.placeholder = langData.concierge.placeholder;

    populatePromptChips("drawerQuickPrompts", langData.concierge.suggestedPrompts);

    if (pageType === "home") {
      renderHomePage(langData);
    } else if (pageType === "videos") {
      renderVideosPage(langData);
    } else if (pageType === "gallery") {
      renderGalleryPage(langData);
    }

    // If user hasn't sent messages yet, update welcome greeting to active language
    if (conciergeState.messages.length === 1 && conciergeState.messages[0].role === "assistant") {
      conciergeState.messages[0].text = langData.concierge.welcomeMessage;
    }
    updateModeBadges();
    renderMessages();
  }

  function renderHomePage(langData) {
    // Hero
    setText("heroLocation", langData.hero.location);
    setText("heroSubtitle", langData.hero.subcopy);
    setText("heroCtaPrimary", langData.hero.ctaPrimary);
    setText("heroCtaVideos", langData.hero.ctaVideos);
    setText("heroCtaSecondary", langData.hero.ctaSecondary);
    setText("heroBadgeTag", langData.hero.badgeTag);
    setText("heroBadgeTitle", langData.hero.badgeTitle);

    const heroTitle = document.getElementById("heroTitle");
    if (heroTitle) {
      const lines = langData.hero.headline;
      heroTitle.innerHTML = lines
        .map((line, i) => (i === lines.length - 1 ? `<em class="gold-italic">${escapeHtml(line)}</em>` : escapeHtml(line)))
        .join("<br />");
    }

    const heroStats = document.getElementById("heroStats");
    if (heroStats) {
      heroStats.innerHTML = langData.hero.stats
        .map(
          (s) => `
          <div class="stat-item">
            <strong>${escapeHtml(s.value)}</strong>
            <span>${escapeHtml(s.label)}</span>
          </div>`
        )
        .join("");
    }

    // Marquee
    const marqueeTrack = document.getElementById("marqueeTrack");
    if (marqueeTrack) {
      const items = [...langData.marquee, ...langData.marquee];
      marqueeTrack.innerHTML = items
        .map((text) => `<span class="marquee-item">${escapeHtml(text)} <span class="marquee-dot">✦</span></span>`)
        .join("");
    }

    // Works Section
    setText("worksEyebrow", langData.worksSection.eyebrow);
    const worksTitle = document.getElementById("worksTitle");
    if (worksTitle) {
      worksTitle.innerHTML = `${escapeHtml(langData.worksSection.titleStart)} <em class="gold-italic">${escapeHtml(langData.worksSection.titleAccent)}</em>`;
    }

    const filterBar = document.getElementById("worksFilterBar");
    if (filterBar) {
      filterBar.innerHTML = langData.worksSection.filters
        .map(
          (f) =>
            `<button type="button" class="filter-pill ${f.key === currentWorkFilter ? "active" : ""}" data-filter="${f.key}">${escapeHtml(f.label)}</button>`
        )
        .join("");
      filterBar.querySelectorAll(".filter-pill").forEach((pill) => {
        pill.addEventListener("click", () => {
          currentWorkFilter = pill.dataset.filter || "all";
          renderWorksList(langData);
          filterBar.querySelectorAll(".filter-pill").forEach((p) => {
            p.classList.toggle("active", p.dataset.filter === currentWorkFilter);
          });
        });
      });
    }
    renderWorksList(langData);

    // Video Teaser Banner
    setText("videoBannerTag", langData.worksSection.videoBannerTag);
    setText("videoBannerTitle", langData.worksSection.videoBannerTitle);
    setText("videoBannerDesc", langData.worksSection.videoBannerDesc);
    setText("videoBannerBtn", langData.worksSection.videoBannerBtn);
    setText("galleryBannerBtn", langData.worksSection.galleryBannerBtn);
    setText("modalFeaturedLabel", langData.worksSection.modalFeaturedLabel);
    setText("modalDeliverablesLabel", langData.worksSection.modalDeliverablesLabel);
    setText("askAboutCaseBtn", langData.worksSection.modalAskBtn);

    // Disciplines & Software
    setText("discEyebrow", langData.disciplinesSection.eyebrow);
    const discTitle = document.getElementById("discTitle");
    if (discTitle) {
      discTitle.innerHTML = `${escapeHtml(langData.disciplinesSection.titleStart)} <em class="gold-italic">${escapeHtml(langData.disciplinesSection.titleAccent)}</em>`;
    }
    setText("discAside", langData.disciplinesSection.aside);

    const softwareDock = document.getElementById("softwareDock");
    if (softwareDock) {
      softwareDock.innerHTML = langData.tools
        .map(
          (tool) => `
          <div class="software-card">
            <div class="software-badge">${escapeHtml(tool.code)}</div>
            <div class="software-info">
              <strong>${escapeHtml(tool.name)}</strong>
              <span>${escapeHtml(tool.role)}</span>
            </div>
          </div>`
        )
        .join("");
    }

    const disciplinesList = document.getElementById("disciplinesList");
    if (disciplinesList) {
      disciplinesList.innerHTML = langData.disciplines
        .map(
          (d) => `
          <div class="discipline-row">
            <span class="discipline-numeral">${escapeHtml(d.index)}</span>
            <div>
              <h3 class="discipline-title">${escapeHtml(d.title)}</h3>
              <p class="discipline-sub">${escapeHtml(d.subtitle)}</p>
            </div>
            <ul class="discipline-points">
              ${d.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}
            </ul>
            <span class="mono-tag gold-text discipline-timeline">${escapeHtml(d.timeline)}</span>
          </div>`
        )
        .join("");
    }

    // Journey & Credentials
    setText("journeyEyebrow", langData.journeySection.eyebrow);
    setText("manifestoQuote", `“${langData.journeySection.manifesto}”`);
    setText("aboutNarrative", langData.journeySection.aboutText);
    setText("expHeading", langData.journeySection.expHeading);
    setText("eduHeading", langData.journeySection.eduHeading);
    setText("certHeading", langData.journeySection.certHeading);

    const expEl = document.getElementById("experienceTimeline");
    if (expEl) {
      expEl.innerHTML = langData.journeySection.experience
        .map(
          (exp) => `
          <article class="timeline-card">
            <span class="mono-tag gold-text">${escapeHtml(exp.period)}</span>
            <h4>${escapeHtml(exp.role)}</h4>
            <div class="timeline-org">${escapeHtml(exp.org)}</div>
            <ul class="timeline-points">
              ${exp.points.map((pt) => `<li>${escapeHtml(pt)}</li>`).join("")}
            </ul>
          </article>`
        )
        .join("");
    }

    const eduEl = document.getElementById("educationList");
    if (eduEl) {
      eduEl.innerHTML = langData.journeySection.education
        .map(
          (edu) => `
          <article class="edu-card">
            <span class="mono-tag gold-text">${escapeHtml(edu.period)}</span>
            <h4>${escapeHtml(edu.title)}</h4>
            <div class="timeline-org">${escapeHtml(edu.institution)}</div>
          </article>`
        )
        .join("");
    }

    const certEl = document.getElementById("certList");
    if (certEl) {
      certEl.innerHTML = langData.journeySection.certifications.map((c) => `<li>${escapeHtml(c)}</li>`).join("");
    }

    // Concierge Section
    setText("conciergeEyebrow", langData.concierge.eyebrow);
    const cTitle = document.getElementById("conciergeTitle");
    if (cTitle) {
      cTitle.innerHTML = `${escapeHtml(langData.concierge.titleStart)} <em class="gold-italic">${escapeHtml(langData.concierge.titleAccent)}</em>`;
    }
    setText("conciergeLead", langData.concierge.lead);
    setText("conciergeTryAsking", langData.concierge.tryAsking);
    setText("openConciergeFull", langData.concierge.expandBtn);
    populatePromptChips("inlinePromptChips", langData.concierge.suggestedPrompts);
  }

  function renderWorksList(langData) {
    const worksGrid = document.getElementById("worksGrid");
    if (!worksGrid) return;
    const filtered =
      currentWorkFilter === "all"
        ? langData.works
        : langData.works.filter((w) => w.filterKey === currentWorkFilter);

    worksGrid.innerHTML = filtered
      .map(
        (work) => `
        <article class="work-card ${work.aspect === "featured" || filtered.length === 1 ? "featured" : ""}" data-work-id="${work.id}" tabindex="0">
          <div class="work-media">
            <img src="${work.image}" alt="${escapeHtml(work.title)} showcase" loading="lazy" />
          </div>
          <div class="work-content">
            <div>
              <div class="work-meta">
                <span class="mono-tag gold-text">${escapeHtml(work.number)} / ${escapeHtml(work.category)}</span>
                <span class="mono-tag">${escapeHtml(work.year)}</span>
              </div>
              <h3 class="work-title">${escapeHtml(work.title)}</h3>
              <p class="work-summary">${escapeHtml(work.summary)}</p>
            </div>
            <div>
              <div class="work-metrics">
                ${work.metrics.slice(0, 2).map((m) => `<span class="metric-chip">${escapeHtml(m)}</span>`).join("")}
              </div>
              <span class="work-cta">${escapeHtml(langData.worksSection.ctaCard)}</span>
            </div>
          </div>
        </article>`
      )
      .join("");

    worksGrid.querySelectorAll(".work-card").forEach((card) => {
      const open = () => openCaseModal(card.dataset.workId);
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  }

  // =========================================================================
  // DEDICATED VIDEOS & MOTION PAGE
  // =========================================================================
  function renderVideosPage(langData) {
    setText("backToPortfolioBtn", langData.videosPage.backBtn);
    setText("videosEyebrow", langData.videosPage.eyebrow);
    const vTitle = document.getElementById("videosTitle");
    if (vTitle) {
      vTitle.innerHTML = `${escapeHtml(langData.videosPage.titleStart)} <em class="gold-italic">${escapeHtml(langData.videosPage.titleAccent)}</em>`;
    }
    setText("videosLead", langData.videosPage.lead);
    setText("videoSetupTitle", langData.videosPage.setupBannerTitle);
    setText("videoSetupBody", langData.videosPage.setupBannerBody);

    const vFilterBar = document.getElementById("videosFilterBar");
    if (vFilterBar) {
      vFilterBar.innerHTML = langData.videosPage.filters
        .map(
          (f) =>
            `<button type="button" class="filter-pill ${f.key === currentVideoFilter ? "active" : ""}" data-vfilter="${f.key}">${escapeHtml(f.label)}</button>`
        )
        .join("");
      vFilterBar.querySelectorAll(".filter-pill").forEach((pill) => {
        pill.addEventListener("click", () => {
          currentVideoFilter = pill.dataset.vfilter || "all";
          renderVideoCards(langData);
          vFilterBar.querySelectorAll(".filter-pill").forEach((p) => {
            p.classList.toggle("active", p.dataset.vfilter === currentVideoFilter);
          });
        });
      });
    }

    renderVideoCards(langData);
  }

  function renderVideoCards(langData) {
    const grid = document.getElementById("videosGrid");
    if (!grid) return;

    const list =
      currentVideoFilter === "all"
        ? langData.videos
        : langData.videos.filter((v) => v.category === currentVideoFilter);

    grid.innerHTML = list
      .map(
        (v) => `
        <article class="video-card" data-video-id="${v.id}">
          <div class="video-thumb-wrap" tabindex="0">
            ${
              v.src
                ? `<video src="${v.src}#t=0.5" muted playsinline preload="metadata"></video>`
                : `<img src="${v.poster}" alt="${escapeHtml(v.title)}" loading="lazy" />`
            }
            <div class="video-play-overlay">
              <span class="play-disc" aria-hidden="true">▶</span>
            </div>
          </div>
          <div class="video-card-body">
            <div class="work-meta">
              <span class="mono-tag gold-text">${escapeHtml(v.number)} / ${escapeHtml(v.duration)}</span>
              <span class="mono-tag">${escapeHtml(v.year)}</span>
            </div>
            <h3>${escapeHtml(v.title)}</h3>
            <p>${escapeHtml(v.description)}</p>
            <div class="work-metrics">
              <span class="metric-chip">${escapeHtml(v.tools)}</span>
            </div>
            <button type="button" class="btn-mini-gold video-open-btn">${escapeHtml(langData.videosPage.watchTheater)}</button>
          </div>
        </article>`
      )
      .join("");

    grid.querySelectorAll(".video-card").forEach((card) => {
      const id = card.dataset.videoId;
      const open = () => openVideoTheater(id);
      card.querySelector(".video-thumb-wrap")?.addEventListener("click", open);
      card.querySelector(".video-open-btn")?.addEventListener("click", open);
    });
  }

  const theaterModal = document.getElementById("videoTheaterModal");
  function openVideoTheater(videoId) {
    const langData = t();
    const vid = langData.videos.find((v) => v.id === videoId);
    if (!vid || !theaterModal) return;

    const wrap = document.getElementById("theaterPlayerWrap");
    if (wrap) {
      if (vid.src) {
        wrap.innerHTML = `<video src="${vid.src}" controls autoplay playsinline></video>`;
      } else if (vid.embedUrl) {
        wrap.innerHTML = `<iframe src="${vid.embedUrl}" title="${escapeHtml(vid.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
      } else {
        wrap.innerHTML = `
          <div class="theater-placeholder">
            <strong>${escapeHtml(vid.title)}</strong>
            <p>${escapeHtml(langData.videosPage.setupBannerBody)}</p>
          </div>`;
      }
    }

    setText("theaterMeta", `${vid.number} / ${vid.duration} · ${vid.year}`);
    setText("theaterTools", vid.tools);
    setText("theaterTitle", vid.title);
    setText("theaterDesc", vid.description);

    theaterModal.classList.add("open");
    theaterModal.setAttribute("aria-hidden", "false");
  }

  function closeVideoTheater() {
    if (!theaterModal) return;
    const wrap = document.getElementById("theaterPlayerWrap");
    if (wrap) wrap.innerHTML = "";
    theaterModal.classList.remove("open");
    theaterModal.setAttribute("aria-hidden", "true");
  }

  document.getElementById("closeTheaterModal")?.addEventListener("click", closeVideoTheater);
  theaterModal?.addEventListener("click", (e) => {
    if (e.target === theaterModal) closeVideoTheater();
  });

  // =========================================================================
  // DEDICATED GOOGLE DRIVE GALLERY PAGE & LIGHTBOX
  // =========================================================================
  function getFilteredGalleryItems() {
    const items = data.galleryItems || [];
    if (currentGalleryFilter === "all") return items;
    return items.filter((item) => item.type === currentGalleryFilter);
  }

  function driveThumbUrl(id, size = "w800") {
    return `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=${size}`;
  }

  function driveViewUrl(id) {
    return `https://drive.google.com/file/d/${encodeURIComponent(id)}/view?usp=sharing`;
  }

  function drivePreviewUrl(id) {
    return `https://drive.google.com/file/d/${encodeURIComponent(id)}/preview`;
  }

  function renderGalleryPage(langData) {
    const gp = langData.galleryPage;
    if (!gp) return;

    setText("backToPortfolioBtn", gp.backBtn);
    setText("galleryArchiveIgBtn", gp.openArchiveBtn);
    setText("galleryOpenDriveBtn", gp.openDriveBtn);
    setText("galleryEyebrow", gp.eyebrow);
    const gTitle = document.getElementById("galleryTitle");
    if (gTitle) {
      gTitle.innerHTML = `${escapeHtml(gp.titleStart)} <em class="gold-italic">${escapeHtml(gp.titleAccent)}</em>`;
    }
    setText("galleryLead", gp.lead);
    setText("galleryBannerTitle", gp.bannerTitle);
    setText("galleryBannerBody", gp.bannerBody);
    setText("viewGridBtn", gp.viewGridLabel);
    setText("viewDriveBtn", gp.viewDriveLabel);
    setText("lightboxDriveLink", gp.openOriginalBtn);

    const driveBtn = document.getElementById("galleryOpenDriveBtn");
    if (driveBtn && data.brand.galleryDriveUrl) driveBtn.href = data.brand.galleryDriveUrl;
    const archBtn = document.getElementById("galleryArchiveIgBtn");
    if (archBtn && data.brand.archiveInstagramUrl) archBtn.href = data.brand.archiveInstagramUrl;

    const gFilterBar = document.getElementById("galleryFilterBar");
    if (gFilterBar) {
      gFilterBar.innerHTML = gp.filters
        .map(
          (f) =>
            `<button type="button" class="filter-pill ${f.key === currentGalleryFilter ? "active" : ""}" data-gfilter="${f.key}">${escapeHtml(f.label)}</button>`
        )
        .join("");
      gFilterBar.querySelectorAll(".filter-pill").forEach((pill) => {
        pill.addEventListener("click", () => {
          currentGalleryFilter = pill.dataset.gfilter || "all";
          renderGalleryCards(langData);
          gFilterBar.querySelectorAll(".filter-pill").forEach((p) => {
            p.classList.toggle("active", p.dataset.gfilter === currentGalleryFilter);
          });
        });
      });
    }

    const viewGridBtn = document.getElementById("viewGridBtn");
    const viewDriveBtn = document.getElementById("viewDriveBtn");
    const gridEl = document.getElementById("galleryGrid");
    const driveWrap = document.getElementById("galleryDriveEmbed");
    const driveFrame = document.getElementById("driveEmbedFrame");

    const applyView = (view) => {
      currentGalleryView = view;
      viewGridBtn?.classList.toggle("active", view === "grid");
      viewDriveBtn?.classList.toggle("active", view === "drive");
      if (gridEl) gridEl.hidden = view !== "grid";
      if (gFilterBar) gFilterBar.style.visibility = view === "grid" ? "visible" : "hidden";
      if (driveWrap) {
        driveWrap.hidden = view !== "drive";
        if (view === "drive" && driveFrame && !driveFrame.src) {
          driveFrame.src = `https://drive.google.com/embeddedfolderview?id=${data.brand.galleryDriveFolderId}#grid`;
        }
      }
    };

    if (viewGridBtn) viewGridBtn.onclick = () => applyView("grid");
    if (viewDriveBtn) viewDriveBtn.onclick = () => applyView("drive");

    renderGalleryCards(langData);
    applyView(currentGalleryView);
  }

  function renderGalleryCards(langData) {
    const grid = document.getElementById("galleryGrid");
    if (!grid) return;
    const gp = langData.galleryPage;
    const list = getFilteredGalleryItems();

    grid.innerHTML = list
      .map((item, idx) => {
        const isVideo = item.type === "video";
        return `
        <article class="gallery-card" data-gindex="${idx}" tabindex="0" role="button" aria-label="${escapeHtml(item.title)}">
          <div class="gallery-thumb-wrap">
            <img src="${driveThumbUrl(item.id, "w800")}" alt="${escapeHtml(item.title)}" loading="lazy" />
            ${
              isVideo
                ? `<div class="video-play-overlay"><span class="play-disc" aria-hidden="true">▶</span></div>`
                : `<div class="gallery-hover-veil"><span class="mono-tag">VIEW ↗</span></div>`
            }
          </div>
          <div class="gallery-card-meta">
            <div>
              <span class="mono-tag gold-text">${escapeHtml(isVideo ? gp.videoTag : gp.photoTag)}</span>
              <h3>${escapeHtml(item.title)}</h3>
            </div>
            <span class="mono-tag gallery-date">${escapeHtml(item.date)}</span>
          </div>
        </article>`;
      })
      .join("");

    grid.querySelectorAll(".gallery-card").forEach((card) => {
      const idx = Number(card.dataset.gindex);
      const open = () => openGalleryLightbox(idx);
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  }

  const lightboxModal = document.getElementById("galleryLightbox");
  function openGalleryLightbox(index) {
    const list = getFilteredGalleryItems();
    if (!lightboxModal || !list.length) return;
    activeGalleryIndex = (index + list.length) % list.length;
    const item = list[activeGalleryIndex];
    const gp = t().galleryPage;
    const stage = document.getElementById("lightboxStage");

    if (stage) {
      if (item.type === "video") {
        stage.innerHTML = `<iframe src="${drivePreviewUrl(item.id)}" title="${escapeHtml(item.title)}" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
      } else {
        stage.innerHTML = `<img src="${driveThumbUrl(item.id, "w1600")}" alt="${escapeHtml(item.title)}" />`;
      }
    }

    setText(
      "lightboxMeta",
      `${String(activeGalleryIndex + 1).padStart(2, "0")} / ${String(list.length).padStart(2, "0")} · ${item.type === "video" ? gp.videoTag : gp.photoTag}`
    );
    setText("lightboxDate", item.date);
    setText("lightboxTitle", item.title);
    setText("lightboxFilename", item.filename);
    const link = document.getElementById("lightboxDriveLink");
    if (link) link.href = driveViewUrl(item.id);

    lightboxModal.classList.add("open");
    lightboxModal.setAttribute("aria-hidden", "false");
  }

  function closeGalleryLightbox() {
    if (!lightboxModal) return;
    const stage = document.getElementById("lightboxStage");
    if (stage) stage.innerHTML = "";
    lightboxModal.classList.remove("open");
    lightboxModal.setAttribute("aria-hidden", "true");
    activeGalleryIndex = -1;
  }

  document.getElementById("closeLightboxModal")?.addEventListener("click", closeGalleryLightbox);
  document.getElementById("lightboxPrevBtn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    openGalleryLightbox(activeGalleryIndex - 1);
  });
  document.getElementById("lightboxNextBtn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    openGalleryLightbox(activeGalleryIndex + 1);
  });
  lightboxModal?.addEventListener("click", (e) => {
    if (e.target === lightboxModal) closeGalleryLightbox();
  });

  // =========================================================================
  // CASE STUDY MODAL
  // =========================================================================
  const caseModal = document.getElementById("caseModal");
  function openCaseModal(workId) {
    const langData = t();
    const work = langData.works.find((w) => w.id === workId);
    if (!work || !caseModal) return;
    activeCaseWork = work;

    const modalImg = document.getElementById("modalImage");
    modalImg.src = work.image;
    modalImg.alt = work.title;
    setText("modalNumberCategory", `${work.number} / ${work.category}`);
    setText("modalClientYear", `${work.client} · ${work.year}`);
    setText("modalTitle", work.title);
    setText("modalStory", work.story);

    document.getElementById("modalMetrics").innerHTML = work.metrics.map((m) => `<li>${escapeHtml(m)}</li>`).join("");
    document.getElementById("modalDeliverables").innerHTML = work.deliverables
      .map((d) => `<span class="metric-chip">${escapeHtml(d)}</span>`)
      .join("");

    caseModal.classList.add("open");
    caseModal.setAttribute("aria-hidden", "false");
  }

  function closeCaseModal() {
    if (!caseModal) return;
    caseModal.classList.remove("open");
    caseModal.setAttribute("aria-hidden", "true");
  }

  document.getElementById("closeCaseModal")?.addEventListener("click", closeCaseModal);
  caseModal?.addEventListener("click", (e) => {
    if (e.target === caseModal) closeCaseModal();
  });

  document.getElementById("askAboutCaseBtn")?.addEventListener("click", () => {
    const work = activeCaseWork;
    closeCaseModal();
    openConciergeDrawer();
    if (work) {
      const prompt =
        currentLang === "id"
          ? `Ceritakan lebih detail karya di kategori ${work.category} (${work.title}) milik Richard.`
          : `Tell me more about Richard's ${work.category} collection (${work.title}).`;
      sendConciergeMessage(prompt);
    }
  });

  // =========================================================================
  // COPY EMAIL & LANGUAGE BUTTON EVENTS
  // =========================================================================
  const copyBtn = document.getElementById("copyEmailBtn");
  const copyHint = document.getElementById("copyHint");
  if (copyBtn && copyHint) {
    copyBtn.addEventListener("click", async () => {
      const langData = t();
      try {
        await navigator.clipboard.writeText(data.brand.email);
        copyHint.textContent = langData.footer.copiedHint;
        setTimeout(() => {
          copyHint.textContent = t().footer.copyHint;
        }, 1800);
      } catch {
        window.location.href = `mailto:${data.brand.email}`;
      }
    });
  }

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = btn.dataset.lang;
      if (next === "en" || next === "id") {
        currentLang = next;
        localStorage.setItem("richard_portfolio_lang", next);
        renderAll();
      }
    });
  });

  // --- Cursor Spotlight & Scroll Reveal ---
  const cursorGlow = document.getElementById("cursorGlow");
  if (cursorGlow && window.matchMedia("(hover: hover)").matches) {
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 3;
    let currentX = targetX;
    let currentY = targetY;

    window.addEventListener("mousemove", (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
    });

    const tick = () => {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      cursorGlow.style.transform = `translate(${currentX}px, ${currentY}px) translate(-50%, -50%)`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  // =========================================================================
  // RICHARD'S AI CONCIERGE (Gemini Interactions API + Bilingual Demo Mode)
  // =========================================================================
  const conciergeState = {
    interactionId: null,
    activeModel: "Gemini AI",
    tempApiKey: "",
    mode: "checking",
    messages: [{ role: "assistant", text: t().concierge.welcomeMessage }],
    busy: false
  };

  const inlineMessagesEl = document.getElementById("inlineConciergeMessages");
  const drawerMessagesEl = document.getElementById("drawerMessages");
  const inlineModeBadge = document.getElementById("inlineModeBadge");
  const drawerModeBadge = document.getElementById("drawerModeBadge");
  const conciergeDrawer = document.getElementById("conciergeDrawer");

  function updateModeBadges() {
    const label =
      conciergeState.mode === "live"
        ? `Live · ${conciergeState.activeModel || "Gemini AI"}`
        : conciergeState.mode === "byok"
          ? "Preview Key · Gemini 4 Hydrogen"
          : currentLang === "id"
            ? "Mode Demo Interaktif (Siap untuk GEMINI_API_KEY)"
            : "Interactive Demo Mode (Ready for GEMINI_API_KEY)";
    if (inlineModeBadge) inlineModeBadge.textContent = label;
    if (drawerModeBadge) drawerModeBadge.textContent = label;
  }

  function renderMessages() {
    const typingLabel = currentLang === "id" ? "Concierge sedang mengetik…" : "Concierge is composing…";
    const html =
      conciergeState.messages
        .map((m) => `<div class="msg ${m.role === "user" ? "msg-user" : "msg-assistant"}">${escapeHtml(m.text)}</div>`)
        .join("") +
      (conciergeState.busy ? `<div class="msg msg-assistant msg-typing">${typingLabel}</div>` : "");

    if (inlineMessagesEl) {
      inlineMessagesEl.innerHTML = html;
      inlineMessagesEl.scrollTop = inlineMessagesEl.scrollHeight;
    }
    if (drawerMessagesEl) {
      drawerMessagesEl.innerHTML = html;
      drawerMessagesEl.scrollTop = drawerMessagesEl.scrollHeight;
    }
  }

  async function detectBackend() {
    if (window.location.protocol === "file:") {
      conciergeState.mode = "demo";
      updateModeBadges();
      return;
    }
    try {
      const res = await fetch("/api/concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: "" })
      });
      conciergeState.mode = res.status === 400 ? "live" : "demo";
    } catch {
      conciergeState.mode = "demo";
    }
    updateModeBadges();
  }

  function buildPortfolioContextPayload() {
    const langData = t();
    return {
      brand: data.brand,
      works: langData.works,
      tools: langData.tools,
      disciplines: langData.disciplines,
      journey: langData.journeySection,
      videos: langData.videos
    };
  }

  function generateDemoReply(userText) {
    const q = userText.toLowerCase();
    const isIndo =
      currentLang === "id" ||
      /(apa|siapa|bagaimana|gimana|berapa|cocok|mau|bisa|proyek|project|layanan|cerita|karya|pengalaman|software|bahasa)/.test(q);

    if (q.includes("poster") || q.includes("branding") || q.includes("print") || q.includes("karya") || q.includes("vanguard") || q.includes("catfish") || q.includes("works")) {
      return isIndo
        ? `Portofolio 2026 Richard mencakup 4 pilar karya:\n• Poster Design: Lentera Festival VIXXI, The Hidden College, Celebrate the Day of Forest, Relax With Nature, Jejak Juang Persaudaraan.\n• Branding Design: Tote bag & mug Wisuda Angkatan ke-1 (22 Juni 2025) serta pouch Catfish Gold 250g.\n• Social Media: Desain kampanye & feed @attadzkir.nurghazali (Hari Santri Nasional, Marhaban Ya Ramadan, dokumentasi panggung).\n• Print Design: Kartu apresiasi hitam-emas "The First Dawn — Vanguard Generation".`
        : `Richard's 2026 portfolio spans four core collections: Poster Design (Lentera Festival VIXXI, The Hidden College, Celebrate the Day of Forest), Branding Design (Class of 2025 Wisuda merchandise & Catfish Gold 250g pouch), Social Media (@attadzkir.nurghazali campaigns & stage collages), and Print Design (The First Dawn — Vanguard Generation gold-on-black cards).`;
    }

    if (q.includes("pengalaman") || q.includes("organisasi") || q.includes("experience") || q.includes("mengajar") || q.includes("cv") || q.includes("recruiter") || q.includes("summary")) {
      return isIndo
        ? `Richard Adriel Wong adalah kreator visual dengan pengalaman aktif di media & organisasi:\n• Saat Ini: Staf Kementerian Komunikasi Digital & Media Kreatif di MNCU Nation (@mncunation).\n• Saat Ini: Staf Creative Design di Mahir Bersuara (@mahir.bersuara).\n• Apr 2025 – Apr 2026: Guru Pengabdian, Staf Media Pondok & Staf Pengasuhan Santri di Pondok Pesantren At Tadzkir Nur Ghazali, Tangerang.\n• 2023 – 2024: Staf Fotografi & Dokumentasi Organisasi Santri Pondok Pesantren Rafah (meraih penghargaan khusus).\n• Sertifikasi: Kursus Mahir Dasar (KMD) Pramuka.`
        : `Richard Adriel Wong combines creative media execution with leadership and teaching experience:\n• Current: Staff, Ministry of Digital Communication & Creative Media at MNCU Nation (@mncunation).\n• Current: Creative Design Staff at Mahir Bersuara (@mahir.bersuara).\n• Apr 2025 – Apr 2026: Dedicated Teacher, Media Staff & Student Care Staff at Pondok Pesantren At Tadzkir Nur Ghazali, Tangerang.\n• 2023 – 2024: Photography & Documentation Staff at Pondok Pesantren Rafah (awarded recognition).\n• Education: Pondok Pesantren Rafah (2019–2025), SD Cinta Kasih Tzu Chi (2013–2019), KMD Pramuka certified.`;
    }

    if (q.includes("software") || q.includes("adobe") || q.includes("skill") || q.includes("bahasa") || q.includes("tool") || q.includes("language")) {
      return isIndo
        ? `Perangkat & keahlian utama Richard:\n• Creative Suite: Adobe Photoshop (Ps), Adobe Lightroom (Lr), Adobe Premiere Pro (Pr), dan Canva.\n• Office & Management: Microsoft Word, Excel, PowerPoint, Leadership, Teaching & Time Management.\n• Bahasa: Bahasa Indonesia, English, dan Arabic.`
        : `Richard's toolkit includes Adobe Photoshop (Ps), Adobe Lightroom (Lr), Adobe Premiere Pro (Pr), Canva, Microsoft Office (Word/Excel/PowerPoint), plus Leadership, Teaching, and Time Management—across Bahasa Indonesia, English, and Arabic.`;
    }

    if (q.includes("video") || q.includes("premiere") || q.includes("reel") || q.includes("pka") || q.includes("mncu")) {
      return isIndo
        ? `Karya video Premiere Pro Richard ada di halaman khusus Videos: "PKA Official After Movie" (02:40), "Idul Adha" (01:22), dan "OSIS Goes To MNCU" (02:46). Ada juga Galeri Foto & Arsip Google Drive di halaman Gallery serta IG Archive @retentionrd_.`
        : `Richard's Premiere Pro cuts on the Videos page include "PKA Official After Movie" (02:40), "Idul Adha" (01:22), and "OSIS Goes To MNCU" (02:46). You can also explore his Google Drive photo archive on the Gallery page and @retentionrd_ on Instagram.`;
    }

    return isIndo
      ? `Saat ini Concierge berjalan di Mode Demo. Kamu bisa tanya seputar karya Poster/Branding/Social Media/Print, karya video Premiere Pro, pengalaman di Pondok Pesantren At Tadzkir & Rafah, atau hubungi langsung via WhatsApp (+62 851-6114-1250) / adrielchard14@gmail.com.`
      : `The Concierge is currently in Demo Mode. Ask about Richard's Poster/Branding/Social Media/Print collections, Premiere Pro video edits, media & teaching experience, or reach out at adrielchard14@gmail.com / +62 851-6114-1250.`;
  }

  async function callBrowserGeminiPreview(message) {
    const endpoint = "https://generativelanguage.googleapis.com/v1beta/interactions";
    const systemInstruction = [
      "You are the official AI Portfolio Concierge for Richard Adriel Wong.",
      "Be concise, warm, polished, and respond in the visitor's language (Indonesian or English).",
      "Ground every fact strictly in the provided PORTFOLIO DATA.",
      `PORTFOLIO DATA: ${JSON.stringify(buildPortfolioContextPayload())}`
    ].join("\n");

    const payload = {
      model: "gemini-4-hydrogen",
      input: message,
      system_instruction: systemInstruction,
      generation_config: {
        temperature: 0.6,
        thinking_level: "low",
        max_output_tokens: 1024
      }
    };
    if (conciergeState.interactionId) {
      payload.previous_interaction_id = conciergeState.interactionId;
    }

    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": conciergeState.tempApiKey
      },
      body: JSON.stringify(payload)
    });

    if (!res.ok) throw new Error(`Gemini API HTTP ${res.status}`);
    const json = await res.json();
    conciergeState.interactionId = json.id || conciergeState.interactionId;
    const textParts = (json.outputs || []).filter((o) => o.type === "text" && o.text).map((o) => o.text);
    return json.output_text || textParts.join("\n") || "Response received.";
  }

  async function sendConciergeMessage(text) {
    const trimmed = (text || "").trim();
    if (!trimmed || conciergeState.busy) return;

    conciergeState.messages.push({ role: "user", text: trimmed });
    conciergeState.busy = true;
    renderMessages();

    try {
      let reply = "";
      if (conciergeState.tempApiKey) {
        reply = await callBrowserGeminiPreview(trimmed);
      } else if (conciergeState.mode === "live") {
        const res = await fetch("/api/concierge", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: trimmed,
            previousInteractionId: conciergeState.interactionId,
            portfolioContext: buildPortfolioContextPayload()
          })
        });
        if (!res.ok) throw new Error(`Server returned ${res.status}`);
        const json = await res.json();
        conciergeState.interactionId = json.interactionId || conciergeState.interactionId;
        if (json.model) {
          conciergeState.activeModel =
            json.model === "gemini-3.5-flash-lite"
              ? "Gemini 3.5 Flash-Lite"
              : json.model === "gemini-4-hydrogen"
                ? "Gemini 4 Hydrogen"
                : json.model;
          updateModeBadges();
        }
        reply = json.reply;
      } else {
        await new Promise((r) => setTimeout(r, 360));
        reply = generateDemoReply(trimmed);
      }
      conciergeState.messages.push({ role: "assistant", text: reply });
    } catch (err) {
      conciergeState.mode = "demo";
      updateModeBadges();
      const fallback = generateDemoReply(trimmed);
      conciergeState.messages.push({
        role: "assistant",
        text: `${fallback}\n\n(Note: Live API unavailable — ${err.message})`
      });
    } finally {
      conciergeState.busy = false;
      renderMessages();
    }
  }

  function populatePromptChips(containerId, prompts) {
    const el = document.getElementById(containerId);
    if (!el || !Array.isArray(prompts)) return;
    el.innerHTML = prompts.map((p) => `<button type="button" class="prompt-chip">${escapeHtml(p)}</button>`).join("");
    el.querySelectorAll(".prompt-chip").forEach((btn) => {
      btn.addEventListener("click", () => sendConciergeMessage(btn.textContent));
    });
  }

  const inlineForm = document.getElementById("inlineConciergeForm");
  const inlineInput = document.getElementById("inlineConciergeInput");
  if (inlineForm && inlineInput) {
    inlineForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = inlineInput.value;
      inlineInput.value = "";
      sendConciergeMessage(val);
    });
  }

  const drawerForm = document.getElementById("drawerForm");
  const drawerInput = document.getElementById("drawerInput");
  if (drawerForm && drawerInput) {
    drawerForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = drawerInput.value;
      drawerInput.value = "";
      sendConciergeMessage(val);
    });
  }

  function openConciergeDrawer() {
    if (!conciergeDrawer) return;
    conciergeDrawer.classList.add("open");
    conciergeDrawer.setAttribute("aria-hidden", "false");
    setTimeout(() => drawerInput?.focus(), 120);
  }

  function closeConciergeDrawer() {
    if (!conciergeDrawer) return;
    conciergeDrawer.classList.remove("open");
    conciergeDrawer.setAttribute("aria-hidden", "true");
  }

  ["openConciergeNav", "openConciergeHero", "openConciergeFull", "floatingConciergeBtn"].forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener("click", openConciergeDrawer);
  });

  document.getElementById("closeDrawerBtn")?.addEventListener("click", closeConciergeDrawer);
  conciergeDrawer?.addEventListener("click", (e) => {
    if (e.target === conciergeDrawer) closeConciergeDrawer();
  });

  document.getElementById("resetChatBtn")?.addEventListener("click", () => {
    conciergeState.interactionId = null;
    conciergeState.messages = [{ role: "assistant", text: t().concierge.welcomeMessage }];
    renderMessages();
  });

  const drawerSettings = document.getElementById("drawerSettings");
  document.getElementById("toggleSettingsBtn")?.addEventListener("click", () => {
    if (drawerSettings) drawerSettings.hidden = !drawerSettings.hidden;
  });

  document.getElementById("saveTempKeyBtn")?.addEventListener("click", () => {
    const key = document.getElementById("tempApiKeyInput")?.value.trim() || "";
    conciergeState.tempApiKey = key;
    conciergeState.interactionId = null;
    conciergeState.mode = key ? "byok" : "demo";
    updateModeBadges();
    if (drawerSettings) drawerSettings.hidden = true;
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeCaseModal();
      closeVideoTheater();
      closeGalleryLightbox();
      closeConciergeDrawer();
    } else if (lightboxModal?.classList.contains("open")) {
      if (e.key === "ArrowLeft") openGalleryLightbox(activeGalleryIndex - 1);
      if (e.key === "ArrowRight") openGalleryLightbox(activeGalleryIndex + 1);
    }
  });

  renderAll();
  detectBackend();
})();
