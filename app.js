const signs = [
  { name:"Widder", slug:"aries", symbol:"♈", element:"Feuer", color:"#f3e4d8", ink:"#9b5637", description:"Mutig, direkt und voller Energie." },
  { name:"Stier", slug:"taurus", symbol:"♉", element:"Erde", color:"#e9e4d5", ink:"#6e6948", description:"Genussvoll, ruhig und beständig." },
  { name:"Zwillinge", slug:"gemini", symbol:"♊", element:"Luft", color:"#e5e8f2", ink:"#5d6b99", description:"Neugierig, lebendig und vielseitig." },
  { name:"Krebs", slug:"cancer", symbol:"♋", element:"Wasser", color:"#dfeaf1", ink:"#547d9b", description:"Einfühlsam, intuitiv und herzlich." },
  { name:"Löwe", slug:"leo", symbol:"♌", element:"Feuer", color:"#f4e8d1", ink:"#a27439", description:"Warmherzig, kreativ und selbstbewusst." },
  { name:"Jungfrau", slug:"virgo", symbol:"♍", element:"Erde", color:"#e8e8dd", ink:"#68725c", description:"Aufmerksam, praktisch und klar." },
  { name:"Waage", slug:"libra", symbol:"♎", element:"Luft", color:"#f0e5d5", ink:"#a07745", description:"Harmonisch, charmant und fair." },
  { name:"Skorpion", slug:"scorpio", symbol:"♏", element:"Wasser", color:"#f0dfe4", ink:"#985669", description:"Intensiv, loyal und geheimnisvoll." },
  { name:"Schütze", slug:"sagittarius", symbol:"♐", element:"Feuer", color:"#eee2dc", ink:"#a16748", description:"Abenteuerlustig, optimistisch und frei." },
  { name:"Steinbock", slug:"capricorn", symbol:"♑", element:"Erde", color:"#e7e4df", ink:"#6a625b", description:"Zielstrebig, verlässlich und ausdauernd." },
  { name:"Wassermann", slug:"aquarius", symbol:"♒", element:"Luft", color:"#deebef", ink:"#4e8390", description:"Unabhängig, ideenreich und originell." },
  { name:"Fische", slug:"pisces", symbol:"♓", element:"Wasser", color:"#e4e4f1", ink:"#6d6d9d", description:"Mitfühlend, fantasievoll und feinfühlig." }
];
const moods = [
  { id:"base", label:"Basis", file:"base.png", title:"Basis-Sticker" },
  { id:"happy", label:"Fröhlich", file:"happy.png", title:"Fröhlicher Sticker" },
  { id:"annoyed", label:"Genervt", file:"annoyed.png", title:"Genervter Sticker" },
  { id:"in-love", label:"Verliebt", file:"in-love.png", title:"Verliebter Sticker" }
];

const grid = document.getElementById("zodiac-grid");
const search = document.getElementById("search");
const emptySearch = document.getElementById("empty-search");
const detail = document.getElementById("sign-detail");
const detailTitle = document.getElementById("detail-title");
const detailSubtitle = document.getElementById("detail-subtitle");
const placeholder = document.getElementById("art-placeholder");
const placeholderSymbol = document.getElementById("placeholder-symbol");
const placeholderName = document.getElementById("placeholder-name");
const stickerImage = document.getElementById("sticker-image");
const moodName = document.getElementById("mood-name");
const stickerStatus = document.getElementById("sticker-status");
const downloadOne = document.getElementById("download-one");
const downloadPack = document.getElementById("download-pack");
const downloadMessage = document.getElementById("download-message");
let selectedSign = null;
let selectedMood = moods[0];

function renderSigns(filterText) {
  const query = (filterText || "").trim().toLocaleLowerCase("de");
  const filtered = signs.filter(function(sign) {
    return sign.name.toLocaleLowerCase("de").includes(query) || sign.element.toLocaleLowerCase("de").includes(query);
  });
  grid.innerHTML = "";
  filtered.forEach(function(sign) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "zodiac-card" + (selectedSign && selectedSign.slug === sign.slug ? " selected" : "");
    button.setAttribute("aria-label", sign.name + " auswählen");
    button.innerHTML =
      '<span class="zodiac-symbol" style="--symbol-bg:' + sign.color + ';--symbol-color:' + sign.ink + '" aria-hidden="true">' + sign.symbol + '</span>' +
      '<span class="zodiac-name">' + sign.name + '</span>' +
      '<span class="zodiac-element">' + sign.element + '</span>';
    button.addEventListener("click", function() { selectSign(sign); });
    grid.appendChild(button);
  });
  emptySearch.hidden = filtered.length !== 0;
}

function assetPath(sign, mood) {
  return "assets/" + sign.slug + "/" + mood.file;
}

function setMood(mood) {
  if (!selectedSign) return;
  selectedMood = mood;
  document.querySelectorAll(".mood-tab").forEach(function(tab) {
    const active = tab.dataset.mood === mood.id;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", active ? "true" : "false");
  });
  moodName.textContent = mood.title;
  downloadMessage.textContent = "";
  const path = assetPath(selectedSign, mood);
  stickerImage.hidden = true;
  stickerImage.onload = function() {
    placeholder.hidden = true;
    stickerImage.hidden = false;
    stickerStatus.textContent = "Dein " + mood.label.toLocaleLowerCase("de") + "er Sticker ist bereit.";
    downloadOne.disabled = false;
  };
  stickerImage.onerror = function() {
    stickerImage.hidden = true;
    placeholder.hidden = false;
    stickerStatus.textContent = "Das freigegebene Stickerbild für diese Variante wird noch ergänzt.";
    downloadOne.disabled = true;
  };
  downloadOne.disabled = true;
  stickerImage.src = path;
  stickerImage.alt = selectedSign.name + " – " + mood.label;
  updatePackageAvailability();
}

function selectSign(sign) {
  selectedSign = sign;
  detail.hidden = false;
  detailTitle.textContent = sign.name;
  detailSubtitle.textContent = sign.description;
  placeholderSymbol.textContent = sign.symbol;
  placeholderName.textContent = sign.name;
  document.querySelectorAll(".zodiac-card").forEach(function(card) {
    card.classList.toggle("selected", card.getAttribute("aria-label") === sign.name + " auswählen");
  });
  setMood(selectedMood);
  detail.scrollIntoView({ behavior:"smooth", block:"start" });
}

function fileExists(path) {
  return fetch(path, { method:"HEAD", cache:"no-store" }).then(function(response) { return response.ok; }).catch(function() { return false; });
}

function updatePackageAvailability() {
  if (!selectedSign) return;
  Promise.all(moods.map(function(mood) { return fileExists(assetPath(selectedSign, mood)); })).then(function(results) {
    const ready = results.every(Boolean);
    downloadPack.disabled = !ready || typeof JSZip === "undefined";
    if (ready && typeof JSZip !== "undefined") {
      stickerStatus.textContent = "Alle vier Sticker dieses Sternzeichens sind bereit.";
    }
  });
}

downloadOne.addEventListener("click", async function() {
  if (!selectedSign || !stickerImage.src) return;
  try {
    const response = await fetch(assetPath(selectedSign, selectedMood));
    if (!response.ok) throw new Error("Stickerdatei nicht gefunden");
    const blob = await response.blob();
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = selectedSign.slug + "-" + selectedMood.id + ".png";
    link.click();
    URL.revokeObjectURL(link.href);
    downloadMessage.textContent = "Der Sticker wurde heruntergeladen.";
  } catch (error) {
    downloadMessage.textContent = "Der Sticker ist noch nicht verfügbar.";
  }
});

downloadPack.addEventListener("click", async function() {
  if (!selectedSign || typeof JSZip === "undefined") return;
  downloadPack.disabled = true;
  downloadMessage.textContent = "Dein Stickerpaket wird vorbereitet …";
  try {
    const zip = new JSZip();
    for (const mood of moods) {
      const response = await fetch(assetPath(selectedSign, mood));
      if (!response.ok) throw new Error("Stickerdatei nicht gefunden");
      zip.file(selectedSign.slug + "-" + mood.id + ".png", await response.blob());
    }
    const blob = await zip.generateAsync({ type:"blob" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = selectedSign.slug + "-zodiac-moods.zip";
    link.click();
    URL.revokeObjectURL(link.href);
    downloadMessage.textContent = "Dein Stickerpaket wurde heruntergeladen.";
  } catch (error) {
    downloadMessage.textContent = "Das Stickerpaket ist noch nicht vollständig verfügbar.";
  } finally {
    updatePackageAvailability();
  }
});

search.addEventListener("input", function(event) { renderSigns(event.target.value); });
document.getElementById("close-detail").addEventListener("click", function() {
  detail.hidden = true;
  selectedSign = null;
  renderSigns(search.value);
  document.getElementById("zeichen").scrollIntoView({ behavior:"smooth", block:"start" });
});
document.querySelectorAll(".mood-tab").forEach(function(tab) {
  tab.addEventListener("click", function() {
    const mood = moods.find(function(item) { return item.id === tab.dataset.mood; });
    if (mood) setMood(mood);
  });
});

renderSigns("");
