document.addEventListener("DOMContentLoaded", function () {
  // HEADER
  fetch("../templates/header.html")
    .then((res) => res.text())
    .then((data) => {
      document.getElementById("header").innerHTML = data;

      // TIMER
      const timerElement = document.getElementById("timer");

      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + 30);

      function updateTimer() {
        const now = new Date().getTime();
        const distance = targetDate - now;

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor(
          (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
        );
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        timerElement.innerHTML =
          days +
          " days: " +
          hours +
          " hours: " +
          minutes +
          " mins: " +
          seconds +
          " secs";

        if (distance < 0) {
          clearInterval(timerInterval);
          timerElement.innerHTML = "EXPIRED";
        }
      }

      updateTimer();
      const timerInterval = setInterval(updateTimer, 1000);
    });

  // FILTER
  fetch("../templates/fiter_product.html")
    .then((res) => res.text())
    .then((data) => {
      document.getElementById("filter_product").innerHTML = data;

      // HAMBURGER MENU TOGGLE
      const filterIcon = document.querySelector(".filter-hamburger-icon");
      const filterSidebar = document.querySelector(".filter-side-bar");

      if (filterIcon && filterSidebar) {
        filterIcon.addEventListener("click", (e) => {
          e.stopPropagation();
          filterSidebar.classList.toggle("active");
        });

        // Close sidebar when clicking outside
        document.addEventListener("click", (e) => {
          if (
            filterSidebar.classList.contains("active") &&
            !filterSidebar.contains(e.target) &&
            e.target !== filterIcon
          ) {
            filterSidebar.classList.remove("active");
          }
        });
      }

      // FILTER PRODUCTS
      const grid = document.getElementById("productGrid");
      const searchInput = document.getElementById("searchInput");
      const minprice = document.getElementById("minPrice");
      const maxprice = document.getElementById("maxPrice");
      const minrange = document.getElementById("minRange");
      const maxrange = document.getElementById("maxRange");
      const sliderTrack = document.getElementById("sliderTrack");
      const priceRangeText = document.getElementById("priceRangeText");
      const filterBtn = document.getElementById("filterBtn");
      const filterMessage = document.getElementById("filterMessage");
      const filters = document.getElementById("filters");
      const clearAllBtn = document.querySelector(".clear-all");
      const emailForm = document.getElementById("emailForm");
      const emailInput = document.getElementById("emailInput");

      let allProducts = [];
      let filteredProducts = [];

      fetch("../js/data.json")
        .then((res) => res.json())
        .then((products) => {
          allProducts = products;
          filteredProducts = products;
          renderProducts(filteredProducts);
        })
        .catch((err) => console.log(err));

      function renderProducts(products) {
        let cardsHTML = "";

        products.forEach((product) => {
          // ---------- PRICE ----------
          let priceHTML = "";
          if (product.priceType === "original" && product.price) {
            priceHTML = `
                                <span class="new-price">$${product.price}</span>
                                ${product.oldPrice ? `<span class="old-price">$${product.oldPrice}</span>` : ""}
                            `;
          } else if (
            product.priceType === "range" &&
            product.minPrice &&
            product.maxPrice
          ) {
            priceHTML = `
                                <span class="range-price">
                                    $${product.minPrice} – $${product.maxPrice}
                                </span>
                            `;
          } else {
            priceHTML = `<span class="range-price">Price on request</span>`;
          }
          // ---------- RATING ----------
          let ratingHTML = "";
          const rating = product.rating || 0;
          const fullStars = Math.floor(rating);
          const emptyStars = 5 - fullStars;

          for (let i = 0; i < fullStars; i++) {
            ratingHTML += `<i class="bi bi-star-fill star-filled"></i>`;
          }

          for (let i = 0; i < emptyStars; i++) {
            ratingHTML += `<i class="bi bi-star star-empty"></i>`;
          }

          // ---------- CARD ----------
          cardsHTML += `
                            <a href="../templates/product_detail.html" class="product-link">
                                <div class="product-card">
                                <div class="product-card-top-container mb-3" style="background-image: url('${product.image || "../images/placeholder.png"}');">
                                    <div class="product-card-top">
                                        <div class="product-card-top-left">
                                        ${product.off ? `<div class="off">${product.off}</div>` : ""}
                                        </div>
                                        <div class="product-card-top-right">
                                        <i class="bi bi-heart"></i>
                                        </div>
                                    </div>
                                            
                                        <div class="link-badge">
                                            ${
                                              product.link
                                                ? `<img src="${product.link || "../images/badge-2.svg"}"
                                            alt="image">`
                                                : ""
                                            }
                                        </div>
                                    
                                        ${
                                          product.badgeIcon && product.badgeText
                                            ? `<div class="badge-left">
                                                ${
                                                  product.badgeIcon
                                                    ? `<div class="badge-left-icon">
                                                    <img src="${product.badgeIcon || ""}"
                                                    alt="img">
                                                    </div>`
                                                    : ""
                                                }
                                                ${
                                                  product.badgeText
                                                    ? `<div class="badge-left-text">
                                                    ${product.badgeText || ""}
                                                    </div>`
                                                    : ""
                                                }
                                            </div>`
                                            : ""
                                        }
                                </div>
                                <div class="product-card-bottom">
                                    <h4>${product.title || "Unnamed Product"}</h4>

                                    <div class="rating">
                                        ${ratingHTML}
                                        <span class="rating-value">${rating.toFixed(0)}</span>
                                    </div>

                                    <div class="price">${priceHTML}</div>

                                    ${
                                      product.stock
                                        ? ` <div class="stock mt-2">
                                                            <div class="stock-icon">
                                                                <img src="../images/cart-white.svg" alt="img">
                                                            </div>
                                                            ${product.stock}
                                                        </div>`
                                        : ""
                                    }
                                </div>
                                </div>
                            </a>
                        `;
        });
        grid.innerHTML =
          cardsHTML || "<p class='text-center mt-2'>No products found</p>";

        // product count
        const countEL = document.getElementById("productcount");
        if (countEL) {
          countEL.textContent = `Showing all ${products.length} results`;
        }
      }

      // live search
      searchInput.addEventListener("input", (e) => {
        const value = e.target.value.toLowerCase().trim();

        const filteredProducts = allProducts.filter(
          (p) =>
            p.title?.toLowerCase().includes(value) ||
            p.category?.toLowerCase().includes(value) ||
            p.brand?.toLowerCase().includes(value),
        );

        renderProducts(filteredProducts);
      });

      // filter price
      const maxPriceLimit = Number(minrange.max);

      function updatePriceUI() {
        let minVal = Number(minrange.value);
        let maxVal = Number(maxrange.value);

        if (minVal > maxVal) {
          [minVal, maxVal] = [maxVal, minVal];
        }

        minrange.value = minVal;
        maxrange.value = maxVal;

        minprice.value = minVal;
        maxprice.value = maxVal;

        priceRangeText.textContent = `Price: $${minVal} - $${maxVal}`;

        // Slider fill
        const minPercent = (minVal / maxPriceLimit) * 100;
        const maxPercent = (maxVal / maxPriceLimit) * 100;

        sliderTrack.style.background = `
                        linear-gradient(to right,
                            #e5e5e5 ${minPercent}%,
                            #0d0f0eff ${minPercent}%,
                            #0d0f0eff ${maxPercent}%,
                            #e5e5e5 ${maxPercent}%)
                    `;
      }

      // SLIDER EVENTS
      minrange.addEventListener("input", updatePriceUI);
      maxrange.addEventListener("input", updatePriceUI);

      // INPUT EVENTS
      minprice.addEventListener("input", () => {
        minrange.value = minprice.value || 0;
        updatePriceUI();
      });

      maxprice.addEventListener("input", () => {
        maxrange.value = maxprice.value || maxPriceLimit;
        updatePriceUI();
      });

      // FILTER BUTTON
      filterBtn.addEventListener("click", () => {
        const minPrice = Number(minrange.value);
        const maxPrice = Number(maxrange.value);

        const filtered = allProducts.filter(
          (p) =>
            typeof p.price === "number" &&
            p.price >= minPrice &&
            p.price <= maxPrice,
        );

        renderProducts(filtered);
      });
      const clearPriceBtn = document.getElementById("clearPriceBtn");

      // FILTER BUTTON
      filterBtn.addEventListener("click", () => {
        const minPrice = Number(minrange.value);
        const maxPrice = Number(maxrange.value);

        const filtered = allProducts.filter(
          (p) =>
            typeof p.price === "number" &&
            p.price >= minPrice &&
            p.price <= maxPrice,
        );

        renderProducts(filtered);

        // show clear button
        clearPriceBtn.classList.remove("d-none");
        filterBtn.classList.add("d-none");
      });

      // CLEAR PRICE FILTER
      clearPriceBtn.addEventListener("click", () => {
        minrange.value = 0;
        maxrange.value = maxPriceLimit;

        minprice.value = "";
        maxprice.value = "";

        updatePriceUI();
        renderProducts(allProducts);

        clearPriceBtn.classList.add("d-none");
        filterBtn.classList.remove("d-none");
      });

      updatePriceUI();

      // CATEGORY FILTER
      const categoryCheckboxes = document.querySelectorAll(
        ".category-list input[type='checkbox']",
      );

      categoryCheckboxes.forEach((checkbox) => {
        checkbox.addEventListener("change", applyFilters);
      });

      // BRAND FILTER
      const brandCheckboxes = document.querySelectorAll(
        ".brand-filter-container input[type='checkbox']",
      );

      // PRODUCT STATUS FILTER
      const statusCheckboxes = document.querySelectorAll(
        ".product-status-filter input[type='checkbox']",
      );

      [...brandCheckboxes, ...statusCheckboxes].forEach((cb) => {
        cb.addEventListener("change", applyFilters);
      });

      // FILTER CHIPS
      function syncFilterChips(names) {
        filters.innerHTML = "";

        if (!names.length) {
          filterMessage.classList.add("d-none");
          return;
        }

        filterMessage.classList.remove("d-none");

        names.forEach((name) => {
          const chip = document.createElement("div");
          chip.className = "filter-chip";
          chip.innerHTML = `<i class="bi bi-x"></i><span>${name}</span>`;

          chip.querySelector("i").onclick = () => {
            document
              .querySelectorAll(`input[data-label="${name}"]`)
              .forEach((cb) => (cb.checked = false));

            applyFilters();
          };

          filters.appendChild(chip);
        });
      }

      function applyFilters() {
        categoryCheckboxes.forEach((cb) => {
          cb.closest("li").classList.toggle("active", cb.checked);
        });

        const selectedCategories = [...categoryCheckboxes]
          .filter((cb) => cb.checked)
          .map((cb) => cb.closest("label").textContent.trim());

        const selectedBrands = [...brandCheckboxes]
          .filter((cb) => cb.checked)
          .map((cb) => cb.parentElement.textContent.trim().toLowerCase());

        const selectedStatus = [...statusCheckboxes]
          .filter((cb) => cb.checked)
          .map((cb) => cb.parentElement.textContent.trim());

        /* RESET CONDITION */
        const noFiltersSelected =
          selectedCategories.length === 0 &&
          selectedBrands.length === 0 &&
          selectedStatus.length === 0;

        if (noFiltersSelected) {
          renderProducts(allProducts);
          return;
        }

        /* FILTER PRODUCTS */
        const filteredProducts = allProducts.filter((product) => {
          // Category
          if (
            selectedCategories.length &&
            !selectedCategories.includes(product.category)
          ) {
            return false;
          }

          // Brand
          if (selectedBrands.length) {
            const productBadges = product.badges.map((b) => b.toLowerCase());
            if (!selectedBrands.some((b) => productBadges.includes(b))) {
              return false;
            }
          }

          // Product status
          if (selectedStatus.length) {
            // In Stock
            if (
              selectedStatus.includes("In Stock") &&
              product.stock !== "In Stock"
            ) {
              return false;
            }

            // On Sale
            if (selectedStatus.includes("On Sale")) {
              const isOnSale =
                product.oldPrice &&
                product.price &&
                product.oldPrice > product.price;

              if (!isOnSale) return false;
            }
          }

          return true;
        });

        syncFilterChips([
          ...selectedCategories,
          ...selectedBrands,
          ...selectedStatus,
        ]);

        renderProducts(filteredProducts);
      }

      // Clear all filters
      clearAllBtn.addEventListener("click", () => {
        document
          .querySelectorAll("input[type='checkbox']")
          .forEach((cb) => (cb.checked = false));

        filters.innerHTML = "";
        filterMessage.classList.add("d-none");
        renderProducts(allProducts);
      });

      // EMAIL
      emailForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const email = document.getElementById("emailInput").value.trim();

        if (!email) {
          alert("Please enter your email");
          return;
        } else {
          alert("Thank you for subscribing");
          emailForm.reset();
        }
        emailForm.reset();
      });
    });

  // FOOTER
  fetch("../templates/footer.html")
    .then((res) => res.text())
    .then((data) => {
      document.getElementById("footer").innerHTML = data;

      const emailForm = document.getElementById("emailForm");
      const emailInput = document.getElementById("emailInput");

      emailForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const email = document.getElementById("emailInput").value.trim();

        if (!email) {
          alert("Please enter your email");
          return;
        } else {
          alert("Thank you for subscribing");
          emailForm.reset();
        }
        emailForm.reset();
      });
    });

  // RELATED PRODUCTS
  fetch("../js/data.json")
    .then((res) => res.json())
    .then((products) => {
      const grid = document.getElementById("related-products");
      let cardsHTML = "";

      if (!grid) {
        console.log("Grid not found");
        return;
      }

      const shuffledProducts = [...products].sort(() => 0.5 - Math.random());

      const relatedProducts = shuffledProducts.slice(0, 6);

      relatedProducts.forEach((product) => {
        // ---------- PRICE ----------
        let priceHTML = "";
        if (product.priceType === "original" && product.price) {
          priceHTML = `
                    <span class="new-price">$${product.price}</span>
                    ${product.oldPrice ? `<span class="old-price">$${product.oldPrice}</span>` : ""}
                `;
        } else if (
          product.priceType === "range" &&
          product.minPrice &&
          product.maxPrice
        ) {
          priceHTML = `
                    <span class="range-price">
                        $${product.minPrice} – $${product.maxPrice}
                    </span>
                `;
        } else {
          priceHTML = `<span class="range-price">Price on request</span>`;
        }

        // ---------- RATING ----------
        let ratingHTML = "";
        const rating = product.rating || 0;
        const fullStars = Math.floor(rating);
        const emptyStars = 5 - fullStars;

        for (let i = 0; i < fullStars; i++) {
          ratingHTML += `<i class="bi bi-star-fill star-filled"></i>`;
        }
        for (let i = 0; i < emptyStars; i++) {
          ratingHTML += `<i class="bi bi-star star-empty"></i>`;
        }

        // ---------- CARD ----------
        cardsHTML += `
                    <div class="product-card related-product-card">
                        <div class="product-card-top-container mb-3"
                             style="background-image: url('${product.image || "../images/placeholder.png"}');">

                            <div class="product-card-top">
                                <div class="product-card-top-left">
                                    ${product.off ? `<div class="off">${product.off}</div>` : ""}
                                </div>
                                <div class="product-card-top-right">
                                    <i class="bi bi-heart"></i>
                                </div>
                            </div>

                            <div class="link-badge">
                                ${product.link ? `<img src="${product.link}" alt="badge">` : ""}
                            </div>

                            ${
                              product.badgeIcon && product.badgeText
                                ? `
                                <div class="badge-left">
                                    <div class="badge-left-icon">
                                        <img src="${product.badgeIcon}" alt="icon">
                                    </div>
                                    <div class="badge-left-text">
                                        ${product.badgeText}
                                    </div>
                                </div>
                            `
                                : ""
                            }
                        </div>

                        <div class="product-card-bottom">
                            <h4>${product.title || "Unnamed Product"}</h4>

                            <div class="rating">
                                ${ratingHTML}
                                <span class="rating-value">${rating.toFixed(0)}</span>
                            </div>

                            <div class="price">${priceHTML}</div>

                            ${
                              product.stock
                                ? `
                                <div class="stock mt-2">
                                    <div class="stock-icon">
                                        <img src="../images/cart-white.svg" alt="cart">
                                    </div>
                                    ${product.stock}
                                </div>`
                                : ""
                            }
                        </div>
                    </div>
            `;
      });

      grid.innerHTML = cardsHTML;
    })
    .catch((err) => console.error("Failed to load related products:", err));
});
