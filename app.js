const signs = [
  { name:"Widder", slug:"aries", symbol:"♈", element:"Feuer", color:"#292638", ink:"#d4c8e4", description:"Mutig, direkt und voller Energie." },
  { name:"Stier", slug:"taurus", symbol:"♉", element:"Erde", color:"#292638", ink:"#d4c8e4", description:"Genussvoll, ruhig und beständig." },
  { name:"Zwillinge", slug:"gemini", symbol:"♊", element:"Luft", color:"#292638", ink:"#d4c8e4", description:"Neugierig, lebendig und vielseitig." },
  { name:"Krebs", slug:"cancer", symbol:"♋", element:"Wasser", color:"#292638", ink:"#d4c8e4", description:"Einfühlsam, intuitiv und herzlich." },
  { name:"Löwe", slug:"leo", symbol:"♌", element:"Feuer", color:"#292638", ink:"#d4c8e4", description:"Warmherzig, kreativ und selbstbewusst." },
  { name:"Jungfrau", slug:"virgo", symbol:"♍", element:"Erde", color:"#292638", ink:"#d4c8e4", description:"Aufmerksam, praktisch und klar." },
  { name:"Waage", slug:"libra", symbol:"♎", element:"Luft", color:"#292638", ink:"#d4c8e4", description:"Harmonisch, charmant und fair." },
  { name:"Skorpion", slug:"scorpio", symbol:"♏", element:"Wasser", color:"#292638", ink:"#d4c8e4", description:"Intensiv, loyal und geheimnisvoll." },
  { name:"Schütze", slug:"sagittarius", symbol:"♐", element:"Feuer", color:"#292638", ink:"#d4c8e4", description:"Abenteuerlustig, optimistisch und frei." },
  { name:"Steinbock", slug:"capricorn", symbol:"♑", element:"Erde", color:"#292638", ink:"#d4c8e4", description:"Zielstrebig, verlässlich und ausdauernd." },
  { name:"Wassermann", slug:"aquarius", symbol:"♒", element:"Luft", color:"#292638", ink:"#d4c8e4", description:"Unabhängig, ideenreich und originell." },
  { name:"Fische", slug:"pisces", symbol:"♓", element:"Wasser", color:"#292638", ink:"#d4c8e4", description:"Mitfühlend, fantasievoll und feinfühlig." }
];
const moods = [
  { id:"base", label:"Basis", archiveName:"base", title:"Basis-Sticker" },
  { id:"happy", label:"Fröhlich", archiveName:"happy", title:"Fröhlicher Sticker" },
  { id:"annoyed", label:"Genervt", archiveName:"annoyed", title:"Genervter Sticker" },
  { id:"in-love", label:"Verliebt", archiveName:"love", title:"Verliebter Sticker" }
];
const stickerZipPath = "assets/zodiac-moods-all-48-sticker.zip";
const stickerCorrections = {
  "taurus-love": "assets/taurus-sticker-love.png",
  "aquarius-love": "assets/aquarius-sticker-love.png",
  "pisces-love": "assets/pisces-sticker-love.png",
  "sagittarius-annoyed": "assets/sagittarius-sticker-annoyed.png",
  "capricorn-base": "assets/capricorn-sticker-base-v5.png",
  "capricorn-love": "assets/capricorn-sticker-love-v1.png"
};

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
const downloadAll = document.getElementById("download-all");
const downloadMessage = document.getElementById("download-message");
let selectedSign = null;
let selectedMood = moods[0];
let archivePromise = null;
let currentStickerUrl = null;
let renderVersion = 0;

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

function assetName(sign, mood) {
  return sign.slug + "-sticker-" + mood.archiveName + ".png";
}

async function loadArchive() {
  if (typeof JSZip === "undefined") throw new Error("Die ZIP-Bibliothek konnte nicht geladen werden.");
  if (!archivePromise) {
    archivePromise = fetch(stickerZipPath).then(function(response) {
      if (!response.ok) throw new Error("Das Stickerpaket konnte nicht geladen werden.");
      return response.blob();
    }).then(function(blob) {
      return JSZip.loadAsync(blob);
    }).catch(function(error) {
      archivePromise = null;
      throw error;
    });
  }
  return archivePromise;
}

async function getStickerBlob(sign, mood) {
  const correctionMood = mood.id === "in-love" ? "love" : mood.id;
  const correctionPath = stickerCorrections[sign.slug + "-" + correctionMood];
  if (correctionPath) {
    const response = await fetch(correctionPath);
    if (!response.ok) throw new Error("Die korrigierte Stickerdatei konnte nicht geladen werden.");
    return response.blob();
  }
  const archive = await loadArchive();
  const entry = archive.file(assetName(sign, mood));
  if (!entry) throw new Error("Stickerdatei fehlt: " + assetName(sign, mood));
  const bytes = await entry.async("uint8array");
  return new Blob([bytes], {type:"image/png"});
}

function revokeCurrentStickerUrl() {
  if (currentStickerUrl) {
    URL.revokeObjectURL(currentStickerUrl);
    currentStickerUrl = null;
  }
}

async function setMood(mood) {
  if (!selectedSign) return;
  selectedMood = mood;
  const version = ++renderVersion;
  document.querySelectorAll(".mood-tab").forEach(function(tab) {
    const active = tab.dataset.mood === mood.id;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", active ? "true" : "false");
  });
  moodName.textContent = mood.title;
  downloadMessage.textContent = "";
  stickerStatus.textContent = "Sticker wird geladen …";
  downloadOne.disabled = true;
  downloadPack.disabled = true;
  stickerImage.hidden = true;
  placeholder.hidden = false;
  placeholderSymbol.textContent = selectedSign.symbol;
  placeholderName.textContent = selectedSign.name;
  revokeCurrentStickerUrl();

  try {
    const blob = await getStickerBlob(selectedSign, mood);
    if (version !== renderVersion) return;
    currentStickerUrl = URL.createObjectURL(blob);
    stickerImage.onload = function() {
      if (version !== renderVersion) return;
      placeholder.hidden = true;
      stickerImage.hidden = false;
      stickerStatus.textContent = "Der " + mood.label.toLocaleLowerCase("de") + "e Sticker ist bereit.";
      downloadOne.disabled = false;
    };
    stickerImage.onerror = function() {
      if (version !== renderVersion) return;
      stickerImage.hidden = true;
      placeholder.hidden = false;
      stickerStatus.textContent = "Dieses Stickerbild kann gerade nicht angezeigt werden.";
      downloadOne.disabled = true;
    };
    stickerImage.src = currentStickerUrl;
  } catch (error) {
    if (version !== renderVersion) return;
    stickerStatus.textContent = "Das Stickerpaket konnte nicht geladen werden. Bitte prüfe deine Internetverbindung.";
    downloadOne.disabled = true;
  }
  updatePackageAvailability(selectedSign);
}

function selectSign(sign) {
  selectedSign = sign;
  detail.hidden = false;
  detailTitle.textContent = sign.name;
  detailSubtitle.textContent = sign.description;
  placeholderSymbol.textContent = sign.symbol;
  placeholderName.textContent = sign.name;
  renderSigns(search.value);
  setMood(selectedMood);
  detail.scrollIntoView({ behavior:"smooth", block:"start" });
}

async function updatePackageAvailability(sign) {
  if (!sign) return;
  try {
    const archive = await loadArchive();
    if (!selectedSign || selectedSign.slug !== sign.slug) return;
    const ready = moods.every(function(mood) { return Boolean(archive.file(assetName(sign, mood))); });
    downloadPack.disabled = !ready;
    if (ready) stickerStatus.textContent = "Alle vier Sticker dieses Sternzeichens sind bereit.";
  } catch (error) {
    downloadPack.disabled = true;
  }
}

function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(function() { URL.revokeObjectURL(url); }, 1500);
}

downloadOne.addEventListener("click", async function() {
  if (!selectedSign) return;
  try {
    const blob = await getStickerBlob(selectedSign, selectedMood);
    saveBlob(blob, assetName(selectedSign, selectedMood));
    downloadMessage.textContent = "Der Sticker wurde heruntergeladen.";
  } catch (error) {
    downloadMessage.textContent = "Der Sticker ist gerade nicht verfügbar.";
  }
});

downloadPack.addEventListener("click", async function() {
  if (!selectedSign) return;
  const sign = selectedSign;
  downloadPack.disabled = true;
  downloadMessage.textContent = "Dein Stickerpaket wird vorbereitet …";
  try {
    const packageZip = new JSZip();
    for (const mood of moods) {
      packageZip.file(assetName(sign, mood), await getStickerBlob(sign, mood));
    }
    const blob = await packageZip.generateAsync({type:"blob"});
    saveBlob(blob, sign.slug + "-zodiac-moods.zip");
    downloadMessage.textContent = "Dein Stickerpaket wurde heruntergeladen.";
  } catch (error) {
    downloadMessage.textContent = "Das Stickerpaket ist gerade nicht verfügbar.";
  } finally {
    updatePackageAvailability(sign);
  }
});

downloadAll.addEventListener("click", async function(event) {
  event.preventDefault();
  downloadAll.textContent = "48 Sticker werden vorbereitet …";
  try {
    const archive = await loadArchive();
    for (const [key, correctionPath] of Object.entries(stickerCorrections)) {
      const separator = key.lastIndexOf("-");
      const slug = key.slice(0, separator);
      const moodId = key.slice(separator + 1);
      const archiveMood = moodId === "base" ? "base" : moodId === "love" ? "love" : moodId;
      const response = await fetch(correctionPath);
      if (!response.ok) throw new Error("Korrigierter Sticker konnte nicht geladen werden.");
      archive.file(slug + "-sticker-" + archiveMood + ".png", await response.blob());
    }
    const blob = await archive.generateAsync({type:"blob"});
    saveBlob(blob, "zodiac-moods-all-48-sticker.zip");
    downloadAll.textContent = "Alle 48 Sticker herunterladen";
  } catch (error) {
    downloadAll.textContent = "Download fehlgeschlagen – erneut versuchen";
  }
});

search.addEventListener("input", function(event) { renderSigns(event.target.value); });
document.getElementById("close-detail").addEventListener("click", function() {
  detail.hidden = true;
  selectedSign = null;
  revokeCurrentStickerUrl();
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
