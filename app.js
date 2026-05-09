const state = {
  manifest: null,
};

const dateSelect = document.getElementById("dateSelect");
const daySelect = document.getElementById("daySelect");
const plotSelect = document.getElementById("plotSelect");
const plotTitle = document.getElementById("plotTitle");
const plotImage = document.getElementById("plotImage");
const openImage = document.getElementById("openImage");
const message = document.getElementById("message");
const subtitle = document.getElementById("subtitle");

function option(value, label) {
  const item = document.createElement("option");
  item.value = value;
  item.textContent = label;
  return item;
}

function validDates() {
  return (state.manifest?.dates || []).filter((entry) => !entry.error && entry.days?.length);
}

function selectedDate() {
  return validDates().find((entry) => entry.date === dateSelect.value);
}

function selectedDay() {
  const date = selectedDate();
  return date?.days.find((entry) => String(entry.day) === daySelect.value);
}

function populateDates() {
  dateSelect.innerHTML = "";
  for (const entry of validDates()) {
    dateSelect.appendChild(option(entry.date, entry.date));
  }
}

function populateDays() {
  daySelect.innerHTML = "";
  const date = selectedDate();
  for (const day of date?.days || []) {
    daySelect.appendChild(option(String(day.day), `Day ${day.day}`));
  }
}

function populatePlots() {
  plotSelect.innerHTML = "";
  const day = selectedDay();
  const plotDefs = state.manifest?.plot_defs || [];
  for (const plotDef of plotDefs) {
    if (day?.plots?.[plotDef.key]) {
      plotSelect.appendChild(option(plotDef.key, plotDef.title));
    }
  }
}

function updateImage() {
  const date = selectedDate();
  const day = selectedDay();
  const plot = day?.plots?.[plotSelect.value];
  if (!date || !day || !plot) {
    plotTitle.textContent = "No plot available";
    plotImage.removeAttribute("src");
    openImage.href = "#";
    message.textContent = "Generate plots first, then refresh this page.";
    return;
  }
  plotTitle.textContent = `${date.date} / Day ${day.day} / ${plot.title}`;
  plotImage.src = plot.src;
  openImage.href = plot.src;
  message.textContent = "";
}

function refreshFromDate() {
  populateDays();
  populatePlots();
  updateImage();
}

function refreshFromDay() {
  populatePlots();
  updateImage();
}

async function main() {
  try {
    const response = await fetch("manifest.json", { cache: "no-store" });
    state.manifest = await response.json();
    subtitle.textContent = `Static plot gallery, ${state.manifest.start} through ${state.manifest.end}`;
    populateDates();
    refreshFromDate();
  } catch (error) {
    plotTitle.textContent = "Manifest not found";
    message.textContent = "Run scripts/generate_gallery.py to generate plots and manifest.json.";
  }
}

dateSelect.addEventListener("change", refreshFromDate);
daySelect.addEventListener("change", refreshFromDay);
plotSelect.addEventListener("change", updateImage);

main();
