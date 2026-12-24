/* Seasonal and future themed sticker collections. */
const zodiacCollections = [
  {
    id: "christmas", name: "Christmas Collection", title: "Weihnachten",
    description: "Zwölf Sternzeichen, zwölf Arten, die Weihnachtszeit zu geniessen.",
    icon: "✧", theme: "christmas",
    stickers: {
      capricorn: {
        image: "assets/collection-christmas-capricorn.png",
        title: "Der gemütliche Steinbock",
        description: "Mit warmem Getränk und rotem Strickschal geniesst der Steinbock einen ruhigen Weihnachtsmoment.",
        variants: [{
          id: "geschenke", image: "assets/collection-christmas-capricorn-wrapping.png",
          title: "Der sorgfältige Steinbock",
          description: "Mit beiden Vorderbeinen packt der Steinbock sein Weihnachtsgeschenk sorgfältig ein und richtet das goldene Band."
        }, {
          id: "weihnachtsbaum", image: "assets/collection-christmas-capricorn-tree.png",
          title: "Am Weihnachtsbaum",
          description: "Der Steinbock bewundert zufrieden den geschmückten Baum mit seinen warmen Lichtern und goldenen Sternen."
        }]
      }
    }
  },
  {
    id: "new-year", name: "New Year Collection", title: "Silvester",
    description: "Jedes Sternzeichen begrüsst das neue Jahr auf seine eigene Art.",
    icon: "✦", theme: "new-year",
    stickers: {
      capricorn: {
        image: "assets/collection-new-year-capricorn.png",
        title: "Der elegante Steinbock",
        description: "Mit Zylinder, Fliege und Sektglas stösst der Steinbock entspannt auf das neue Jahr an."
      }
    }
  }
];

const collectionCards = document.getElementById("collection-cards");
const collectionDetail = document.getElementById("collection-detail");
const collectionTitle = document.getElementById("collection-title");
const collectionDescription = document.getElementById("collection-description");
const collectionSigns = document.getElementById("collection-signs");
const collectionPreview = document.getElementById("collection-preview");
const collectionStickerTitle = document.getElementById("collection-sticker-title");
const collectionStickerDescription = document.getElementById("collection-sticker-description");
const collectionDownload = document.getElementById("collection-download");
const collectionZip = document.getElementById("collection-zip");
const collectionMessage = document.getElementById("collection-message");
let activeCollection = null;
let activeCollectionSign = null;
let lastCollectionButton = null;

function collectionCount(collection) {
  return Object.keys(collection.stickers).length;
}

function collectionEntries(collection) {
  return Object.entries(collection.stickers).flatMap(function(entry) {
    const slug = entry[0], sticker = entry[1];
    return [{slug: slug, id: "basis", sticker: sticker}].concat(
      (sticker.variants || []).map(function(variant) {
        return {slug: slug, id: variant.id, sticker: variant};
      })
    );
  });
}

function featuredCollection() {
  const now = new Date();
  const month = now.getMonth();
  const day = now.getDate();
  if (month === 11 && day <= 26) return "christmas";
  if ((month === 11 && day >= 27) || (month === 0 && day <= 6)) return "new-year";
  return null;
}

function renderCollectionCards() {
  collectionCards.replaceChildren();
  const featured = featuredCollection();
  const ordered = zodiacCollections.slice().sort(function(a, b) {
    return Number(b.id === featured) - Number(a.id === featured);
  });
  ordered.forEach(function(collection) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "collection-card collection-" + collection.theme;
    const art = document.createElement("span");
    art.className = "collection-cover";
    art.setAttribute("aria-hidden", "true");
    const covers = signs.filter(function(sign) { return collection.stickers[sign.slug]; });
    const columns = covers.length <= 1 ? 1 : covers.length === 2 ? 2 : covers.length === 4 ? 2 : covers.length <= 9 ? 3 : 4;
    art.style.gridTemplateColumns = "repeat(" + columns + ", minmax(0, 1fr))";
    art.style.gridTemplateRows = "repeat(" + Math.max(1, Math.ceil(covers.length / columns)) + ", minmax(0, 1fr))";
    covers.forEach(function(sign) {
      const image = document.createElement("img");
      image.src = collection.stickers[sign.slug].image;
      image.alt = "";
      image.loading = "lazy";
      art.appendChild(image);
    });
    const label = document.createElement("span");
    label.className = "collection-card-text";
    const eyebrow = document.createElement("span");
    eyebrow.className = "collection-kicker";
    eyebrow.textContent = collection.icon + "  " + collection.name;
    const title = document.createElement("strong");
    title.textContent = collection.title;
    const count = document.createElement("span");
    count.className = "collection-count";
    count.textContent = collectionEntries(collection).length + " Sticker · " + collectionCount(collection) + " / " + signs.length + " Zeichen";
    label.append(eyebrow, title, count);
    if (collection.id === featured) {
      const badge = document.createElement("span");
      badge.className = "collection-featured";
      badge.textContent = "Aktuelle Saison";
      label.appendChild(badge);
    }
    button.append(art, label);
    button.setAttribute("aria-label", collection.title + " Collection öffnen");
    button.addEventListener("click", function() {
      lastCollectionButton = button;
      openCollection(collection);
    });
    collectionCards.appendChild(button);
  });
}

function openCollection(collection) {
  activeCollection = collection;
  collectionTitle.textContent = collection.title;
  collectionDescription.textContent = collection.description;
  collectionDetail.hidden = false;
  collectionZip.disabled = collectionCount(collection) === 0;
  collectionZip.textContent = "Verfügbare als ZIP (" + collectionEntries(collection).length + ")";
  collectionMessage.textContent = "";
  const first = signs.find(function(sign) { return collection.stickers[sign.slug]; }) || signs[0];
  selectCollectionSign(first);
  collectionDetail.scrollIntoView({behavior: "smooth", block: "start"});
  collectionTitle.focus({preventScroll: true});
}

function selectCollectionSign(sign) {
  if (!activeCollection) return;
  activeCollectionSign = sign;
  const sticker = activeCollection.stickers[sign.slug];
  collectionSigns.replaceChildren();
  signs.forEach(function(item) {
    const button = document.createElement("button");
    const available = Boolean(activeCollection.stickers[item.slug]);
    button.type = "button";
    button.className = "collection-sign" + (item.slug === sign.slug ? " is-active" : "");
    button.disabled = !available;
    button.setAttribute("aria-pressed", item.slug === sign.slug ? "true" : "false");
    button.textContent = item.symbol + " " + item.name;
    if (!available) button.title = "In Vorbereitung";
    else button.addEventListener("click", function() { selectCollectionSign(item); });
    collectionSigns.appendChild(button);
  });
  const variantList = document.getElementById("collection-variants");
  variantList.replaceChildren();
  const variants = sticker ? [{id: "basis", title: sticker.title, sticker: sticker}].concat(
    (sticker.variants || []).map(function(variant) {
      return {id: variant.id, title: variant.title, sticker: variant};
    })
  ) : [];
  variantList.hidden = variants.length < 2;
  function showVariant(variant) {
    const current = variant.sticker;
    collectionPreview.src = current.image;
    collectionPreview.alt = current.title;
    collectionStickerTitle.textContent = current.title;
    collectionStickerDescription.textContent = current.description;
    collectionDownload.href = current.image;
    collectionDownload.download = activeCollection.id + "-" + sign.slug + (variant.id === "basis" ? "" : "-" + variant.id) + ".png";
    collectionDownload.hidden = false;
    variantList.querySelectorAll("button").forEach(function(button) {
      const active = button.dataset.variant === variant.id;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
    collectionMessage.textContent = "";
  }
  collectionPreview.hidden = !sticker;
  if (sticker) {
    variants.forEach(function(variant) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "collection-sign";
      button.dataset.variant = variant.id;
      button.textContent = variant.title;
      button.addEventListener("click", function() { showVariant(variant); });
      variantList.appendChild(button);
    });
    showVariant(variants[0]);
  } else {
    collectionStickerTitle.textContent = sign.name;
    collectionStickerDescription.textContent = "Dieser Sticker ist in Vorbereitung.";
    collectionDownload.hidden = true;
  }
  collectionMessage.textContent = "";
}

document.getElementById("close-collection").addEventListener("click", function() {
  collectionDetail.hidden = true;
  activeCollection = null;
  activeCollectionSign = null;
  if (lastCollectionButton) lastCollectionButton.focus();
});

collectionZip.addEventListener("click", async function() {
  if (!activeCollection) return;
  const collection = activeCollection;
  collectionZip.disabled = true;
  collectionMessage.textContent = "ZIP wird vorbereitet …";
  try {
    if (typeof JSZip === "undefined") throw new Error("ZIP nicht verfügbar");
    const zip = new JSZip();
    for (const entry of collectionEntries(collection)) {
      const response = await fetch(entry.sticker.image);
      if (!response.ok) throw new Error("Sticker nicht verfügbar");
      zip.file(collection.id + "-" + entry.slug + (entry.id === "basis" ? "" : "-" + entry.id) + ".png", await response.blob());
    }
    saveBlob(await zip.generateAsync({type: "blob"}), collection.id + "-collection.zip");
    collectionMessage.textContent = "ZIP wurde heruntergeladen.";
  } catch (error) {
    collectionMessage.textContent = "Das ZIP konnte gerade nicht erstellt werden.";
  } finally {
    collectionZip.disabled = false;
  }
});

renderCollectionCards();
