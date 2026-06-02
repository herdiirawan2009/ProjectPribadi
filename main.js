const state = {
  comics: [],
  activeGenres: [],
  searchTerm: "",
};

const elements = {
  genreFilters: document.getElementById("genreFilters"),
  searchInput: document.getElementById("searchInput"),
  comicGrid: document.getElementById("comicGrid"),
  statTotal: document.getElementById("statTotal"),
  statGenres: document.getElementById("statGenres"),
  statResults: document.getElementById("statResults"),
  mobileToggle: document.querySelector(".mobile-nav-toggle"),
};

const debounce = (callback, delay = 260) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = window.setTimeout(() => callback(...args), delay);
  };
};

const renderSkeletonCards = (count = 6) => {
  const skeletons = Array.from({ length: count }, () => {
    return `
      <article class="card glass">
        <div class="card-hero">
          <div class="skeleton"></div>
        </div>
        <div class="card-body">
          <div class="skeleton" style="height:22px;width:65%;border-radius:12px"></div>
          <div class="skeleton" style="height:18px;width:45%;border-radius:12px"></div>
          <div class="skeleton" style="height:68px;width:100%;border-radius:18px"></div>
        </div>
      </article>
    `;
  });
  elements.comicGrid.innerHTML = skeletons.join("");
};

const getUniqueGenres = (comics) => {
  return [...new Set(comics.flatMap((comic) => comic.genres))].sort();
};

const setStats = (filteredItems) => {
  elements.statTotal.textContent = state.comics.length;
  elements.statGenres.textContent = state.activeGenres.length
    ? state.activeGenres.join(", ")
    : "All";
  elements.statResults.textContent = filteredItems.length;
};

const renderGenreFilters = (genres) => {
  elements.genreFilters.innerHTML = genres
    .map((genre) => {
      const isActive = state.activeGenres.includes(genre);
      return `<button type="button" class="${isActive ? "active" : ""}" data-genre="${genre}">${genre}</button>`;
    })
    .join("");
};

const renderComics = (filter = "all") => {
  const activeGenres =
    filter === "all" ? [] : Array.isArray(filter) ? filter : [filter];
  const query = state.searchTerm.trim().toLowerCase();

  const filteredComics = state.comics.filter((comic) => {
    const matchesText =
      !query ||
      comic.title.toLowerCase().includes(query) ||
      comic.author.toLowerCase().includes(query);
    const matchesGenre =
      !activeGenres.length ||
      activeGenres.every((genre) => comic.genres.includes(genre));
    return matchesText && matchesGenre;
  });

  setStats(filteredComics);

  if (!filteredComics.length) {
    elements.comicGrid.innerHTML = `
      <div class="glass" style="padding:40px;border-radius:28px;text-align:center;color:#c8d3ff;">
        <p style="font-size:1.1rem;margin-bottom:12px;">Tidak ada komik yang cocok.</p>
        <p style="opacity:.85;">Coba gunakan kata kunci lain atau pilih genre berbeda.</p>
      </div>
    `;
    return;
  }

  elements.comicGrid.innerHTML = filteredComics
    .map((comic) => {
      const genreTags = comic.genres
        .map((genre) => `<span class="tag">${genre}</span>`)
        .join("");

      return `
        <article class="card" data-id="${comic.id}">
          <div class="card-hero">
            <div class="skeleton"></div>
            <img src="${comic.cover}" alt="Cover ${comic.title}" loading="lazy" />
          </div>
          <div class="card-body">
            <div>
              <p class="card-meta">${comic.status} • ${comic.year}</p>
              <h3 class="card-title">${comic.title}</h3>
            </div>
            <div class="tags">${genreTags}</div>
            <div class="card-meta">
              <span>${comic.author}</span>
              <span class="rating"><span data-lucide="star"></span>${comic.rating.toFixed(1)}</span>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  const cards = elements.comicGrid.querySelectorAll(".card");
  cards.forEach((card) => {
    const img = card.querySelector("img");
    const skeleton = card.querySelector(".skeleton");
    img.addEventListener("load", () => {
      card.classList.add("loaded");
      if (skeleton) skeleton.remove();
    });
    img.addEventListener("error", () => {
      if (skeleton) skeleton.remove();
      img.style.opacity = "1";
    });
  });

  if (window.lucide) {
    window.lucide.replace();
  }
};

const bindGenreEvents = () => {
  elements.genreFilters.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    const genre = button.dataset.genre;
    const index = state.activeGenres.indexOf(genre);

    if (index >= 0) {
      state.activeGenres.splice(index, 1);
    } else {
      state.activeGenres.push(genre);
    }

    renderGenreFilters(getUniqueGenres(state.comics));
    renderComics(state.activeGenres.length ? state.activeGenres : "all");
  });
};

const bindSearchInput = () => {
  elements.searchInput.addEventListener(
    "input",
    debounce((event) => {
      state.searchTerm = event.target.value;
      renderComics(state.activeGenres.length ? state.activeGenres : "all");
    }, 260),
  );
};

const bindMobileToggle = () => {
  if (!elements.mobileToggle) {
    return;
  }

  elements.mobileToggle.addEventListener("click", () => {
    const searchCard = document.getElementById("searchCard");
    if (searchCard) {
      searchCard.classList.toggle("active");
    }
  });
};

const init = async () => {
  renderSkeletonCards(6);
  bindSearchInput();
  bindGenreEvents();
  bindMobileToggle();

  try {
    const response = await fetch("data.json");
    const data = await response.json();
    state.comics = data.comics || [];

    const genres = getUniqueGenres(state.comics);
    renderGenreFilters(genres);
    renderComics("all");
  } catch (error) {
    elements.comicGrid.innerHTML = `
      <div class="glass" style="padding:40px;border-radius:28px;text-align:center;color:#ffb4c5;">
        <p>Gagal memuat data komik.</p>
        <p style="opacity:.85;">Pastikan file <strong>data.json</strong> tersedia dan dapat dibaca.</p>
      </div>
    `;
    console.error(error);
  }
};

window.addEventListener("DOMContentLoaded", init);
