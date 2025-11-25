// MovieHub — simple client-side app: data, rendering, filtering, sorting, modal, favorites

const movies = [
  {
    id: "m1",
    title: "Зоряна пригода",
    year: 2021,
    rating: 8.2,
    genre: ["Пригоди","Наукова фантастика"],
    poster: "https://images.unsplash.com/photo-1469474968028-56623f02e42e",
    desc: "Група дослідників вирушає у міжзоряну подорож, щоб знайти нові світи."
  },
  {
    id: "m2",
    title: "Тиша лісу",
    year: 2019,
    rating: 7.1,
    genre: ["Драма"],
    poster: "https://images.unsplash.com/photo-1501785888041-af3ef285b470",
    desc: "Невелика драма про людей, природу та повернення додому."
  },
  {
    id: "m3",
    title: "Сміховинні дні",
    year: 2022,
    rating: 6.7,
    genre: ["Комедія"],
    poster: "https://images.unsplash.com/photo-1513104890138-7c749659a591",
    desc: "Легке комедійне кіно про друзів, які намагаються відкрити кав'ярню."
  },
  {
    id: "m4",
    title: "Документ: ріка",
    year: 2020,
    rating: 8.8,
    genre: ["Документальний"],
    poster: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
    desc: "Документальна стрічка про екосистеми річок та зусилля людей їх зберегти."
  },
  {
    id: "m5",
    title: "Нічні дороги",
    year: 2018,
    rating: 7.9,
    genre: ["Драма","Пригоди"],
    poster: "https://images.unsplash.com/photo-1482192596544-9eb780fc7f66",
    desc: "Похмурий трек-драйв по нічних трасах з елементами містики."
  },
  {
    id: "m6",
    title: "Featured Local",
    year: 2023,
    rating: 7.6,
    genre: ["Пригоди"],
    // локальний постер, який ти завантажив у систему
    poster: "/mnt/data/зображення_2025-11-25_074352917.png",
    desc: "Короткий локальний фільм, постер використано з локального файлу завантаження."
  }
];

// --- state
let state = {
  query: "",
  genre: "",
  sort: "rating_desc",
  favorites: new Set(JSON.parse(localStorage.getItem("mh_favs")||"[]"))
};

// --- DOM refs
const grid = document.getElementById("moviesGrid");
const search = document.getElementById("search");
const genreFilter = document.getElementById("genreFilter");
const sortBy = document.getElementById("sortBy");
const modal = document.getElementById("modal");
const modalBody = document.getElementById("modalBody");
const modalClose = document.getElementById("modalClose");
const showFavoritesBtn = document.getElementById("showFavorites");

// helpers
function saveFavs(){
  localStorage.setItem("mh_favs", JSON.stringify(Array.from(state.favorites)));
}

function formatStars(r){
  // return 5-star visual (rounded to 0.5)
  const full = Math.floor(r/2);
  const half = (r/2 - full) >= 0.5;
  let out = "";
  for(let i=0;i<full;i++) out += "★";
  if(half) out += "☆";
  while(out.length < 5) out += "☆";
  return `<span class="stars">${out}</span> <span style="color:var(--muted);font-size:13px"> ${r.toFixed(1)}</span>`;
}

function renderCard(m){
  const isFav = state.favorites.has(m.id);
  const card = document.createElement("article");
  card.className = "movie-card";
  card.innerHTML = `
    <img class="movie-poster" src="${m.poster}" alt="${m.title} poster" loading="lazy">
    <div class="movie-body">
      <div>
        <h4 class="movie-title">${m.title}</h4>
        <div class="movie-meta">${m.year} • ${m.genre.join(", ")}</div>
        <div class="rating-area">${formatStars(m.rating)}</div>
      </div>

      <div class="movie-actions">
        <button class="btn view-btn" data-id="${m.id}">Переглянути</button>
        <button class="icon-btn fav-btn" title="${isFav? 'Видалити з обраного':'Додати в обране'}" data-id="${m.id}">
          ${isFav ? "⭐" : "☆"}
        </button>
      </div>
    </div>
  `;
  // view handler
  card.querySelector(".view-btn").addEventListener("click", ()=> openModal(m.id));
  // fav handler
  card.querySelector(".fav-btn").addEventListener("click", (e)=>{
    const id = e.currentTarget.dataset.id;
    if(state.favorites.has(id)) state.favorites.delete(id);
    else state.favorites.add(id);
    saveFavs();
    render(); // re-render to update icons
  });

  return card;
}

function filteredSorted(){
  let list = movies.slice();

  // search
  if(state.query){
    const q = state.query.toLowerCase();
    list = list.filter(m => (m.title + " " + m.genre.join(" ") + " " + (m.desc||"")).toLowerCase().includes(q));
  }

  // genre
  if(state.genre){
    list = list.filter(m => m.genre.includes(state.genre));
  }

  // favorites view?
  if(state.showFavOnly){
    list = list.filter(m => state.favorites.has(m.id));
  }

  // sort
  switch(state.sort){
    case "rating_desc": list.sort((a,b)=>b.rating - a.rating); break;
    case "rating_asc": list.sort((a,b)=>a.rating - b.rating); break;
    case "year_desc": list.sort((a,b)=>b.year - a.year); break;
    case "year_asc": list.sort((a,b)=>a.year - b.year); break;
    case "title_asc": list.sort((a,b)=>a.title.localeCompare(b.title)); break;
  }

  return list;
}

function render(){
  grid.innerHTML = "";
  const arr = filteredSorted();
  if(arr.length === 0){
    grid.innerHTML = "<p style='grid-column:1/-1;color:var(--muted)'>Нічого не знайдено.</p>";
    return;
  }
  const frag = document.createDocumentFragment();
  arr.forEach(m => frag.appendChild(renderCard(m)));
  grid.appendChild(frag);
}

// modal
function openModal(id){
  const m = movies.find(x=>x.id===id);
  if(!m) return;
  modalBody.innerHTML = `
    <div class="modal-grid">
      <img src="${m.poster}" alt="${m.title}">
      <div class="movie-details">
        <h3>${m.title} <small style="color:var(--muted);font-weight:600">(${m.year})</small></h3>
        <div class="meta-row">${m.genre.join(", ")} • рейтинг: ${m.rating.toFixed(1)}</div>
        <p>${m.desc}</p>
        <div style="margin-top:12px">
          <button class="btn" id="openTrailer">Відтворити трейлер</button>
          <button class="btn" id="favInModal">${state.favorites.has(m.id) ? 'Видалити з обраного' : 'Додати в обране'}</button>
        </div>
      </div>
    </div>
  `;
  // attach handlers
  document.getElementById("favInModal").addEventListener("click", ()=>{
    if(state.favorites.has(m.id)) state.favorites.delete(m.id);
    else state.favorites.add(m.id);
    saveFavs();
    render();
    // update modal button text
    document.getElementById("favInModal").textContent = state.favorites.has(m.id) ? 'Видалити з обраного' : 'Додати в обране';
  });
  document.getElementById("openTrailer").addEventListener("click", ()=>{
    // simple demo: embed a YouTube search iframe (no external API)
    const q = encodeURIComponent(m.title + " trailer");
    const iframe = document.createElement("iframe");
    iframe.width = "100%";
    iframe.height = "360";
    iframe.src = `https://www.youtube.com/embed?listType=search&list=${q}`;
    iframe.setAttribute("allowfullscreen", "");
    // replace modalBody with iframe below details
    modalBody.appendChild(document.createElement("hr"));
    modalBody.appendChild(iframe);
  });

  modal.classList.add("show");
  modal.setAttribute("aria-hidden","false");
}

modalClose.addEventListener("click", ()=> {
  modal.classList.remove("show");
  modal.setAttribute("aria-hidden","true");
  modalBody.innerHTML = "";
});
modal.addEventListener("click", (e)=>{
  if(e.target === modal) {
    modal.classList.remove("show");
    modalBody.innerHTML = "";
  }
});

// inputs
search.addEventListener("input", (e)=>{
  state.query = e.target.value.trim();
  state.showFavOnly = false;
  render();
});

genreFilter.addEventListener("change", (e)=>{
  state.genre = e.target.value;
  state.showFavOnly = false;
  render();
});

sortBy.addEventListener("change", (e)=>{
  state.sort = e.target.value;
  render();
});

showFavoritesBtn.addEventListener("click", ()=>{
  state.showFavOnly = !state.showFavOnly;
  showFavoritesBtn.textContent = state.showFavOnly ? "Показати всі" : "Показати обране";
  render();
});

// init
document.getElementById("year").textContent = new Date().getFullYear();
render();
