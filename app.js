const state = {
  images: [],
  favorites: new Set(JSON.parse(localStorage.getItem("easyimage-favorites") || "[]")), albumChecked: new Set(), albumOrder: JSON.parse(localStorage.getItem("easyimage-album-order") || "[]"), albumGroups: JSON.parse(localStorage.getItem("easyimage-album-groups") || "{}"), albumNotes: JSON.parse(localStorage.getItem("easyimage-album-notes") || "{}"), albumGroupFilter: "all", albumPreviewKey: null,
  index: -1,
  rotation: 0,
  zoom: 1,
  cropMode: false,
  crop: null,
  dragStart: null,
  fitZoom: 1,
  panX: 0,
  panY: 0,
  folderOpen: false,
  slideshow: null,
  print: {
    orientation: "portrait",
    mode: "normal",
    multiLayout: 4,
    repeatLayout: 4,
    customSize: "10x15",
  },
};

const els = {
  filePicker: document.querySelector("#filePicker"),
  openFilesBtn: document.querySelector("#openFilesBtn"),
  openFolderBtn: document.querySelector("#openFolderBtn"),
  slideshowBtn: document.querySelector("#slideshowBtn"),
  albumBtn: document.querySelector("#albumBtn"), albumCount: document.querySelector("#albumCount"), albumScreen: document.querySelector("#albumScreen"), albumGrid: document.querySelector("#albumGrid"), albumSummary: document.querySelector("#albumSummary"), albumCloseBtn: document.querySelector("#albumCloseBtn"), albumDownloadBtn: document.querySelector("#albumDownloadBtn"), albumCopyBtn: document.querySelector("#albumCopyBtn"), albumPrintBtn: document.querySelector("#albumPrintBtn"), albumListBtn: document.querySelector("#albumListBtn"), albumFolderPicker: document.querySelector("#albumFolderPicker"),
  albumSelectAllBtn: document.querySelector("#albumSelectAllBtn"), albumSelectNoneBtn: document.querySelector("#albumSelectNoneBtn"), albumRemoveBtn: document.querySelector("#albumRemoveBtn"), albumExportSelectionBtn: document.querySelector("#albumExportSelectionBtn"), albumImportSelectionBtn: document.querySelector("#albumImportSelectionBtn"), selectionFilePicker: document.querySelector("#selectionFilePicker"), albumGroupFilter: document.querySelector("#albumGroupFilter"), albumNewGroupBtn: document.querySelector("#albumNewGroupBtn"), albumAssignGroupBtn: document.querySelector("#albumAssignGroupBtn"), albumDeleteGroupBtn: document.querySelector("#albumDeleteGroupBtn"), albumInfo: document.querySelector("#albumInfo"), albumShareBtn: document.querySelector("#albumShareBtn"), albumPreviewDialog: document.querySelector("#albumPreviewDialog"), albumPreviewImage: document.querySelector("#albumPreviewImage"), albumPreviewCaption: document.querySelector("#albumPreviewCaption"), albumPreviewCloseBtn: document.querySelector("#albumPreviewCloseBtn"), albumPreviewPrevBtn: document.querySelector("#albumPreviewPrevBtn"), albumPreviewNextBtn: document.querySelector("#albumPreviewNextBtn"),
  installBtn: document.querySelector("#installBtn"),
  emptyOpenFilesBtn: document.querySelector("#emptyOpenFilesBtn"),
  emptyOpenFolderBtn: document.querySelector("#emptyOpenFolderBtn"),
  thumbs: document.querySelector("#thumbs"),
  mainImage: document.querySelector("#mainImage"),
  stage: document.querySelector("#stage"),
  favoriteBtn: document.querySelector("#favoriteBtn"),
  cropBox: document.querySelector("#cropBox"),
  editCanvas: document.querySelector("#editCanvas"),
  prevBtn: document.querySelector("#prevBtn"),
  nextBtn: document.querySelector("#nextBtn"),
  collectionMeta: document.querySelector("#collectionMeta"),
  imageCounter: document.querySelector("#imageCounter"),
  activeFileName: document.querySelector("#activeFileName"),
  filmstrip: document.querySelector(".filmstrip"),
  toggleFilmstripBtn: document.querySelector("#toggleFilmstripBtn"),
  detailsPanel: document.querySelector("#detailsPanel"),
  toggleToolsBtn: document.querySelector("#toggleToolsBtn"),
  closeToolsBtn: document.querySelector("#closeToolsBtn"),
  scrim: document.querySelector("#scrim"),
  rotateLeftBtn: document.querySelector("#rotateLeftBtn"),
  rotateRightBtn: document.querySelector("#rotateRightBtn"),
  fitBtn: document.querySelector("#fitBtn"),
  actualBtn: document.querySelector("#actualBtn"),
  zoomSlider: document.querySelector("#zoomSlider"),
  zoomValue: document.querySelector("#zoomValue"),
  mainZoomControl: document.querySelector("#mainZoomControl"),
  cropModeBtn: document.querySelector("#cropModeBtn"),
  cropActions: document.querySelector("#cropActions"),
  confirmCropBtn: document.querySelector("#confirmCropBtn"),
  cancelCropBtn: document.querySelector("#cancelCropBtn"),
  renameInput: document.querySelector("#renameInput"),
  renameBtn: document.querySelector("#renameBtn"),
  copyBtn: document.querySelector("#copyBtn"),
  downloadBtn: document.querySelector("#downloadBtn"),
  printBtn: document.querySelector("#printBtn"),
  quickPrintBtn: document.querySelector("#quickPrintBtn"),
  printOptionsBtn: document.querySelector("#printOptionsBtn"),
  sidePrintOptionsBtn: document.querySelector("#sidePrintOptionsBtn"),
  printDialog: document.querySelector("#printDialog"),
  advancedPrintBtn: document.querySelector("#advancedPrintBtn"),
  printMode: document.querySelector("#printMode"),
  printMultiLayout: document.querySelector("#printMultiLayout"),
  printRepeatLayout: document.querySelector("#printRepeatLayout"),
  printCustomSize: document.querySelector("#printCustomSize"),
  printPreview: document.querySelector("#printPreview"),
  printSummary: document.querySelector("#printSummary"),
  batchPattern: document.querySelector("#batchPattern"),
  batchStart: document.querySelector("#batchStart"),
  batchRenameBtn: document.querySelector("#batchRenameBtn"),
  statusLine: document.querySelector("#statusLine"),
  appVersion: document.querySelector("#appVersion"),
  slideshowDuration: document.querySelector("#slideshowDuration"),
  slideshowTransition: document.querySelector("#slideshowTransition"),
  slideshowLoop: document.querySelector("#slideshowLoop"),
  slideshowShuffle: document.querySelector("#slideshowShuffle"),
  slideshow: document.querySelector("#slideshow"),
  slideshowImage: document.querySelector("#slideshowImage"),
  slideshowCaption: document.querySelector("#slideshowCaption"),
  slideshowPrevBtn: document.querySelector("#slideshowPrevBtn"),
  slideshowPauseBtn: document.querySelector("#slideshowPauseBtn"),
  slideshowNextBtn: document.querySelector("#slideshowNextBtn"),
  closeSlideshowBtn: document.querySelector("#closeSlideshowBtn"),
};

const imageTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/bmp", "image/svg+xml"]);
let deferredInstallPrompt = null;
const appVersion = "2.0.21";
const minZoom = 0.25;
const maxZoom = 4;
const slideshowEffects = ["fade", "slide-left", "slide-right", "zoom", "flip"];
let thumbObserver = null;
let thumbGeneration = 0;

function setStatus(message) {
  els.statusLine.textContent = message;
}

function extensionOf(name) {
  const index = name.lastIndexOf(".");
  return index > -1 ? name.slice(index) : ".png";
}

function baseName(name) {
  const index = name.lastIndexOf(".");
  return index > -1 ? name.slice(0, index) : name;
}

function naturalSort(a, b) {
  return a.name.localeCompare(b.name, "he", { numeric: true, sensitivity: "base" });
}

function imageFromFile(file, handle = null, dirHandle = null) {
  return {
    id: crypto.randomUUID(),
    file,
    handle,
    dirHandle,
    name: file.name,
    url: URL.createObjectURL(file),
    thumbUrl: null,
    rotation: 0,
  };
}

function clearImages() {
  thumbGeneration += 1;
  thumbObserver?.disconnect();
  thumbObserver = null;
  state.images.forEach((image) => { URL.revokeObjectURL(image.url); if (image.thumbUrl) URL.revokeObjectURL(image.thumbUrl); });
  state.images = [];
  state.index = -1;
}

function setImages(images, sourceName = "", folderOpen = false) {
  clearImages();
  state.images = images.sort(naturalSort);
  state.folderOpen = folderOpen;
  state.index = images.length ? 0 : -1;
  state.rotation = 0;
  state.zoom = 1;
  renderAll(sourceName);
}

function activeImage() {
  return state.images[state.index] ?? null;
}

function renderAll(sourceName = "") {
  renderFavoriteControls();
  renderThumbs();
  renderViewer();
  els.collectionMeta.textContent = state.images.length
    ? `${state.images.length} תמונות${sourceName ? ` מתוך ${sourceName}` : ""}`
    : "בחרו תמונות או תיקייה כדי להתחיל";
}

function isFavorite(image) { return state.favorites.has(imageKey(image)); }
function imageKey(image) { return `${image.file.webkitRelativePath || image.name}|${image.file.size}|${image.file.lastModified}`; }
function saveFavorites() { localStorage.setItem("easyimage-favorites", JSON.stringify([...state.favorites])); renderFavoriteControls(); renderAlbum(); }
function exportSelectionFile() {
  const entries = state.images.filter(isFavorite).map(image => ({ path: image.file.webkitRelativePath || image.name, name: image.name, size: image.file.size, lastModified: image.file.lastModified }));
  const data = { format: "easyimage-selection", version: 1, exportedAt: new Date().toISOString(), selections: entries };
  saveBlob(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }), "easyimage-selection.json");
}
async function importSelectionFile(file) {
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (data?.format !== "easyimage-selection" || data.version !== 1 || !Array.isArray(data.selections) || data.selections.some(item => typeof item?.path !== "string" || typeof item?.name !== "string")) throw new Error("invalid");
    const imported = new Set(data.selections.map(item => `${item.path}|${Number(item.size) || 0}|${Number(item.lastModified) || 0}`));
    const merge = confirm(`הקובץ מכיל ${imported.size} בחירות. אישור ימזג אותן עם הבחירות הקיימות (${state.favorites.size}); ביטול יחליף את הבחירות הקיימות.`);
    state.favorites = merge ? new Set([...state.favorites, ...imported]) : imported;
    saveFavorites(); setStatus(`יובאו ${imported.size} בחירות`);
  } catch { setStatus("קובץ הבחירות לא תקין או לא נתמך"); }
}
function toggleFavorite(image) { if (!image) return; const key=imageKey(image); isFavorite(image) ? state.favorites.delete(key) : state.favorites.add(key); saveFavorites(); }
function renderFavoriteControls() {
  const image=activeImage(); const btn=els.favoriteBtn;
  btn.disabled=!image; btn.innerHTML=image&&isFavorite(image)?"♥ <span>באלבום</span>":"♡ <span>לאלבום</span>"; btn.setAttribute("aria-label",image&&isFavorite(image)?"הסר מהבחירה לאלבום":"הוסף לבחירה לאלבום");
  els.albumCount.textContent=String(favoriteImages().length);
}
function openAlbum() { els.albumScreen.hidden=false; document.querySelector(".workspace").hidden=true; document.querySelector(".topbar").hidden=true; renderAlbum(); }
function closeAlbum() { els.albumScreen.hidden=true; document.querySelector(".workspace").hidden=false; document.querySelector(".topbar").hidden=false; }
function saveAlbumState(){localStorage.setItem("easyimage-album-order",JSON.stringify(state.albumOrder));localStorage.setItem("easyimage-album-groups",JSON.stringify(state.albumGroups));localStorage.setItem("easyimage-album-notes",JSON.stringify(state.albumNotes));}
function groupForKey(key){return Object.entries(state.albumGroups).find(([,keys])=>keys.includes(key))?.[0]||"";}
function renderAlbumGroups(){const select=els.albumGroupFilter;const current=state.albumGroupFilter;select.replaceChildren(new Option("כל התמונות","all"));Object.keys(state.albumGroups).sort((a,b)=>a.localeCompare(b,"he")).forEach(group=>select.append(new Option(group,group)));select.value=Object.prototype.hasOwnProperty.call(state.albumGroups,current)||current==="all"?current:"all";state.albumGroupFilter=select.value;els.albumDeleteGroupBtn.disabled=select.value==="all";}
function visibleAlbumImages(){const group=state.albumGroupFilter;return favoriteImages().filter(image=>group==="all"||groupForKey(imageKey(image))===group);}
function renderAlbum() {
  if (!els.albumGrid) return; renderAlbumGroups(); const images=visibleAlbumImages(); els.albumSummary.textContent=`${images.length} תמונות נבחרו בתיקייה הפתוחה`; els.albumGrid.replaceChildren();
  images.forEach(image=>{ const key=imageKey(image); const card=document.createElement("article"); card.className="album-card"; card.draggable=true; card.dataset.imageKey=key; card.title="גררו לסידור או לחצו לתצוגה מוגדלת"; card.addEventListener("dragstart",()=>{card.classList.add("dragging");state.albumPreviewKey=key;}); card.addEventListener("dragend",()=>card.classList.remove("dragging")); card.addEventListener("dragover",event=>event.preventDefault()); card.addEventListener("drop",event=>{event.preventDefault();reorderAlbumImage(state.albumPreviewKey,key);}); const check=document.createElement("input"); check.type="checkbox"; check.checked=state.albumChecked.has(key); check.setAttribute("aria-label",`בחר ${image.name} לפעולה`); check.addEventListener("change",()=>{check.checked?state.albumChecked.add(key):state.albumChecked.delete(key);updateAlbumSummary();}); const img=document.createElement("img"); img.src=image.url; img.alt=image.name; img.addEventListener("click",()=>openAlbumPreview(image)); const name=document.createElement("span"); name.className="album-card-name"; name.textContent=image.name; const note=document.createElement("textarea"); note.className="album-note"; note.rows=2; note.placeholder="הערה לתמונה"; note.value=state.albumNotes[key]||""; note.setAttribute("aria-label",`הערה עבור ${image.name}`); note.addEventListener("click",event=>event.stopPropagation()); note.addEventListener("input",()=>{state.albumNotes[key]=note.value;saveAlbumState();}); const group=groupForKey(key); if(group){const badge=document.createElement("small");badge.className="album-group-badge";badge.textContent=group;card.append(badge);} card.append(check,img,name,note); els.albumGrid.append(card); }); updateAlbumSummary();
}
function reorderAlbumImage(draggedKey,targetKey){if(!draggedKey||draggedKey===targetKey)return;const order=favoriteImages().map(imageKey);const next=order.filter(key=>key!==draggedKey);const targetIndex=next.indexOf(targetKey);next.splice(targetIndex<0?next.length:targetIndex,0,draggedKey);state.albumOrder=[...next,...state.albumOrder.filter(key=>!next.includes(key))];saveAlbumState();renderAlbum();}
function checkedAlbumImages(){return favoriteImages().filter(i=>state.albumChecked.has(imageKey(i)));}
function updateAlbumSummary(){const visible=visibleAlbumImages();const count=checkedAlbumImages().length;const bytes=visible.reduce((sum,image)=>sum+image.file.size,0);els.albumSummary.textContent=`${visible.length} תמונות נבחרו בתיקייה הפתוחה`;els.albumInfo.textContent=`${visible.length} תמונות · ${formatBytes(bytes)}`;[els.albumRemoveBtn,els.albumCopyBtn,els.albumDownloadBtn,els.albumAssignGroupBtn].forEach(button=>{button.disabled=count===0;});}
function selectAllAlbumImages(){visibleAlbumImages().forEach(image=>state.albumChecked.add(imageKey(image)));renderAlbum();}
function selectNoAlbumImages(){state.albumChecked.clear();renderAlbum();}
function removeCheckedAlbumImages(){const selected=new Set(checkedAlbumImages().map(imageKey));if(!selected.size)return setStatus("סמנו תמונות להסרה");state.favorites=new Set([...state.favorites].filter(key=>!selected.has(key)));state.albumOrder=state.albumOrder.filter(key=>!selected.has(key));Object.keys(state.albumNotes).forEach(key=>{if(selected.has(key))delete state.albumNotes[key];});Object.values(state.albumGroups).forEach(keys=>{for(let index=keys.length-1;index>=0;index-=1){if(selected.has(keys[index]))keys.splice(index,1);}});state.albumChecked.clear();saveAlbumState();saveFavorites();setStatus(`הוסרו ${selected.size} תמונות מהאלבום`);}
function createAlbumGroup(){const name=prompt("שם הקבוצה החדשה:")?.trim();if(!name||state.albumGroups[name])return;if(!state.albumGroups[name])state.albumGroups[name]=[];state.albumGroupFilter=name;saveAlbumState();renderAlbum();}
function assignCheckedToGroup(){const group=state.albumGroupFilter==="all"?prompt("שם הקבוצה לשיוך:")?.trim():state.albumGroupFilter;if(!group)return;if(!state.albumGroups[group])state.albumGroups[group]=[];const selected=checkedAlbumImages().map(imageKey);Object.values(state.albumGroups).forEach(keys=>{for(const key of selected){const index=keys.indexOf(key);if(index>=0)keys.splice(index,1);}});state.albumGroups[group].push(...selected);saveAlbumState();renderAlbum();setStatus(`שויכו ${selected.length} תמונות לקבוצה`);}
function deleteAlbumGroup(){const group=state.albumGroupFilter;if(group==="all")return;delete state.albumGroups[group];state.albumGroupFilter="all";saveAlbumState();renderAlbum();}
function formatBytes(bytes){if(!bytes)return "0B";const units=["B","KB","MB","GB"];const index=Math.min(Math.floor(Math.log(bytes)/Math.log(1024)),units.length-1);return `${(bytes/1024**index).toFixed(index?1:0)}${units[index]}`;}
function openAlbumPreview(image){state.albumPreviewKey=imageKey(image);renderAlbumPreview();els.albumPreviewDialog.showModal();}
function renderAlbumPreview(){const image=visibleAlbumImages().find(item=>imageKey(item)===state.albumPreviewKey)||visibleAlbumImages()[0];if(!image)return;state.albumPreviewKey=imageKey(image);els.albumPreviewImage.src=image.url;els.albumPreviewImage.alt=image.name;els.albumPreviewCaption.textContent=state.albumNotes[state.albumPreviewKey]?`${image.name} — ${state.albumNotes[state.albumPreviewKey]}`:image.name;}
function moveAlbumPreview(direction){const images=visibleAlbumImages();const index=images.findIndex(image=>imageKey(image)===state.albumPreviewKey);if(index<0)return;state.albumPreviewKey=imageKey(images[(index+direction+images.length)%images.length]);renderAlbumPreview();}

function updatePanels() {
  const anyOpen = els.detailsPanel.classList.contains("open") || els.filmstrip.classList.contains("open");
  els.scrim.hidden = !anyOpen;
  els.toggleToolsBtn.setAttribute("aria-expanded", String(els.detailsPanel.classList.contains("open")));
  els.toggleFilmstripBtn.setAttribute("aria-expanded", String(els.filmstrip.classList.contains("open")));
}

function togglePanel(panel) {
  const target = panel === "tools" ? els.detailsPanel : els.filmstrip;
  const other = panel === "tools" ? els.filmstrip : els.detailsPanel;
  const willOpen = !target.classList.contains("open");
  other.classList.remove("open");
  target.classList.toggle("open", willOpen);
  updatePanels();
}

function closePanels() {
  els.detailsPanel.classList.remove("open");
  els.filmstrip.classList.remove("open");
  updatePanels();
}

function renderThumbs() {
  thumbGeneration += 1;
  const generation = thumbGeneration;
  thumbObserver?.disconnect();
  els.thumbs.replaceChildren();
  const fragment = document.createDocumentFragment();
  const visibleThumbs = new Set();
  state.images.forEach((image, index) => {
    const button = document.createElement("button");
    button.className = `thumb${index === state.index ? " active" : ""}`;
    button.type = "button";
    button.title = image.name;
    button.setAttribute("aria-label", `פתח ${image.name}`);
    button.addEventListener("click", () => selectImage(index));

    const thumb = document.createElement("img");
    thumb.loading = "lazy";
    thumb.decoding = "async";
    if (index === state.index || image.thumbUrl || image.file.size < 2 * 1024 * 1024) thumb.src = image.thumbUrl ?? image.url;
    else thumb.dataset.imageIndex = String(index);
    thumb.alt = "";
    button.append(thumb);
    fragment.append(button);
    visibleThumbs.add(button);
  });
  els.thumbs.append(fragment);
  thumbObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const index = Number(entry.target.dataset.imageIndex);
      const image = state.images[index];
      const img = entry.target.querySelector("img");
      if (!image || !img) continue;
      thumbObserver.unobserve(entry.target);
      if (image.thumbUrl) { img.src = image.thumbUrl; continue; }
      if (image.file.size < 2 * 1024 * 1024 || image.generatingThumb) { img.src = image.url; continue; }
      const jobGeneration = generation;
      image.generatingThumb = true;
      createImageBitmap(image.file, { resizeWidth: 320, resizeHeight: 240, resizeQuality: "medium" }).then(async (bitmap) => {
        if (jobGeneration !== thumbGeneration) { bitmap.close(); return; }
        const canvas = document.createElement("canvas"); canvas.width = bitmap.width; canvas.height = bitmap.height;
        canvas.getContext("2d").drawImage(bitmap, 0, 0); bitmap.close();
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", .78));
        if (!blob || jobGeneration !== thumbGeneration) return;
        image.thumbUrl = URL.createObjectURL(blob);
        img.src = image.thumbUrl;
      }).catch(() => { if (jobGeneration === thumbGeneration) img.src = image.url; }).finally(() => { image.generatingThumb = false; });
    }
  }, { root: els.thumbs, rootMargin: "240px" });
  els.thumbs.querySelectorAll("[data-image-index]").forEach((button) => thumbObserver.observe(button));
}

function renderViewer() {
  renderFavoriteControls();
  const image = activeImage();
  els.stage.classList.toggle("has-image", Boolean(image));
  els.imageCounter.textContent = image ? `${state.index + 1} / ${state.images.length}` : "0 / 0";
  els.activeFileName.textContent = image?.name ?? "אין תמונה";
  els.renameInput.value = image ? baseName(image.name) : "";
  els.mainImage.src = image?.url ?? "";
  els.mainImage.alt = image?.name ?? "";
  state.rotation = image?.rotation ?? 0;
  els.mainImage.style.setProperty("--rotation", `${state.rotation}deg`);
  applyFitSize();
  applyZoomUi();
  els.prevBtn.disabled = state.images.length < 2;
  els.nextBtn.disabled = state.images.length < 2;
  setToolDisabled(!image);
  resetCrop();
  renderPrintPreview();
}

function setToolDisabled(disabled) {
  [
    els.rotateLeftBtn, els.rotateRightBtn, els.fitBtn, els.actualBtn, els.cropModeBtn,
    els.confirmCropBtn, els.cancelCropBtn, els.renameBtn, els.copyBtn, els.downloadBtn, els.printBtn,
    els.quickPrintBtn, els.printOptionsBtn, els.sidePrintOptionsBtn, els.batchRenameBtn,
  ].forEach((button) => { button.disabled = disabled; });
  els.zoomSlider.disabled = disabled;
  els.mainZoomControl.hidden = disabled;
}

function setZoom(value) {
  state.zoom = Math.min(maxZoom, Math.max(minZoom, value));
  clampPan();
  applyZoomUi();
}

function applyZoomUi() {
  els.mainImage.style.setProperty("--zoom", state.zoom);
  els.mainImage.style.setProperty("--pan-x", `${state.panX}px`);
  els.mainImage.style.setProperty("--pan-y", `${state.panY}px`);
  els.zoomSlider.value = Math.round(state.zoom * 100);
  els.zoomValue.textContent = `${Math.round(state.zoom * 100)}%`;
}

function calculateFitZoom() {
  const image = activeImage();
  if (!image || !els.mainImage.naturalWidth || !els.mainImage.naturalHeight) return 1;
  applyFitSize();
  state.fitZoom = 1;
  return state.fitZoom;
}

function applyFitSize() {
  const image = activeImage();
  if (!image || !els.mainImage.naturalWidth || !els.mainImage.naturalHeight) {
    els.mainImage.style.removeProperty("--fit-width");
    els.mainImage.style.removeProperty("--fit-height");
    return;
  }
  const stageRect = els.stage.getBoundingClientRect();
  const availableWidth = Math.max(80, stageRect.width);
  const availableHeight = Math.max(80, stageRect.height);
  const rotated = image.rotation % 180 !== 0;
  const naturalWidth = els.mainImage.naturalWidth;
  const naturalHeight = els.mainImage.naturalHeight;
  const fitScale = rotated
    ? Math.min(availableWidth / naturalHeight, availableHeight / naturalWidth)
    : Math.min(availableWidth / naturalWidth, availableHeight / naturalHeight);
  els.mainImage.style.setProperty("--fit-width", `${Math.max(1, naturalWidth * fitScale)}px`);
  els.mainImage.style.setProperty("--fit-height", `${Math.max(1, naturalHeight * fitScale)}px`);
}

function fitImageToStage() {
  resetPan();
  setZoom(calculateFitZoom());
}

function resetPan() {
  state.panX = 0;
  state.panY = 0;
  state.panStart = null;
  state.panOrigin = null;
}

function panBounds() {
  const image = activeImage();
  if (!image || !els.mainImage.naturalWidth || !els.mainImage.naturalHeight) return { x: 0, y: 0 };
  const stageRect = els.stage.getBoundingClientRect();
  const fitWidth = Number.parseFloat(els.mainImage.style.getPropertyValue("--fit-width")) || 0;
  const fitHeight = Number.parseFloat(els.mainImage.style.getPropertyValue("--fit-height")) || 0;
  const rotated = image.rotation % 180 !== 0;
  const displayWidth = (rotated ? fitHeight : fitWidth) * state.zoom;
  const displayHeight = (rotated ? fitWidth : fitHeight) * state.zoom;
  return {
    x: Math.max(0, (displayWidth - stageRect.width) / 2),
    y: Math.max(0, (displayHeight - stageRect.height) / 2),
  };
}

function clampPan() {
  const bounds = panBounds();
  state.panX = Math.min(bounds.x, Math.max(-bounds.x, state.panX));
  state.panY = Math.min(bounds.y, Math.max(-bounds.y, state.panY));
}

function selectImage(index) {
  if (!state.images.length) return;
  state.index = (index + state.images.length) % state.images.length;
  state.zoom = 1;
  resetPan();
  renderThumbs();
  renderViewer();
  if (els.mainImage.complete) fitImageToStage();
  if (state.images.length) closePanels();
}

async function openFiles(files) {
  const images = [...files].filter((file) => file.type.startsWith("image/") || imageTypes.has(file.type));
  setImages(images.map((file) => imageFromFile(file)), "", false);
  setStatus(images.length ? "התמונות נטענו" : "לא נמצאו קבצי תמונה");
}

async function openFileHandles(handles) {
  const images = [];
  for (const handle of handles) {
    const file = await handle.getFile();
    if (file.type.startsWith("image/") || imageTypes.has(file.type)) {
      images.push(imageFromFile(file, handle));
    }
  }
  setImages(images, "", false);
  setStatus(images.length ? "התמונות נפתחו מהמערכת" : "לא נמצאו קבצי תמונה");
}

async function openFolder() {
  if (!("showDirectoryPicker" in window)) {
    setStatus("פתיחת תיקייה נתמכת בעיקר בכרום וב-Edge. אפשר לבחור כמה תמונות ידנית.");
    els.filePicker.click();
    return false;
  }

  try {
    const dir = await window.showDirectoryPicker();
    const images = [];
    for await (const entry of dir.values()) {
      if (entry.kind !== "file") continue;
      const file = await entry.getFile();
      if (file.type.startsWith("image/") || imageTypes.has(file.type)) {
        images.push(imageFromFile(file, entry, dir));
      }
    }
    setImages(images, dir.name, true);
    setStatus(images.length ? "התיקייה נטענה" : "לא נמצאו תמונות בתיקייה");
    return images.length > 0;
  } catch (error) {
    if (error.name !== "AbortError") setStatus("לא הצלחתי לפתוח את התיקייה");
    return false;
  }
}

function shuffledIndices() {
  const order = state.images.map((_, index) => index);
  for (let index = order.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [order[index], order[other]] = [order[other], order[index]];
  }
  return order;
}

async function openSlideshowSettings() {
  if (!state.folderOpen) {
    setStatus("בחרו תיקייה להצגת שקופיות");
    const opened = await openFolder();
    if (!opened) return;
  }
  if (!state.images.length) return;
  startSlideshow();
}

function currentSlideshowImage() {
  if (!state.slideshow) return null;
  return state.images[state.slideshow.order[state.slideshow.position]] ?? null;
}

function renderSlideshow() {
  const image = currentSlideshowImage();
  if (!image) return;
  els.slideshowImage.src = image.url;
  els.slideshowImage.alt = image.name;
  els.slideshowImage.style.setProperty("--rotation", `${image.rotation ?? 0}deg`);
  els.slideshowCaption.textContent = `${state.slideshow.position + 1} / ${state.slideshow.order.length} · ${image.name}`;
  const effect = state.slideshow.transition === "cycle"
    ? slideshowEffects[state.slideshow.effectIndex++ % slideshowEffects.length]
    : state.slideshow.transition;
  els.slideshow.dataset.effect = effect;
  if (effect !== "none") {
    els.slideshowImage.classList.remove("slide-in");
    void els.slideshowImage.offsetWidth;
    els.slideshowImage.classList.add("slide-in");
  }
}

function clearSlideshowTimer() {
  if (state.slideshow?.timer) window.clearTimeout(state.slideshow.timer);
  if (state.slideshow) state.slideshow.timer = null;
}

function scheduleSlideshow() {
  clearSlideshowTimer();
  if (!state.slideshow || state.slideshow.paused || state.slideshow.order.length < 2) return;
  state.slideshow.timer = window.setTimeout(() => moveSlideshow(1, true), state.slideshow.duration * 1000);
}

function updateSlideshowPauseButton() {
  if (!state.slideshow) return;
  els.slideshowPauseBtn.textContent = state.slideshow.paused ? "▶" : "Ⅱ";
  els.slideshowPauseBtn.setAttribute("aria-label", state.slideshow.paused ? "המשך מצגת" : "השהה מצגת");
  els.slideshowPauseBtn.title = state.slideshow.paused ? "המשך" : "השהה";
}

function moveSlideshow(direction, automatic = false) {
  if (!state.slideshow) return;
  const next = state.slideshow.position + direction;
  if (next >= 0 && next < state.slideshow.order.length) {
    state.slideshow.position = next;
  } else if (state.slideshow.loop) {
    state.slideshow.position = direction > 0 ? 0 : state.slideshow.order.length - 1;
  } else {
    if (automatic) {
      state.slideshow.paused = true;
      updateSlideshowPauseButton();
    }
    clearSlideshowTimer();
    return;
  }
  renderSlideshow();
  scheduleSlideshow();
}

function toggleSlideshowPause() {
  if (!state.slideshow) return;
  state.slideshow.paused = !state.slideshow.paused;
  updateSlideshowPauseButton();
  scheduleSlideshow();
}

function updateSlideshowSettings() {
  if (!state.slideshow) return;
  const currentImageIndex = state.slideshow.order[state.slideshow.position];
  const shuffle = els.slideshowShuffle.checked;
  if (shuffle !== state.slideshow.shuffle) {
    state.slideshow.order = shuffle ? shuffledIndices() : state.images.map((_, index) => index);
    state.slideshow.position = Math.max(0, state.slideshow.order.indexOf(currentImageIndex));
    state.slideshow.shuffle = shuffle;
  }
  state.slideshow.duration = Number(els.slideshowDuration.value) || 3;
  state.slideshow.transition = els.slideshowTransition.value;
  state.slideshow.loop = els.slideshowLoop.checked;
  scheduleSlideshow();
}

function startSlideshow() {
  if (!state.images.length) return;
  const order = els.slideshowShuffle.checked ? shuffledIndices() : state.images.map((_, index) => index);
  const activePosition = order.indexOf(state.index);
  state.slideshow = {
    order,
    position: activePosition >= 0 ? activePosition : 0,
    duration: Number(els.slideshowDuration.value) || 3,
    transition: els.slideshowTransition.value,
    effectIndex: 0,
    loop: els.slideshowLoop.checked,
    shuffle: els.slideshowShuffle.checked,
    paused: false,
    timer: null,
  };
  els.slideshow.hidden = false;
  updateSlideshowPauseButton();
  renderSlideshow();
  scheduleSlideshow();
  if (els.slideshow.requestFullscreen) els.slideshow.requestFullscreen().catch(() => {});
}

function closeSlideshow() {
  if (!state.slideshow) return;
  clearSlideshowTimer();
  state.slideshow = null;
  els.slideshow.hidden = true;
  els.slideshowImage.removeAttribute("src");
  if (document.fullscreenElement === els.slideshow) document.exitFullscreen().catch(() => {});
}

function rotate(delta) {
  const image = activeImage();
  if (!image) return;
  image.rotation = (image.rotation + delta + 360) % 360;
  resetPan();
  renderViewer();
  fitImageToStage();
}

async function imageToCanvas(image) {
  const bitmap = await createImageBitmap(image.file);
  const canvas = els.editCanvas;
  const rotated = image.rotation % 180 !== 0;
  canvas.width = rotated ? bitmap.height : bitmap.width;
  canvas.height = rotated ? bitmap.width : bitmap.height;
  const ctx = canvas.getContext("2d");
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((image.rotation * Math.PI) / 180);
  ctx.drawImage(bitmap, -bitmap.width / 2, -bitmap.height / 2);
  ctx.restore();
  bitmap.close?.();
  return canvas;
}

async function downloadActive() {
  const image = activeImage();
  if (!image) return;
  const canvas = await imageToCanvas(image);
  canvas.toBlob((blob) => {
    saveBlob(blob, image.name);
  }, image.file.type || "image/png", .95);
}

function favoriteImages() { const images=state.images.filter(isFavorite); const byKey=new Map(images.map(image=>[imageKey(image),image])); const ordered=state.albumOrder.filter(key=>byKey.has(key)).map(key=>byKey.get(key)); images.forEach(image=>{if(!state.albumOrder.includes(imageKey(image)))ordered.push(image);}); return ordered; }
function exportFavoriteList() { const rows=favoriteImages().map(i=>i.file.webkitRelativePath||i.name); saveBlob(new Blob(["\ufeff"+rows.join("\r\n")],{type:"text/csv;charset=utf-8"}),"album-selection.csv"); }
function fileAsDataUrl(file){return new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>resolve("");reader.readAsDataURL(file);});}
async function shareAlbum(){const images=visibleAlbumImages();if(!images.length)return setStatus("אין תמונות לשיתוף");const cards=await Promise.all(images.map(async image=>{const key=imageKey(image);const src=await fileAsDataUrl(image.file);const note=state.albumNotes[key]||"";return `<article><img src="${src}" alt="${escapeHtml(image.name)}"><strong>${escapeHtml(image.name)}</strong>${note?`<p>${escapeHtml(note)}</p>`:""}</article>`;}));const html=`<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><title>אלבום תמונות</title><style>body{font-family:Arial;padding:24px;background:#f5f7fb;color:#172033}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:16px}article{background:white;padding:10px;border-radius:10px;box-shadow:0 1px 5px #0002}img{width:100%;height:160px;object-fit:contain;background:#eef1f6}strong{display:block;margin-top:8px;overflow-wrap:anywhere}p{white-space:pre-wrap;color:#536078}</style><h1>אלבום תמונות</h1><main>${cards.join("")}</main></html>`;const file=new File([html],"album-index.html",{type:"text/html"});if(navigator.share&&(!navigator.canShare||navigator.canShare({files:[file]}))){try{await navigator.share({title:"אלבום תמונות",files:[file]});setStatus("האלבום שותף");return;}catch(error){if(error.name==="AbortError")return;}}saveBlob(file,file.name);setStatus("נוצר קובץ לשיתוף");}
async function writeImagesToDirectory(images,dir){for(const image of images){const fileName=await uniqueFileName(dir,image.name);const handle=await dir.getFileHandle(fileName,{create:true});const writable=await handle.createWritable();await writable.write(image.file);await writable.close();}}
async function downloadFavorites() { const images=checkedAlbumImages(); if(!images.length)return setStatus("סמנו תמונות להורדה"); if(images.length===1){saveBlob(images[0].file,images[0].name);return;} if("showDirectoryPicker" in window){try{const dir=await showDirectoryPicker({mode:"readwrite"});await writeImagesToDirectory(images,dir);setStatus(`${images.length} תמונות נכתבו לתיקייה`);return;}catch(e){if(e.name==="AbortError")return;}} images.forEach((image,n)=>setTimeout(()=>saveBlob(image.file,image.name),n*250));setStatus(`מתחילה הורדה של ${images.length} תמונות`); }
async function copyFavoritesToPickedFolder(){const images=checkedAlbumImages();if(!images.length)return setStatus("סמנו תמונות להעתקה");if(!("showDirectoryPicker" in window))return setStatus("הדפדפן אינו תומך בבחירת תיקיית יעד");try{const dir=await showDirectoryPicker({mode:"readwrite"});await writeImagesToDirectory(images,dir);setStatus(`${images.length} תמונות הועתקו לתיקייה`);}catch(e){if(e.name!=="AbortError")setStatus("לא ניתן לכתוב לתיקייה שנבחרה");}}
async function printFavorites(){const images=favoriteImages();if(!images.length)return setStatus("פתחו את התיקייה עם התמונות שנבחרו");const sources=await Promise.all(images.map(i=>new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve({src:reader.result,name:i.name});reader.onerror=()=>resolve(null);reader.readAsDataURL(i.file)})));const w=window.open("","_blank");if(!w)return setStatus("אפשרו חלונות קופצים כדי להדפיס");w.document.write(`<html dir="rtl"><meta charset="utf-8"><title>בחירה לאלבום</title><style>body{font-family:Arial;display:grid;grid-template-columns:repeat(3,1fr);gap:12px}figure{margin:0;break-inside:avoid}img{width:100%;height:180px;object-fit:contain}figcaption{font-size:12px}</style>${sources.filter(Boolean).map(x=>`<figure><img src="${x.src}"><figcaption>${escapeHtml(x.name)}</figcaption></figure>`).join("")}<script>onload=()=>print()<\/script></html>`);w.document.close();}

function saveBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function saveNewFileBlob(blob, name, dirHandle = null) {
  if (dirHandle && "getFileHandle" in dirHandle) {
    try {
      const permission = await dirHandle.requestPermission?.({ mode: "readwrite" });
      if (!permission || permission === "granted") {
        const fileName = await uniqueFileName(dirHandle, name);
        const handle = await dirHandle.getFileHandle(fileName, { create: true });
        const writable = await handle.createWritable();
        await writable.write(blob);
        await writable.close();
        return fileName;
      }
    } catch {
      // Fall back to browser download when direct folder write is unavailable.
    }
  }
  saveBlob(blob, name);
  return name;
}

async function uniqueFileName(dirHandle, wantedName) {
  const ext = extensionOf(wantedName);
  const base = baseName(wantedName);
  for (let index = 0; index < 1000; index += 1) {
    const candidate = index ? `${base}-${index}${ext}` : wantedName;
    try {
      await dirHandle.getFileHandle(candidate);
    } catch {
      return candidate;
    }
  }
  return `${base}-${Date.now()}${ext}`;
}

async function copyImage() {
  const image = activeImage();
  if (!image) return;
  try {
    const canvas = await imageToCanvas(image);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
    setStatus("התמונה הועתקה ללוח");
  } catch {
    setStatus("הדפדפן לא אישר העתקת תמונה. אפשר להשתמש בשמירת עותק.");
  }
}

async function renameActive() {
  const image = activeImage();
  if (!image) return;
  const clean = els.renameInput.value.trim();
  if (!clean) return setStatus("צריך להזין שם קובץ");
  const oldName = image.name;
  const newName = `${clean}${extensionOf(image.name)}`;
  const renamedOnDisk = await renameOnDisk(image, newName);
  image.name = newName;
  renderThumbs();
  renderViewer();
  setStatus(renamedOnDisk ? "שם הקובץ שונה בתיקייה" : `השם עודכן בתצוגה. נשמר עותק בשם ${newName} במקום שינוי ${oldName}`);
}

async function batchRename() {
  const pattern = els.batchPattern.value.trim() || "תמונה-{n}";
  let number = Number(els.batchStart.value) || 1;
  let diskChanges = 0;
  for (const image of state.images) {
    const name = pattern.replaceAll("{n}", String(number).padStart(3, "0"));
    const newName = `${name}${extensionOf(image.name)}`;
    if (await renameOnDisk(image, newName)) diskChanges += 1;
    image.name = newName;
    number += 1;
  }
  renderAll();
  setStatus(diskChanges ? `${diskChanges} קבצים שונו בתיקייה` : "שמות הקבוצה עודכנו בתצוגה");
}

async function renameOnDisk(image, newName) {
  if (!image.dirHandle || !("removeEntry" in image.dirHandle)) return false;
  try {
    const permission = await image.dirHandle.requestPermission?.({ mode: "readwrite" });
    if (permission && permission !== "granted") return false;
    const newHandle = await image.dirHandle.getFileHandle(newName, { create: true });
    const writable = await newHandle.createWritable();
    await writable.write(image.file);
    await writable.close();
    if (newName !== image.name) await image.dirHandle.removeEntry(image.name);
    image.handle = newHandle;
    image.file = await newHandle.getFile();
    URL.revokeObjectURL(image.url);
    image.url = URL.createObjectURL(image.file);
    return true;
  } catch {
    return false;
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;",
  }[char]));
}

function currentPrintOptions(overrides = {}) {
  return { ...state.print, ...overrides };
}

function readPrintOptions() {
  const orientationInput = document.querySelector("input[name='printOrientation']:checked");
  state.print.orientation = orientationInput?.value ?? "portrait";
  state.print.mode = els.printMode.value;
  state.print.multiLayout = Number(els.printMultiLayout.value);
  state.print.repeatLayout = Number(els.printRepeatLayout.value);
  state.print.customSize = els.printCustomSize.value;
  return currentPrintOptions();
}

function writePrintOptions(options = state.print) {
  const orientation = document.querySelector(`input[name='printOrientation'][value='${options.orientation}']`);
  if (orientation) orientation.checked = true;
  els.printMode.value = options.mode;
  els.printMultiLayout.value = String(options.multiLayout);
  els.printRepeatLayout.value = String(options.repeatLayout);
  els.printCustomSize.value = options.customSize;
}

function printItemsForOptions(options) {
  const image = activeImage();
  if (!image) return [];
  if (options.mode === "multi") return state.images;
  if (options.mode === "repeat") {
    return Array.from({ length: options.repeatLayout }, () => image);
  }
  return [image];
}

function countForOptions(options) {
  if (options.mode === "multi") return options.multiLayout;
  if (options.mode === "repeat") return options.repeatLayout;
  return 1;
}

function updatePrintControls() {
  const options = readPrintOptions();
  document.querySelectorAll("[data-print-setting]").forEach((setting) => {
    setting.hidden = setting.dataset.printSetting !== options.mode;
  });
  renderPrintPreview(options);
}

function renderPrintPreview(options = state.print) {
  const image = activeImage();
  els.printPreview.replaceChildren();
  els.printPreview.className = `print-preview ${options.orientation} mode-${options.mode}`;
  if (!image) {
    els.printSummary.textContent = "בחרו תמונה כדי לראות תצוגה מקדימה.";
    return;
  }

  const page = document.createElement("div");
  page.className = `preview-page slots-${countForOptions(options)} custom-${options.customSize}`;
  const layout = gridLayout(countForOptions(options), options.orientation);
  page.style.setProperty("--preview-cols", layout.columns);
  page.style.setProperty("--preview-rows", layout.rows);
  const items = printItemsForOptions(options).slice(0, countForOptions(options));
  items.forEach((item, index) => {
    const slot = document.createElement("div");
    slot.className = "preview-slot";
    const thumb = document.createElement("img");
    thumb.src = item.url;
    thumb.alt = "";
    slot.append(thumb);
    if (options.mode === "multi") {
      const badge = document.createElement("span");
      badge.textContent = String(index + 1);
      slot.append(badge);
    }
    page.append(slot);
  });
  els.printPreview.append(page);

  const summaries = {
    normal: "תמונה אחת מותאמת לדף מלא ככל האפשר.",
    multi: `${Math.min(state.images.length, options.multiLayout)} מתוך ${state.images.length} תמונות בעמוד הראשון, והשאר ימשיכו לעמודים הבאים.`,
    repeat: `${options.repeatLayout} עותקים של התמונה הפעילה בכל עמוד.`,
    custom: `התמונה הפעילה תודפס בגודל ${labelForCustomSize(options.customSize)} במרכז הדף.`,
  };
  els.printSummary.textContent = summaries[options.mode];
}

function labelForCustomSize(size) {
  return {
    half: "חצי עמוד",
    "10x15": "10×15 ס״מ",
    "13x18": "13×18 ס״מ",
    a5: "A5",
    quarter: "רבע עמוד",
  }[size] ?? size;
}

function customSizeCss(size) {
  return {
    half: "width:100%;height:50%;",
    "10x15": "width:min(10cm, 100%);height:min(15cm, 100%);",
    "13x18": "width:min(13cm, 100%);height:min(18cm, 100%);",
    a5: "width:min(14.8cm, 100%);height:min(21cm, 100%);",
    quarter: "width:50%;height:50%;",
  }[size] ?? "width:100%;height:100%;";
}

function pageSizeStyle(orientation) {
  return orientation === "landscape"
    ? "--page-width:283mm;--page-height:196mm;"
    : "--page-width:196mm;--page-height:283mm;";
}

function openPrintOptions() {
  if (!activeImage()) return;
  writePrintOptions();
  updatePrintControls();
  if (typeof els.printDialog.showModal === "function") {
    els.printDialog.showModal();
  } else {
    setStatus("הדפדפן לא תומך בחלונית אפשרויות הדפסה.");
  }
}

async function printActive() {
  await printWithOptions(currentPrintOptions({ mode: "normal" }));
}

async function printAdvanced() {
  const options = readPrintOptions();
  await printWithOptions(options);
}

async function printSourceForImage(image) {
  if (!image.rotation) return image.url;
  try {
    const canvas = await imageToCanvas(image);
    return canvas.toDataURL(image.file.type || "image/png", .95);
  } catch {
    return image.url;
  }
}

function chunkItems(items, size) {
  const chunks = [];
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }
  return chunks;
}

async function printWithOptions(options) {
  const items = printItemsForOptions(options);
  if (!items.length) return;
  const printWindow = window.open("", "_blank", "popup,width=980,height=760");
  if (!printWindow) return setStatus("הדפדפן חסם את חלון ההדפסה");
  const title = options.mode === "multi" ? "הדפסת תמונות" : items[0].name;
  const customStyle = options.mode === "custom" ? customSizeCss(options.customSize) : "";
  const gridCount = countForOptions(options);
  const sources = [];
  for (const image of items) {
    sources.push({
      src: await printSourceForImage(image),
      name: image.name,
    });
  }
  const sheets = chunkItems(sources, gridCount).map((sheetItems) => `
    <main class="print-sheet">
      ${sheetItems.map((image) => `
        <figure class="print-cell">
          <div class="print-photo-frame">
            <img src="${image.src}" alt="${escapeHtml(image.name)}">
          </div>
        </figure>
      `).join("")}
      ${Array.from({ length: gridCount - sheetItems.length }, () => "<figure class=\"print-cell empty\"></figure>").join("")}
    </main>
  `).join("");

  printWindow.document.write(`
    <!doctype html>
    <html lang="he" dir="rtl">
      <head>
        <title>${escapeHtml(title)}</title>
        <style>
          @page { size: A4 ${options.orientation}; margin: 7mm; }
          * { box-sizing: border-box; }
          html, body {
            margin: 0;
            padding: 0;
            width: 100%;
            min-height: 100%;
            background: #fff;
          }
          body { font-family: Arial, sans-serif; }
          .print-sheet {
            width: var(--page-width);
            height: var(--page-height);
            padding: 1mm;
            display: grid;
            grid-template-columns: repeat(var(--cols, 1), minmax(0, 1fr));
            grid-template-rows: repeat(var(--rows, 1), minmax(0, 1fr));
            gap: 1mm;
            overflow: hidden;
            page-break-after: always;
            break-after: page;
          }
          .print-sheet:last-child { page-break-after: auto; break-after: auto; }
          .print-cell {
            margin: 0;
            padding: 0;
            min-width: 0;
            min-height: 0;
            display: grid;
            place-items: center;
            overflow: hidden;
            page-break-inside: avoid;
            break-inside: avoid;
          }
          .print-photo-frame {
            position: relative;
            width: 100%;
            height: 100%;
            min-width: 0;
            min-height: 0;
            overflow: hidden;
          }
          .print-cell img {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            object-fit: contain;
            object-position: center center;
            display: block;
          }
          .mode-normal .print-sheet { --cols: 1; --rows: 1; }
          .mode-normal .print-cell { width: 100%; height: 100%; }
          .mode-multi .print-sheet,
          .mode-repeat .print-sheet { --cols: var(--grid-cols); --rows: var(--grid-rows); }
          .mode-custom .print-sheet { --cols: 1; --rows: 1; place-items: center; }
          .mode-custom .print-cell { ${customStyle} }
          @media print {
            body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          }
        </style>
      </head>
      <body class="mode-${options.mode}" style="${pageSizeStyle(options.orientation)}${gridStyle(gridCount, options.orientation)}">
        ${sheets}
        <script>
          const images = [...document.images];
          Promise.all(images.map((image) => {
            if (image.decode) return image.decode().catch(() => {});
            if (image.complete) return Promise.resolve();
            return new Promise((resolve) => {
              image.addEventListener("load", resolve, { once: true });
              image.addEventListener("error", resolve, { once: true });
            });
          })).then(() => setTimeout(() => {
            window.focus();
            window.print();
          }, 80));
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
  setStatus("נשלח לחלון ההדפסה. בחירת המדפסת בפועל מנוהלת על ידי הדפדפן.");
}

function gridLayout(count, orientation) {
  if (count === 2) {
    return orientation === "landscape" ? { columns: 2, rows: 1 } : { columns: 1, rows: 2 };
  }
  if (count === 6) {
    return orientation === "landscape" ? { columns: 3, rows: 2 } : { columns: 2, rows: 3 };
  }
  const columns = Math.ceil(Math.sqrt(count));
  const rows = Math.ceil(count / columns);
  return { columns, rows };
}

function gridStyle(count, orientation) {
  const { columns, rows } = gridLayout(count, orientation);
  return `--grid-cols:${columns};--grid-rows:${rows};`;
}

function resetCrop() {
  state.crop = null;
  state.dragStart = null;
  els.cropBox.hidden = true;
  els.cropActions.hidden = true;
}

function setCropMode(active) {
  state.cropMode = active;
  document.body.classList.toggle("crop-active", active);
  els.cropModeBtn.textContent = active ? "כבה חיתוך" : "הפעל חיתוך";
  resetCrop();
}

function stagePoint(event) {
  const rect = els.stage.getBoundingClientRect();
  return {
    x: Math.max(0, Math.min(event.clientX - rect.left, rect.width)),
    y: Math.max(0, Math.min(event.clientY - rect.top, rect.height)),
  };
}

function imageStageBounds() {
  const stageRect = els.stage.getBoundingClientRect();
  const imgRect = els.mainImage.getBoundingClientRect();
  return {
    left: Math.max(0, imgRect.left - stageRect.left),
    top: Math.max(0, imgRect.top - stageRect.top),
    right: Math.min(stageRect.width, imgRect.right - stageRect.left),
    bottom: Math.min(stageRect.height, imgRect.bottom - stageRect.top),
  };
}

function cropPoint(event, requireInside = false) {
  const point = stagePoint(event);
  const bounds = imageStageBounds();
  if (bounds.right <= bounds.left || bounds.bottom <= bounds.top) return null;
  const inside = point.x >= bounds.left && point.x <= bounds.right
    && point.y >= bounds.top && point.y <= bounds.bottom;
  if (requireInside && !inside) return null;
  return {
    x: Math.max(bounds.left, Math.min(point.x, bounds.right)),
    y: Math.max(bounds.top, Math.min(point.y, bounds.bottom)),
  };
}

function drawCrop(a, b) {
  const left = Math.min(a.x, b.x);
  const top = Math.min(a.y, b.y);
  const width = Math.abs(a.x - b.x);
  const height = Math.abs(a.y - b.y);
  state.crop = { left, top, width, height };
  Object.assign(els.cropBox.style, {
    left: `${left}px`,
    top: `${top}px`,
    width: `${width}px`,
    height: `${height}px`,
  });
  els.cropBox.hidden = width < 8 || height < 8;
  els.cropActions.hidden = width < 8 || height < 8;
}

async function saveCrop() {
  const image = activeImage();
  if (!image || !state.crop) return setStatus("בחרו אזור חיתוך קודם");

  const imgRect = els.mainImage.getBoundingClientRect();
  const stageRect = els.stage.getBoundingClientRect();
  const crop = state.crop;
  const visible = {
    left: Math.max(crop.left, imgRect.left - stageRect.left),
    top: Math.max(crop.top, imgRect.top - stageRect.top),
    right: Math.min(crop.left + crop.width, imgRect.right - stageRect.left),
    bottom: Math.min(crop.top + crop.height, imgRect.bottom - stageRect.top),
  };
  const width = visible.right - visible.left;
  const height = visible.bottom - visible.top;
  if (width < 8 || height < 8) return setStatus("אזור החיתוך קטן מדי");

  const source = await imageToCanvas(image);
  const scaleX = source.width / imgRect.width;
  const scaleY = source.height / imgRect.height;
  const sx = (visible.left - (imgRect.left - stageRect.left)) * scaleX;
  const sy = (visible.top - (imgRect.top - stageRect.top)) * scaleY;
  const sw = width * scaleX;
  const sh = height * scaleY;
  const target = document.createElement("canvas");
  target.width = Math.round(sw);
  target.height = Math.round(sh);
  target.getContext("2d").drawImage(source, sx, sy, sw, sh, 0, 0, target.width, target.height);
  target.toBlob(async (blob) => {
    const fileName = await saveNewFileBlob(blob, croppedFileName(image.name), image.dirHandle);
    setStatus(`החיתוך נשמר כקובץ חדש: ${fileName}`);
    setCropMode(false);
  }, image.file.type || "image/png", .95);
}

function croppedFileName(name) {
  return `${baseName(name)}-cropped${extensionOf(name)}`;
}

async function writeBlobToActiveFile(blob) {
  const image = activeImage();
  if (!image?.handle || !("createWritable" in image.handle)) return false;
  try {
    const permission = await image.handle.requestPermission?.({ mode: "readwrite" });
    if (permission && permission !== "granted") return false;
    const writable = await image.handle.createWritable();
    await writable.write(blob);
    await writable.close();
    image.file = await image.handle.getFile();
    URL.revokeObjectURL(image.url);
    image.url = URL.createObjectURL(image.file);
    image.rotation = 0;
    renderAll();
    return true;
  } catch {
    return false;
  }
}

function openDroppedItems(event) {
  event.preventDefault();
  document.body.classList.remove("dragging");
  const files = event.dataTransfer?.files;
  if (files?.length) openFiles(files);
}

function bindEvents() {
  els.appVersion.textContent = `v${appVersion}`;
  els.openFilesBtn.addEventListener("click", () => els.filePicker.click());
  els.emptyOpenFilesBtn.addEventListener("click", () => els.filePicker.click());
  els.filePicker.addEventListener("change", (event) => openFiles(event.target.files));
  els.openFolderBtn.addEventListener("click", openFolder);
  els.emptyOpenFolderBtn.addEventListener("click", openFolder);
  els.slideshowBtn.addEventListener("click", openSlideshowSettings);
  els.albumBtn.addEventListener("click", openAlbum); els.albumCloseBtn.addEventListener("click", closeAlbum);
  els.albumDownloadBtn.addEventListener("click", downloadFavorites); els.albumCopyBtn.addEventListener("click",copyFavoritesToPickedFolder); els.albumSelectAllBtn.addEventListener("click",selectAllAlbumImages); els.albumSelectNoneBtn.addEventListener("click",selectNoAlbumImages); els.albumRemoveBtn.addEventListener("click",removeCheckedAlbumImages); els.albumGroupFilter.addEventListener("change",event=>{state.albumGroupFilter=event.target.value;state.albumChecked.clear();renderAlbum();}); els.albumNewGroupBtn.addEventListener("click",createAlbumGroup); els.albumAssignGroupBtn.addEventListener("click",assignCheckedToGroup); els.albumDeleteGroupBtn.addEventListener("click",deleteAlbumGroup); els.albumShareBtn.addEventListener("click",shareAlbum);
  els.albumFolderPicker.addEventListener("change", copyFavoritesToPickedFolder);
  els.albumExportSelectionBtn.addEventListener("click", exportSelectionFile);
  els.albumImportSelectionBtn.addEventListener("click", () => els.selectionFilePicker.click());
  els.selectionFilePicker.addEventListener("change", event => { importSelectionFile(event.target.files[0]); event.target.value = ""; });
  els.albumListBtn.addEventListener("click",exportFavoriteList); els.albumPrintBtn.addEventListener("click",printFavorites);
  els.albumPreviewCloseBtn.addEventListener("click",()=>els.albumPreviewDialog.close()); els.albumPreviewPrevBtn.addEventListener("click",()=>moveAlbumPreview(-1)); els.albumPreviewNextBtn.addEventListener("click",()=>moveAlbumPreview(1)); els.albumPreviewDialog.addEventListener("click",event=>{if(event.target===els.albumPreviewDialog)els.albumPreviewDialog.close();});
  els.closeSlideshowBtn.addEventListener("click", closeSlideshow);
  els.slideshowPrevBtn.addEventListener("click", () => moveSlideshow(-1));
  els.slideshowNextBtn.addEventListener("click", () => moveSlideshow(1));
  els.slideshowPauseBtn.addEventListener("click", toggleSlideshowPause);
  [els.slideshowDuration, els.slideshowTransition, els.slideshowLoop, els.slideshowShuffle]
    .forEach((control) => control.addEventListener("change", updateSlideshowSettings));
  els.prevBtn.addEventListener("click", () => selectImage(state.index - 1));
  els.favoriteBtn.addEventListener("click", (event) => { event.preventDefault(); event.stopPropagation(); toggleFavorite(activeImage()); });
  els.nextBtn.addEventListener("click", () => selectImage(state.index + 1));
  els.toggleToolsBtn.addEventListener("click", () => togglePanel("tools"));
  els.toggleFilmstripBtn.addEventListener("click", () => togglePanel("filmstrip"));
  els.closeToolsBtn.addEventListener("click", closePanels);
  els.scrim.addEventListener("click", closePanels);
  els.rotateLeftBtn.addEventListener("click", () => rotate(-90));
  els.rotateRightBtn.addEventListener("click", () => rotate(90));
  els.fitBtn.addEventListener("click", fitImageToStage);
  els.actualBtn.addEventListener("click", () => setZoom(1.8));
  els.zoomSlider.addEventListener("input", () => setZoom(Number(els.zoomSlider.value) / 100));
  els.downloadBtn.addEventListener("click", downloadActive);
  els.copyBtn.addEventListener("click", copyImage);
  els.renameBtn.addEventListener("click", renameActive);
  els.batchRenameBtn.addEventListener("click", batchRename);
  els.printBtn.addEventListener("click", printActive);
  els.quickPrintBtn.addEventListener("click", printActive);
  els.printOptionsBtn.addEventListener("click", openPrintOptions);
  els.sidePrintOptionsBtn.addEventListener("click", openPrintOptions);
  els.advancedPrintBtn.addEventListener("click", printAdvanced);
  document.querySelectorAll("input[name='printOrientation']").forEach((input) => {
    input.addEventListener("change", updatePrintControls);
  });
  [els.printMode, els.printMultiLayout, els.printRepeatLayout, els.printCustomSize].forEach((input) => {
    input.addEventListener("change", updatePrintControls);
  });
  els.installBtn.addEventListener("click", async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    els.installBtn.hidden = true;
  });
  els.cropModeBtn.addEventListener("click", () => {
    setCropMode(!state.cropMode);
  });
  els.confirmCropBtn.addEventListener("click", saveCrop);
  els.cancelCropBtn.addEventListener("click", () => setCropMode(false));
  ["pointerdown", "pointermove", "pointerup", "click"].forEach((type) => {
    els.cropActions.addEventListener(type, (event) => {
      event.stopPropagation();
    });
  });

  els.stage.addEventListener("pointerdown", (event) => {
    if (!activeImage()) return;
    if (event.target.closest?.("#cropActions") || event.target.closest?.("#favoriteBtn") || event.target.closest?.("button, input")) return;
    if (!state.cropMode) {
      if (event.button !== 0) return;
      event.preventDefault();
      state.panStart = { x: event.clientX, y: event.clientY };
      state.panOrigin = { x: state.panX, y: state.panY };
      els.stage.setPointerCapture(event.pointerId);
      document.body.classList.add("panning");
      return;
    }
    const point = cropPoint(event, true);
    if (!point) return;
    state.dragStart = point;
    els.stage.setPointerCapture(event.pointerId);
    drawCrop(state.dragStart, state.dragStart);
  });
  els.stage.addEventListener("pointermove", (event) => {
    if (state.panStart && state.panOrigin) {
      state.panX = state.panOrigin.x + event.clientX - state.panStart.x;
      state.panY = state.panOrigin.y + event.clientY - state.panStart.y;
      clampPan();
      applyZoomUi();
      return;
    }
    if (!state.dragStart) return;
    const point = cropPoint(event);
    if (point) drawCrop(state.dragStart, point);
  });
  els.stage.addEventListener("pointerup", () => {
    state.dragStart = null;
    state.panStart = null;
    state.panOrigin = null;
    document.body.classList.remove("panning");
  });
  els.stage.addEventListener("pointercancel", () => {
    state.dragStart = null;
    state.panStart = null;
    state.panOrigin = null;
    document.body.classList.remove("panning");
  });
  els.stage.addEventListener("wheel", (event) => {
    if (!activeImage()) return;
    event.preventDefault();
    const factor = event.deltaY > 0 ? 0.9 : 1.1;
    setZoom(state.zoom * factor);
  }, { passive: false });
  els.mainImage.addEventListener("dragstart", (event) => event.preventDefault());
  els.mainImage.addEventListener("load", fitImageToStage);
  window.addEventListener("resize", () => {
    if (activeImage() && Math.abs(state.zoom - state.fitZoom) < 0.02) fitImageToStage();
  });

  window.addEventListener("keydown", (event) => {
    if (state.slideshow) {
      if (event.key === "Escape") closeSlideshow();
      if (event.key === "ArrowLeft") moveSlideshow(1);
      if (event.key === "ArrowRight") moveSlideshow(-1);
      if (event.key === " " || event.key === "Spacebar") {
        event.preventDefault();
        toggleSlideshowPause();
      }
      return;
    }
    if (event.target instanceof HTMLInputElement) return;
    if (event.target instanceof HTMLSelectElement) return;
    if (event.key === "ArrowLeft") selectImage(state.index + 1);
    if (event.key === "ArrowRight") selectImage(state.index - 1);
    if (event.key === "Escape") closePanels();
    if (event.key.toLowerCase() === "t") togglePanel("tools");
    if (event.key.toLowerCase() === "g") togglePanel("filmstrip");
    if (event.key.toLowerCase() === "f") toggleFavorite(activeImage());
  });

  window.addEventListener("dragover", (event) => {
    event.preventDefault();
    document.body.classList.add("dragging");
  });
  window.addEventListener("dragleave", (event) => {
    if (event.clientX === 0 && event.clientY === 0) document.body.classList.remove("dragging");
  });
  window.addEventListener("drop", openDroppedItems);
  window.addEventListener("paste", (event) => {
    const files = [...(event.clipboardData?.files ?? [])];
    if (files.length) openFiles(files);
  });
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    els.installBtn.hidden = false;
  });
}

bindEvents();
renderViewer();
updatePanels();

if ("serviceWorker" in navigator) {
  const serviceWorkerUrl = new URL("./sw.js", document.baseURI);
  navigator.serviceWorker.register(serviceWorkerUrl, { scope: "./", updateViaCache: "none" })
    .then((registration) => registration.update())
    .catch((error) => {
      console.error("Service worker registration failed:", error);
    });
}

if ("launchQueue" in window) {
  window.launchQueue.setConsumer((launchParams) => {
    if (launchParams.files?.length) openFileHandles(launchParams.files);
  });
}
