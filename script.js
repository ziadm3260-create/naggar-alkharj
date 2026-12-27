(() => {
  "use strict";

  const REVIEWS_STORAGE_KEY = "abu_ziyad_carpentry_reviews_v1";

  // -------------------------------------------------------
  // Mobile Hamburger Menu
  // -------------------------------------------------------
  const navToggle = document.getElementById("nav-toggle");
  const primaryNav = document.getElementById("primary-nav");

  function closeMobileNav() {
    if (!navToggle || !primaryNav) return;
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "فتح القائمة الرئيسية");
    primaryNav.classList.remove("is-open");
  }

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", () => {
      const isExpanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!isExpanded));
      navToggle.setAttribute("aria-label", isExpanded ? "فتح القائمة الرئيسية" : "إغلاق القائمة الرئيسية");
      primaryNav.classList.toggle("is-open", !isExpanded);
    });

    primaryNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMobileNav);
    });

    document.addEventListener("click", (event) => {
      if (
        primaryNav.classList.contains("is-open") &&
        !primaryNav.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        closeMobileNav();
      }
    });
  }

  // -------------------------------------------------------
  // Portfolio Lightbox Modal
  // -------------------------------------------------------
  const lightbox = document.getElementById("portfolio-lightbox");
  const lightboxBackdrop = document.getElementById("lightbox-backdrop");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxImg = document.getElementById("lightbox-image");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxTag = document.getElementById("lightbox-tag");
  const projectTriggers = document.querySelectorAll(".video-card-trigger");
  let lastFocusedTrigger = null;

  function openLightbox(trigger) {
    if (!lightbox || !lightboxImg || !lightboxTitle || !lightboxTag) return;
    const { title, tag, image } = trigger.dataset;

    lastFocusedTrigger = trigger;
    lightboxImg.src = image || "";
    lightboxImg.alt = title || "صورة المشروع";
    lightboxTitle.textContent = title || "";
    lightboxTag.textContent = tag || "";
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lightboxImg) lightboxImg.src = "";
    if (lastFocusedTrigger) {
      lastFocusedTrigger.focus();
      lastFocusedTrigger = null;
    }
  }

  projectTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => openLightbox(trigger));
  });

  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }
  if (lightboxBackdrop) {
    lightboxBackdrop.addEventListener("click", closeLightbox);
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeLightbox();
      closeMobileNav();
    }
  });

  // -------------------------------------------------------
  // Customer Reviews (localStorage + Interactive Star Rating)
  // -------------------------------------------------------
  const reviewsListEl = document.getElementById("reviews-list");
  const reviewForm = document.getElementById("review-form");
  const reviewNameInput = document.getElementById("review-name");
  const reviewCommentInput = document.getElementById("review-comment");
  const reviewRatingInput = document.getElementById("review-rating");
  const reviewNameError = document.getElementById("review-name-error");
  const reviewCommentError = document.getElementById("review-comment-error");
  const reviewSuccessBanner = document.getElementById("review-success");
  const starButtons = document.querySelectorAll("#star-rating-input .star-btn");
  const ratingLabel = document.getElementById("rating-label");

  function loadStoredReviews() {
    try {
      const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveStoredReviews(reviews) {
    try {
      localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviews));
    } catch {
      // Ignore storage quota or private mode errors cleanly
    }
  }

  function buildStarsText(rating) {
    const safeRating = Math.min(5, Math.max(1, Number(rating) || 5));
    return "★".repeat(safeRating) + "☆".repeat(5 - safeRating);
  }

  function createReviewCard(review, index) {
    const card = document.createElement("article");
    card.className = "review-card";

    const top = document.createElement("div");
    top.className = "review-card-top";

    const info = document.createElement("div");
    info.className = "reviewer-info";

    const avatar = document.createElement("span");
    avatar.className = "reviewer-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = (review.name || "ع").trim().charAt(0);

    const nameBlock = document.createElement("div");
    const nameEl = document.createElement("h3");
    nameEl.className = "reviewer-name";
    nameEl.textContent = review.name;

    const dateEl = document.createElement("span");
    dateEl.className = "review-date";
    dateEl.textContent = review.date || "عميل في الخرج";

    nameBlock.append(nameEl, dateEl);
    info.append(avatar, nameBlock);

    const stars = document.createElement("div");
    stars.className = "review-stars";
    stars.setAttribute("aria-label", `تقييم ${review.rating} من 5 نجوم`);
    stars.textContent = buildStarsText(review.rating);

    top.append(info, stars);

    const commentEl = document.createElement("p");
    commentEl.className = "review-comment";
    commentEl.textContent = review.comment;

    const footer = document.createElement("div");
    footer.className = "review-card-footer";

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "review-delete-btn";
    deleteBtn.setAttribute("aria-label", `حذف تقييم ${review.name}`);
    deleteBtn.textContent = "حذف";
    deleteBtn.addEventListener("click", () => {
      const currentReviews = loadStoredReviews();
      currentReviews.splice(index, 1);
      saveStoredReviews(currentReviews);
      renderReviews();
    });

    footer.appendChild(deleteBtn);
    card.append(top, commentEl, footer);
    return card;
  }

  function renderReviews() {
    if (!reviewsListEl) return;
    reviewsListEl.innerHTML = "";

    const userReviews = loadStoredReviews();

    if (userReviews.length === 0) {
      const emptyState = document.createElement("div");
      emptyState.className = "reviews-empty";
      const emptyText = document.createElement("p");
      emptyText.textContent = "لا توجد تقييمات بعد. كن أول من يشارك تجربته مع أبو زياد.";
      emptyState.appendChild(emptyText);
      reviewsListEl.appendChild(emptyState);
      return;
    }

    userReviews.forEach((review, index) => {
      reviewsListEl.appendChild(createReviewCard(review, index));
    });
  }

  function updateStarUI(selectedValue, hoverValue = 0) {
    const displayValue = hoverValue || selectedValue;
    starButtons.forEach((btn) => {
      const btnVal = Number(btn.dataset.value);
      btn.classList.toggle("is-active", btnVal <= selectedValue);
      btn.classList.toggle("is-hovered", hoverValue > 0 && btnVal <= displayValue);
      btn.setAttribute("aria-checked", String(btnVal === selectedValue));
    });
    if (ratingLabel) {
      ratingLabel.textContent = `${selectedValue} من 5`;
    }
  }

  if (starButtons.length > 0 && reviewRatingInput) {
    let selectedRating = Number(reviewRatingInput.value) || 5;
    updateStarUI(selectedRating);

    starButtons.forEach((btn) => {
      const val = Number(btn.dataset.value);

      btn.addEventListener("click", () => {
        selectedRating = val;
        reviewRatingInput.value = String(selectedRating);
        updateStarUI(selectedRating);
      });

      btn.addEventListener("mouseenter", () => {
        updateStarUI(selectedRating, val);
      });

      btn.addEventListener("mouseleave", () => {
        updateStarUI(selectedRating, 0);
      });
    });
  }

  if (reviewForm) {
    reviewForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const name = reviewNameInput.value.trim();
      const comment = reviewCommentInput.value.trim();
      const rating = Math.min(5, Math.max(1, Number(reviewRatingInput.value) || 5));

      let isValid = true;
      reviewNameError.textContent = "";
      reviewCommentError.textContent = "";
      reviewNameInput.classList.remove("is-invalid");
      reviewCommentInput.classList.remove("is-invalid");
      if (reviewSuccessBanner) reviewSuccessBanner.hidden = true;

      if (name.length < 2) {
        reviewNameError.textContent = "يرجى إدخال الاسم بشكل صحيح.";
        reviewNameInput.classList.add("is-invalid");
        isValid = false;
      }

      if (comment.length < 5) {
        reviewCommentError.textContent = "يرجى كتابة تعليق لا يقل عن 5 أحرف.";
        reviewCommentInput.classList.add("is-invalid");
        isValid = false;
      }

      if (!isValid) return;

      const todayFormatted = new Intl.DateTimeFormat("ar-SA", {
        year: "numeric",
        month: "long",
        day: "numeric"
      }).format(new Date());

      const newReview = {
        name,
        rating,
        comment,
        date: `تقييم جديد • ${todayFormatted}`
      };

      const stored = loadStoredReviews();
      stored.unshift(newReview);
      saveStoredReviews(stored);
      renderReviews();

      reviewForm.reset();
      reviewRatingInput.value = "5";
      updateStarUI(5);
      if (reviewSuccessBanner) {
        reviewSuccessBanner.hidden = false;
      }
    });
  }

  renderReviews();

  // Footer dynamic year
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
