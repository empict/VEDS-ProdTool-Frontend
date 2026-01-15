<template>
  <!-- HOOFDTABEL -->
  <section class="card">
    <h3 class="card__title">Parts Table</h3>

    <div class="toolbar">
      <input
          ref="fileEl"
          type="file"
          accept=".tgz,.tar,.tar.gz"
          @change="pickFile"
      />

      <button class="btn" :disabled="!file || busy" @click="openLayerDialog">
        {{ loadingChoices ? "Laden..." : "Kies Top/Bottom…" }}
      </button>

      <button class="btn" :disabled="busy" @click="resetAll">Reset</button>

      <span v-if="store.rows?.length" class="status-ok">
        ✅ DesignODB geladen ({{ store.rows.length }} parts)
      </span>

      <span v-if="error" class="error">{{ error }}</span>
    </div>

    <!-- TABEL -->
    <div class="table" role="table">
      <div class="row row--head" role="row">
        <div class="cell">Part Name</div>
        <div class="cell">ODOO Name</div>
        <div class="cell cell--xs">Alt</div>
        <div class="cell cell--xs">Pins</div>
        <div class="cell cell--xs">Stock</div>
        <div class="cell cell--xs">Type</div>
        <div class="cell">Mounting</div>
        <div class="cell cell--xl">Description</div>
        <div class="cell cell--xs">Qty</div>
        <div class="cell cell--xs">NOP</div>
        <div class="cell cell--xs">Hand</div>
        <div class="cell cell--xs">Skip</div>
      </div>

      <div class="body-scroll">
        <div
            v-for="r in rows"
            :key="r.key"
            class="row"
            :class="{ 'parts-row-selected': store.selectedDbPart?.key === r.key }"
            @mousedown.capture="selectRow(r)"
        >
          <!-- Part name -->
          <div class="cell">
            <input :value="r.partName ?? ''" readonly tabindex="-1" />
          </div>

          <!-- ✅ ODOO dropdown (multi linked per GenericID) -->
          <div class="cell">
            <select
                :disabled="!gidOfRow(r)"
                :value="store.getSelectedOdooId(gidOfRow(r)) ?? ''"
                @change="e => onOdooChange(r, e.target.value)"
            >
              <option disabled value="">
                -- Selecteer ODOO part --
              </option>

              <option
                  v-for="opt in optionsForRow(r)"
                  :key="String(opt.id)"
                  :value="opt.id"
              >
                {{ opt.name || opt.id }}
              </option>
            </select>

            <div v-if="!gidOfRow(r)" class="hint">
              (geen GenericID → kan niet koppelen)
            </div>
          </div>


          <!-- READONLY velden -->
          <div class="cell cell--xs">
            <input :value="r.alt ?? ''" readonly tabindex="-1" />
          </div>

          <div class="cell cell--xs">
            <input :value="r.pins ?? ''" readonly tabindex="-1" />
          </div>

          <div class="cell cell--xs">
            <input :value="r.stock ?? ''" readonly tabindex="-1" />
          </div>

          <div class="cell cell--xs">
            <input :value="r.type ?? ''" readonly tabindex="-1" />
          </div>

          <div class="cell">
            <input :value="r.mounting ?? ''" readonly tabindex="-1" />
          </div>

          <div class="cell cell--xl">
            <input :value="r.description ?? ''" readonly tabindex="-1" />
          </div>

          <!-- Qty knop -->
          <div class="cell cell--xs">
            <button class="btn" @click.stop="openPreview(r)">
              {{ r.qty || "" }}
            </button>
          </div>

          <!-- Checkboxes -->
          <div class="cell cell--xs">
            <input
                type="checkbox"
                :checked="!!r.nop"
                :indeterminate.prop="indeterm(r.key)?.nop ?? false"
                @change="parentToggle(r, 'nop', $event.target.checked)"
            />
          </div>

          <div class="cell cell--xs">
            <input
                type="checkbox"
                :checked="!!r.hand"
                :indeterminate.prop="indeterm(r.key)?.hand ?? false"
                @change="parentToggle(r, 'hand', $event.target.checked)"
            />
          </div>

          <div class="cell cell--xs">
            <input
                type="checkbox"
                :checked="!!r.skip"
                :indeterminate.prop="indeterm(r.key)?.skip ?? false"
                @change="parentToggle(r, 'skip', $event.target.checked)"
            />
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- MODAL LAYERS -->
  <div v-if="showLayerModal" class="backdrop" @click.self="closeLayer">
    <div class="modal">
      <div class="modal__head">
        <h4>Kies Top/Bottom/Other</h4>
        <button class="btn" @click="closeLayer">Sluit</button>
      </div>

      <div class="cols cols--3">
        <!-- TOP -->
        <div>
          <strong>Top</strong>
          <div class="list">
            <div
                v-for="t in top"
                :key="t.name"
                class="list__item"
                :class="{ 'is-active': isPicked(t) }"
                @click="toggleLayer(t)"
            >
              {{ t.name }}
            </div>
          </div>
        </div>

        <!-- BOTTOM -->
        <div>
          <strong>Bottom</strong>
          <div class="list">
            <div
                v-for="b in bottom"
                :key="b.name"
                class="list__item"
                :class="{ 'is-active': isPicked(b) }"
                @click="toggleLayer(b)"
            >
              {{ b.name }}
            </div>
          </div>
        </div>

        <!-- OTHER -->
        <div>
          <strong>Other</strong>
          <div class="list">
            <div
                v-for="o in other"
                :key="o.name"
                class="list__item"
                :class="{ 'is-active': isPicked(o) }"
                @click="toggleLayer(o)"
            >
              {{ o.name }}
            </div>
          </div>
        </div>
      </div>

      <div class="modal__actions">
        <button class="btn" @click="closeLayer">Cancel</button>
        <button
            class="btn btn--primary"
            :disabled="!pickedLayers.length || loadingRows"
            @click="confirmLayers"
        >
          {{ loadingRows ? "Bezig..." : "OK" }}
        </button>
      </div>
    </div>
  </div>

  <!-- PREVIEW MODAL -->
  <div v-if="showPreviewModal" class="backdrop" @click.self="closePreview">
    <div class="modal">
      <div class="modal__head">
        <h4>RefDes ({{ previewRefs.length }}) — {{ previewTitle }}</h4>
        <button class="btn" @click="closePreview">Sluit</button>
      </div>

      <div v-if="previewLoading">Laden…</div>

      <div v-else style="max-height:300px; overflow:auto;">
        <p style="white-space:pre-wrap">{{ formattedRefs }}</p>
      </div>

      <div class="modal__actions">
        <button class="btn" @click="closePreview">Annuleren</button>
        <button
            class="btn btn--primary"
            @click="applyPreview"
            :disabled="!previewRefs.length"
        >
          Toon in tabel
        </button>
      </div>
    </div>
  </div>

  <!-- DETAIL TABLE (ongewijzigd, zoals jij wil) -->
  <section v-if="detailRows.length" class="card" style="margin-top:16px">
    <h3 class="card__title">RefDes — {{ currentRowTitle }}</h3>

    <div class="table">
      <div class="row row--head">
        <div class="cell">RefDes</div>
        <div class="cell cell--sm">Side</div>
        <div class="cell cell--xs">NOP</div>
        <div class="cell cell--xs">Hand</div>
        <div class="cell cell--xs">Skip</div>
      </div>

      <div class="body-scroll">
        <div v-for="(er, i) in detailRows" :key="er.refdes + '_' + i" class="row">
          <div class="cell"><input v-model="er.refdes" /></div>
          <div class="cell cell--sm"><input v-model="er.side" /></div>
          <div class="cell cell--xs">
            <input type="checkbox" v-model="er.nop" @change="childToggle('nop')" />
          </div>
          <div class="cell cell--xs">
            <input type="checkbox" v-model="er.hand" @change="childToggle('hand')" />
          </div>
          <div class="cell cell--xs">
            <input type="checkbox" v-model="er.skip" @change="childToggle('skip')" />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>


<script setup>
/* =========================
   Imports + Store
========================= */
import { ref, reactive, computed, watch } from "vue";
import { fetchPreferredNavPartsFor, savePreferredNavPart } from "@/services/koppelDbApi";

import { usePartsStore } from "@/stores/partsStore";

const store = usePartsStore();

/* =========================
   API endpoints
========================= */
const API = "http://localhost:8155";
const URL_CHOICES = API + "/api/v1/odb/choices";
const URL_ROWS_MULTI = API + "/api/v1/odb/rows/multi";
const URL_REFS = API + "/api/v1/odb/refs";

/* =========================
   File handling
========================= */
const fileEl = ref(null);

const file = computed({
  get: () => store.file,
  set: (v) => store.setFile(v),
});

/* =========================
   Layer data
========================= */
const top = ref([]);
const bottom = ref([]);
const other = ref([]);
const showLayerModal = ref(false);

const pickedLayers = computed({
  get: () => store.pickedLayers,
  set: (val) => store.setPickedLayers(val),
});

/* =========================
   Parts rows + pdf
========================= */
const rows = computed({
  get: () => store.rows || [],
  set: (val) => store.setRows(val || []),
});

const pdfUrl = computed({
  get: () => store.pdfUrl,
  set: (val) => store.setPdfUrl(val),
});

const error = ref("");

/* Loading states */
const loadingChoices = ref(false);
const loadingRows = ref(false);
const busy = computed(() => loadingChoices.value || loadingRows.value);

/* =========================
   GenericID helpers
   backend: hash = GenericID
========================= */
function gidOfRow(r) {
  const raw = r?.genericId ?? r?.hash ?? r?.GenericID ?? r?.generic_id ?? null;
  const s = raw == null ? "" : String(raw).trim();
  return s.length ? s : null;
}

/* =========================
   Odoo normalize helpers
   Wij willen:
   - id = default_code (NAVNumber / interne referentie)
   - name = productnaam
   - description = extra omschrijving
   - price = list_price / lst_price
   - stock = qty_available
========================= */
function normalizeOdooOpt(p) {
  if (!p) return null;

  const id = String(
      p.default_code ?? p.navNumber ?? p.code ?? p.id ?? p.NAVNumber ?? ""
  ).trim();
  if (!id) return null;

  const rawName = String(p.name ?? p.NAVName ?? "").trim();

  // ✅ voorkom "1640 - 1640"
  const displayName =
      rawName && rawName !== id ? `${id} - ${rawName}` : id;

  const description = String(
      p.x_studio_extra_omschrijving ??
      p.extra_description ??
      p.description ??
      p.NAVDescription ??
      ""
  ).trim();

  const price = p.list_price ?? p.lst_price ?? p.price ?? p.Price ?? null;
  const stock = p.qty_available ?? p.stock ?? p.Stock ?? null;

  return {
    id,
    code: id,
    name: displayName,     // ✅ nummer - naam (of alleen nummer)
    description,
    price,
    stock,
  };
}



/* =========================
   Odoo dropdown options (per row!)
   -> uit store per GenericID
========================= */
function optionsForRow(r) {
  const gid = gidOfRow(r);
  if (!gid) return [];

  // ✅ dit moet een lijst zijn (meerdere gelinkte)
  const listRaw = store.getLinkedOdooForGenericId?.(gid) || [];
  const list = listRaw.map(normalizeOdooOpt).filter(Boolean);

  // ✅ selected id altijd bovenaan zichtbaar
  const selectedId = store.getSelectedOdooId?.(gid);
  if (selectedId && !list.some((x) => String(x.id) === String(selectedId))) {
    list.unshift({ id: String(selectedId), name: String(selectedId) });
  }

  return list;
}

/* =========================
   Dropdown change
   (alleen selectie aanpassen + opslaan)
========================= */
async function onOdooChange(row, selectedNavNumber) {
  const gid = gidOfRow(row);
  if (!gid || !selectedNavNumber) return;

  const selectedId = String(selectedNavNumber);

  // ✅ zet geselecteerde id voor deze row
  store.setSelectedOdooId?.(gid, selectedId);

  // ✅ haal de gekozen option op en schrijf stock naar de rij
  const opts = optionsForRow(row);
  const picked = opts.find(o => String(o.id) === selectedId);

  // Stock tonen in Parts Table
  row.stock = picked?.stock ?? "";

  // (optioneel) ook description bijwerken als je dat wilt
  // alleen overschrijven als picked iets heeft
  if (picked?.description) {
    row.description = picked.description;
  }

  // (optioneel) prijs ergens opslaan als je een veld hebt
  // row.price = picked?.price ?? row.price ?? "";

  // ✅ ook opslaan in DB (dit maakt een nieuwe rij in PreferredNAVPart)
  try {
    await savePreferredNavPart({
      genericId: gid,
      navNumber: selectedId,
      changedBy: "erwin",
    });
  } catch (e) {
    error.value = e?.message || String(e);
  }
}


/* =========================
   Row select
========================= */
function selectRow(row) {
  if (!row) return;
  store.setSelectedDbPart(row);
}

/* =========================
   Preview refs
========================= */
const showPreviewModal = ref(false);
const previewLoading = ref(false);
const previewRefs = ref([]);
const previewRow = ref(null);
const previewTitle = ref("");

const formattedRefs = computed(() => (previewRefs.value || []).join(", "));

async function openPreview(r) {
  if (!file.value || !r) return;

  previewRow.value = r;
  previewTitle.value = r.partName || "";
  showPreviewModal.value = true;
  previewLoading.value = true;
  previewRefs.value = [];

  const fd = new FormData();
  fd.append("file", file.value);

  if (r.layer) fd.append("layer", r.layer);
  if (r.partName) fd.append("part", r.partName);

  const gid = gidOfRow(r);
  if (gid) fd.append("genericId", gid);

  try {
    const res = await fetch(URL_REFS, { method: "POST", body: fd });
    const data = await res.json();

    const list =
        data.refs ??
        data.refdes ??
        data.refdesList ??
        data.list ??
        data.items ??
        [];

    previewRefs.value = Array.isArray(list) ? list : [];
  } catch (e) {
    error.value = e?.message || String(e);
    previewRefs.value = [];
  } finally {
    previewLoading.value = false;
  }
}

function closePreview() {
  showPreviewModal.value = false;
}

const detailRows = ref([]);
const currentRowKey = ref("");
const currentRowTitle = ref("");

function applyPreview() {
  detailRows.value = (previewRefs.value || []).map((x) => ({
    refdes: String(x),
    side: "",
    nop: false,
    hand: false,
    skip: false,
  }));
  currentRowTitle.value = previewTitle.value || "";
  closePreview();
}

/* =========================
   Indeterminate checkboxes
========================= */
const inds = reactive({});
function indeterm(key) {
  const k = key || "_nokey";
  return inds[k] || (inds[k] = { nop: false, hand: false, skip: false });
}

/* =========================
   File pick + reset
========================= */
function pickFile(e) {
  const f = e.target.files?.[0] ?? null;
  file.value = f;

  rows.value = [];
  pdfUrl.value = "";
  pickedLayers.value = [];

  top.value = [];
  bottom.value = [];
  other.value = [];

  showLayerModal.value = false;
  showPreviewModal.value = false;

  detailRows.value = [];
  currentRowKey.value = "";
  currentRowTitle.value = "";

  error.value = "";
}

function resetAll() {
  store.resetAll?.();

  if (fileEl.value) fileEl.value.value = "";

  top.value = [];
  bottom.value = [];
  other.value = [];

  showLayerModal.value = false;
  showPreviewModal.value = false;

  previewRefs.value = [];
  previewRow.value = null;
  previewTitle.value = "";

  detailRows.value = [];
  currentRowKey.value = "";
  currentRowTitle.value = "";

  error.value = "";
}

/* =========================
   Layer modal helpers
========================= */
function normalizeLayerName(x) {
  if (!x) return "";
  const i = x.indexOf("/");
  return i === -1 ? x : x.substring(0, i);
}

function openLayerDialog() {
  if (busy.value) return;

  const f = fileEl.value?.files?.[0] || store.file;
  if (!f) {
    alert("Kies eerst een bestand");
    return;
  }

  store.setFile(f);
  loadChoices();
}

function closeLayer() {
  showLayerModal.value = false;
}

async function loadChoices() {
  loadingChoices.value = true;
  error.value = "";

  try {
    const fd = new FormData();
    fd.append("file", store.file);

    const res = await fetch(URL_CHOICES, { method: "POST", body: fd });
    const data = await res.json();

    top.value = data.top || [];
    bottom.value = data.bottom || [];
    other.value = data.other || [];

    showLayerModal.value = true;
  } catch (e) {
    error.value = String(e);
  } finally {
    loadingChoices.value = false;
  }
}

function isPicked(item) {
  const folder = normalizeLayerName(item?.name);
  return pickedLayers.value.some((p) => p.folder === folder);
}

function toggleLayer(item) {
  const folder = normalizeLayerName(item?.name);
  if (!folder) return;

  const idx = pickedLayers.value.findIndex((p) => p.folder === folder);
  if (idx >= 0) pickedLayers.value.splice(idx, 1);
  else pickedLayers.value.push({ name: item.name, folder });
}

/* =========================================================
   Helpers: preferred links -> navNumbers per GenericID
   + Odoo lookup (cache) zodat je "nummer - naam" terugziet
   ========================================================= */

const odooCache = new Map(); // navNumber -> odooItem (genormaliseerd)

/** haalt Odoo details op voor 1 navNumber en cached het */
async function fetchOdooDetailsByNav(navNumber) {
  const nav = String(navNumber ?? "").trim();
  if (!nav) return null;

  if (odooCache.has(nav)) return odooCache.get(nav);

  try {
    const res = await fetch(`${API}/api/v1/odoo/search?q=${encodeURIComponent(nav)}`);
    const list = await res.json();

    // zoek exact match op default_code/ code / id
    const found = Array.isArray(list)
        ? list.find(x => String(x?.default_code ?? x?.code ?? x?.id ?? "").trim() === nav)
        : null;

    // fallback: neem eerste resultaat als er maar 1 is
    const item = found ?? (Array.isArray(list) && list.length ? list[0] : null);

    // normalize zoals jouw store verwacht
    const normalized = item
        ? {
          default_code: String(item.default_code ?? item.code ?? item.id ?? nav).trim(),
          name: item.name ?? nav,
          x_studio_extra_omschrijving: item.x_studio_extra_omschrijving ?? item.description ?? "",
          lst_price: item.lst_price ?? item.list_price ?? item.price ?? null,
          qty_available: item.qty_available ?? item.stock ?? null,
        }
        : { default_code: nav, name: nav };

    odooCache.set(nav, normalized);
    return normalized;
  } catch (e) {
    // bij error: toon tenminste het nummer
    const fallback = { default_code: nav, name: nav };
    odooCache.set(nav, fallback);
    return fallback;
  }
}

/** preferred kan zijn:
 *  - { [gid]: "1640" }
 *  - { [gid]: ["1640","21640"] }
 *  - array records: [{genericId, navNumber}, ...]
 */
function extractNavsForGid(preferred, gid) {
  const key = String(gid ?? "").trim();
  if (!key || !preferred) return [];

  // object map
  if (!Array.isArray(preferred) && typeof preferred === "object") {
    const v = preferred[key];
    if (Array.isArray(v)) return v.map(x => String(x).trim()).filter(Boolean);
    if (typeof v === "string" || typeof v === "number") return [String(v).trim()].filter(Boolean);
    return [];
  }

  // array records
  if (Array.isArray(preferred)) {
    return preferred
        .filter(x => String(x?.genericId ?? x?.GenericID ?? "").trim() === key)
        .map(x => String(x?.navNumber ?? x?.NAVNumber ?? x?.NAVNumber ?? "").trim())
        .filter(Boolean);
  }

  return [];
}

function applySelectedOdooToRow(row) {
  const gid = gidOfRow(row);
  if (!gid) return;

  const selectedId = store.getSelectedOdooId?.(gid);
  if (!selectedId) return;

  const opts = optionsForRow(row);
  const picked = opts.find(o => String(o.id) === String(selectedId));
  if (!picked) return;

  // ✅ altijd invullen zodat het “vast” in de row staat
  row.stock = picked.stock ?? "";
  row.description = picked.description ?? row.description ?? "";
}


/* =========================
   Confirm layers -> load rows
   + reload preferred nav parts (multi)
   + enrich with Odoo name/desc so dropdown shows "nr - name"
   + ✅ ALSO: fill row.stock + row.description immediately after load
========================= */
async function confirmLayers() {
  if (!file.value || !pickedLayers.value?.length) return;

  loadingRows.value = true;
  error.value = "";

  try {
    // 1) rows ophalen
    const fd = new FormData();
    fd.append("file", file.value);
    pickedLayers.value.forEach((l) => fd.append("layers", l.folder));

    const res = await fetch(URL_ROWS_MULTI, { method: "POST", body: fd });
    const data = await res.json();

    const raw = Array.isArray(data.rows) ? data.rows : [];

    const mapped = raw.map((r, i) => {
      const gid = gidOfRow(r);
      const key =
          r?.key && String(r.key).trim()
              ? String(r.key).trim()
              : `${r?.layer ?? "layer?"}::${r?.partName ?? "part?"}::${gid || i}`;

      return {
        ...r,
        genericId: gid || null,
        key,
        layer: r.layer ?? pickedLayers.value[0]?.folder ?? null,
      };
    });

    store.setRows(mapped);

    // 2) ✅ alleen de GenericID's die in deze upload zitten
    const gids = [...new Set(mapped.map(gidOfRow).filter(Boolean))];

    console.log("[confirmLayers] gids count:", gids.length);
    console.log("[confirmLayers] sample gids:", gids.slice(0, 5));

    if (!gids.length) {
      // Dan toont je UI ook "geen GenericID -> kan niet koppelen"
      showLayerModal.value = false;
      return;
    }

    // 3) ✅ haal ALLE preferred links voor deze gids (meerdere per gid)
    const links = await fetchPreferredNavPartsFor(gids);
    // links verwacht: [{genericId, navNumber, navName, navDescription, price, stock}, ...]

    console.log(
        "[confirmLayers] links type:",
        Array.isArray(links) ? "array" : typeof links
    );
    console.log(
        "[confirmLayers] links sample:",
        Array.isArray(links) ? links.slice(0, 5) : links
    );

    // 4) groeperen per gid
    const byGid = new Map();

    for (const x of Array.isArray(links) ? links : []) {
      const gid = String(x?.genericId ?? "").trim();
      const nav = String(x?.navNumber ?? "").trim();
      if (!gid || !nav) continue;

      if (!byGid.has(gid)) byGid.set(gid, []);
      byGid.get(gid).push({
        // ✅ dit zijn de velden waar normalizeOdooOpt() naar kijkt
        default_code: nav,
        name: String(x?.navName ?? "").trim(), // <-- alleen naam, geen "1640 -"
        x_studio_extra_omschrijving: String(x?.navDescription ?? "").trim(),
        // ✅ ook meenemen zodat stock/price NIET verdwijnen
        qty_available: x?.stock ?? null,
        list_price: x?.price ?? null,
      });
    }

    // 5) ✅ in store zetten (dropdown) + selected zetten
    for (const [gid, list] of byGid.entries()) {
      // (optioneel) als je store een clear heeft: voorkom ophoping/duplicaten
      store.clearLinkedOdooForGenericId?.(gid);

      // unique op default_code, volgorde behouden
      const seen = new Set();
      const unique = [];
      for (const it of list) {
        const k = String(it.default_code);
        if (seen.has(k)) continue;
        seen.add(k);
        unique.push(it);
      }

      // Stop opties in store
      for (const it of unique) {
        store.addLinkedOdooForGenericId?.(gid, it);
      }

      // Selecteer automatisch de meest recente (eerste)
      const sel = store.getSelectedOdooId?.(gid);
      if (!sel && unique.length) {
        store.setSelectedOdooId?.(gid, String(unique[0].default_code));
      }
    }

    // 6) ✅ BELANGRIJK: vul direct row.stock + row.description op basis van selected Odoo
    //    zodat het meteen zichtbaar is bij het inladen (zonder eerst dropdown te wijzigen)
    for (const row of mapped) {
      const gid = gidOfRow(row);
      if (!gid) continue;

      const selectedId = store.getSelectedOdooId?.(gid);
      if (!selectedId) continue;

      const listRaw = store.getLinkedOdooForGenericId?.(gid) || [];
      const picked = listRaw.find(
          (p) => String(p?.default_code ?? p?.id ?? p?.code ?? "") === String(selectedId)
      );

      if (!picked) continue;

      // ✅ “vast” zetten in de row zelf
      row.stock =
          picked?.qty_available ?? picked?.stock ?? row.stock ?? "";
      row.description =
          String(
              picked?.x_studio_extra_omschrijving ??
              picked?.description ??
              row.description ??
              ""
          ).trim();
    }

    // force reactivity (zeker weten dat UI update)
    store.setRows([...mapped]);

    showLayerModal.value = false;
  } catch (e) {
    console.error("confirmLayers fout:", e);
    error.value = e?.message || String(e);
  } finally {
    loadingRows.value = false;
  }
}






/* =========================
   Checkbox logic
========================= */
function parentToggle(row, field, checked) {
  row[field] = checked;
}
function childToggle() {}



</script>







<style scoped>
/* ---------- Card / Toolbar ---------- */
.card {
  background: #fff;
  border-radius: 14px;
  padding: 16px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.06);
}
.card__title {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 12px;
}
.toolbar {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 12px;
  flex-wrap: wrap;
}
.error {
  color: #b91c1c;
  font-size: 13px;
}
.status-ok {
  font-size: 13px;
  color: #065f46;
}

/* ---------- Table layout ---------- */
.table {
  width: 100%;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
  background: #fff;
}

.row {
  display: grid;
  grid-template-columns: 2fr 2fr 0.6fr 0.6fr 0.8fr 0.9fr 1.4fr 3fr 0.5fr 0.7fr 0.7fr 0.7fr;
  align-items: center; /* ✅ alles netjes op 1 lijn */
}

.row--head {
  background: #f3f4f6;
  font-weight: 700;
  border-bottom: 1px solid #e5e7eb;
}

.cell {
  padding: 10px;
  border-right: 1px solid #e5e7eb;
  border-bottom: 1px solid #e5e7eb;
  background: #fff;
  min-width: 0; /* ✅ nodig voor ellipsis in grid */
}

.row .cell:last-child {
  border-right: none;
}

.body-scroll {
  max-height: 55vh;
  overflow: auto;
}

/* Hover + selected */
.row:not(.row--head):hover .cell {
  background: #fafbff;
}

.parts-row-selected .cell {
  background: #fff7e6 !important;
}

/* ---------- Uniform controls (input/select/button) ---------- */
/* ✅ alles dezelfde hoogte + padding */
.cell input,
.cell select {
  width: 100%;
  height: 34px;
  padding: 0 10px;
  border: 1px solid #d8dbe6;
  border-radius: 8px;
  background: #fff;
  font-size: 14px;
  line-height: 34px;
  box-sizing: border-box;
  outline: none;

  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis; /* ✅ lange tekst -> ... */
}

/* readonly */
.cell input[readonly] {
  background: #f9fafb;
  cursor: default;
}
.cell input[readonly]:focus {
  outline: none;
  box-shadow: none;
}

/* select consistent look */
.cell select {
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  padding-right: 30px;
  cursor: pointer;

  /* ✅ nette dropdown arrow */
  background-image:
      linear-gradient(45deg, transparent 50%, #6b7280 50%),
      linear-gradient(135deg, #6b7280 50%, transparent 50%);
  background-position:
      calc(100% - 16px) 14px,
      calc(100% - 11px) 14px;
  background-size: 5px 5px, 5px 5px;
  background-repeat: no-repeat;
}

.cell select:disabled {
  background: #f1f3f8;
  color: #6b7280;
  cursor: not-allowed;
}

/* focus state */
.cell input:focus,
.cell select:focus {
  border-color: #6aa6ff;
  box-shadow: 0 0 0 3px rgba(106, 166, 255, 0.25);
}

/* checkboxes blijven klein en gecentreerd */
.cell input[type="checkbox"] {
  width: 16px;
  height: 16px;
  padding: 0;
  border-radius: 4px;
}

/* Buttons */
.btn {
  padding: 8px 12px;
  border: 1px solid #d8dbe6;
  border-radius: 10px;
  background: #fff;
  cursor: pointer;
  font-size: 14px;
}
.btn:hover {
  background: #f9fafb;
}
.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.btn--primary {
  background: #111827;
  border-color: #111827;
  color: white;
}
.btn--primary:hover {
  background: #0b1220;
}

/* ---------- Modal ---------- */
.backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.25);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 40;
}

.modal {
  background: white;
  padding: 16px;
  border-radius: 14px;
  width: 900px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.18);
}

.cols {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 12px;
}

.list {
  border: 1px solid #d8dbe6;
  border-radius: 10px;
  max-height: 250px;
  overflow: auto;
  padding: 6px;
  background: #fff;
}

.list__item {
  padding: 6px 10px;
  margin: 4px;
  cursor: pointer;
  border-radius: 8px;
  display: inline-block;
  background: white;
  border: 1px solid #e5e7eb;
  width: auto;
  white-space: nowrap;
}
.list__item:hover {
  background: #f9fafb;
}
.list__item.is-active {
  background: #e0f2fe;
  border-color: #0284c7;
}

.modal__actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 12px;
}

/* Hint onder dropdown */
.hint {
  margin-top: 6px;
  font-size: 12px;
  color: #6b7280;
}
</style>

