import { listings } from "./listings.js";

const money = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 3 });
const fullDate = new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "UTC" });
const photoUrl = (home, index = 0) => `./assets/rumah/${home.slug}-${index + 1}.jpg`;
const detailUrl = (home) => `./rumah.html?rumah=${encodeURIComponent(home.slug)}`;
const sourceUrl = (post, postType = "p") => `https://www.instagram.com/omahjogja_ig/${postType}/${post}/`;

function priceLabel({ price, priceFrom }) {
  if (price === null) return "Tanyakan harga";
  const prefix = priceFrom ? "Mulai Rp " : "Rp ";
  if (price % 1_000_000) return prefix + money.format(price);
  const billion = price >= 1_000_000_000;
  return `${prefix}${money.format(price / (billion ? 1_000_000_000 : 1_000_000))} ${billion ? "miliar" : "juta"}`;
}

function specs(home) {
  return [
    ["Luas tanah", home.land],
    ["Luas bangunan", home.building],
    ["Kamar tidur", home.beds],
    ["Kamar mandi", home.baths],
    ["Harga per m²", home.unitPrice == null ? null : `Rp ${money.format(home.unitPrice)}`],
  ].filter(([, value]) => value != null);
}

function card(home) {
  const details = [
    home.beds && `${home.beds} kamar tidur`,
    home.land && `LT ${home.land}`,
    home.building && `LB ${home.building}`,
    home.unitPrice && `Rp ${money.format(home.unitPrice)} per m²`,
  ].filter(Boolean);
  return `
    <article class="property">
      <a class="property-link" href="${detailUrl(home)}">
        <div class="property-image">
          <img src="${photoUrl(home)}" alt="" loading="lazy" decoding="async">
        </div>
        <div class="property-body">
          <p class="location">${home.location}</p>
          <h3>${home.title}</h3>
          <p class="card-price${home.price === null ? " unknown" : ""}">${priceLabel(home)}</p>
          ${details.length ? `<p class="card-specs">${details.join(" · ")}</p>` : ""}
        </div>
        <span class="property-action">Lihat detail <span aria-hidden="true">+</span></span>
      </a>
    </article>`;
}

function matchesPrice(price, band) {
  if (!band) return true;
  if (band === "unknown") return price === null;
  if (price === null) return false;
  if (band === "below") return price < 500_000_000;
  if (band === "mid") return price >= 500_000_000 && price < 1_000_000_000;
  return price >= 1_000_000_000;
}

function initCatalog() {
  const form = document.querySelector("#filters");
  const { q, kind, area, price, order } = form.elements;
  const grid = document.querySelector("#properties");
  const results = document.querySelector("#result-count");
  const reset = document.querySelector("#reset-filters");

  const areas = [...new Set(listings.map((home) => home.area))].sort((a, b) => a.localeCompare(b, "id"));
  for (const label of areas) area.add(new Option(label, label));

  function render() {
    const terms = q.value.toLocaleLowerCase("id").trim().split(/\s+/).filter(Boolean);
    const selectedKind = kind?.value ?? "";
    const homes = listings.filter((home) => {
      const type = home.type ?? "rumah";
      const text = [home.title, home.location, home.area, home.description, type].join(" ").toLocaleLowerCase("id");
      return terms.every((term) => text.includes(term))
        && (!selectedKind || selectedKind === type)
        && (!area.value || area.value === home.area)
        && matchesPrice(home.price, price.value);
    });
    if (order.value) {
      const direction = order.value === "low" ? 1 : -1;
      homes.sort((a, b) => Number(a.price === null) - Number(b.price === null)
        || direction * (a.price - b.price));
    } else {
      homes.sort((a, b) => b.date.localeCompare(a.date));
    }
    results.textContent = `${homes.length} ${selectedKind || "properti"}`;
    reset.hidden = !(terms.length || selectedKind || area.value || price.value || order.value);
    grid.innerHTML = homes.map(card).join("") || `
      <div class="empty"><h3>Properti belum ditemukan</h3><p>Coba kata kunci atau filter yang berbeda.</p></div>`;
  }

  form.addEventListener("submit", (event) => event.preventDefault());
  form.addEventListener("input", render);
  form.addEventListener("reset", () => {
    requestAnimationFrame(() => {
      render();
      q.focus();
    });
  });
  window.addEventListener("pageshow", render);
  render();
}

function initDetail() {
  const root = document.querySelector("#property-detail");
  const slug = new URLSearchParams(window.location.search).get("rumah");
  const home = listings.find((listing) => listing.slug === slug);
  if (!home) {
    root.innerHTML = '<div class="empty"><h1>Properti belum ditemukan</h1><p>Pilih properti dari katalog untuk melihat detailnya.</p></div>';
    return;
  }
  document.title = `${home.title} — Omah Jogja`;
  const facts = specs(home);
  root.innerHTML = `
    <div class="detail-grid">
      <section class="gallery" aria-label="Galeri foto properti">
        <figure>
          <img class="gallery-main" src="${photoUrl(home)}" alt="${home.photos[0]}" fetchpriority="high">
          <figcaption>
            <span id="photo-caption">${home.photos[0]}</span>
            <a class="gallery-original" href="${photoUrl(home)}" target="_blank" rel="noopener">Buka ukuran penuh</a>
          </figcaption>
        </figure>
        ${home.photos.length > 1 ? `
          <div class="thumbnails" aria-label="Pilih foto">
            ${home.photos.map((caption, i) => `
              <button type="button" data-photo="${i}" aria-label="Foto ${i + 1}: ${caption}" aria-pressed="${i === 0}">
                <img src="${photoUrl(home, i)}" alt="" loading="lazy">
              </button>`).join("")}
          </div>` : ""}
      </section>
      <article class="detail-copy">
        <p class="overline"><span></span>${home.location}</p>
        <h1>${home.title}</h1>
        <div class="detail-price">
          <p>${priceLabel(home)}</p>
          ${home.price === null ? "" : `<small>Harga saat diunggah${home.priceNote ? ` · ${home.priceNote}` : ""}</small>`}
        </div>
        ${facts.length ? `<dl class="facts">${facts.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("")}</dl>` : ""}
        <p class="description">${home.description}</p>
        ${home.highlights?.length ? `<ul class="highlights">${home.highlights.map((item) => `<li>${item}</li>`).join("")}</ul>` : ""}
        <div class="inquiry">
          <a class="button button-solid" href="https://ig.me/m/omahjogja_ig">Tanya ${home.type ?? "rumah"} ini</a>
          <p>Untuk memastikan harga, ketersediaan, dan jadwal survei, sebutkan nama properti ini saat mengirim DM.</p>
        </div>
        <div class="sources">
          <span>Diunggah <time datetime="${home.date}">${fullDate.format(new Date(home.date))}</time></span>
          ${home.posts.map((post, i) => `<a href="${sourceUrl(post, home.postType)}">${i ? "Unggahan sebelumnya" : "Lihat unggahan Instagram"}</a>`).join("")}
        </div>
      </article>
    </div>`;

  const image = root.querySelector(".gallery-main");
  const caption = root.querySelector("#photo-caption");
  const original = root.querySelector(".gallery-original");
  const buttons = [...root.querySelectorAll("[data-photo]")];
  for (const button of buttons) {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.photo);
      image.src = photoUrl(home, index);
      image.alt = home.photos[index];
      caption.textContent = home.photos[index];
      original.href = photoUrl(home, index);
      for (const item of buttons) item.setAttribute("aria-pressed", String(item === button));
    });
  }
}

if (document.querySelector("#filters")) initCatalog();
if (document.querySelector("#property-detail")) initDetail();
