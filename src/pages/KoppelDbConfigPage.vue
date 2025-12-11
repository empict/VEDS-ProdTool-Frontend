<script setup>
import { ref } from 'vue'
import DbPartsTable from '../components/db/DbPartsTable.vue'
import ConnectOdooPart from '../components/db/ConnectOdooPart.vue'

/* -----------------------------
   STATE
------------------------------ */
const allRows = ref([])         // bovenste tabel (ODB parts)
const linkedOdoo = ref([])      // gekoppelde parts links onder
const allOdooParts = ref([])    // resultaten rechts

/* -----------------------------
   ODOO SEARCH (backend)
------------------------------ */
async function onSearchOdoo({ query, includeDesc }) {
  if (!query || query.trim() === '') {
    allOdooParts.value = []
    return
  }

  const url =
      `/api/v1/odoo/search?q=${encodeURIComponent(query)}&desc=${includeDesc ? 1 : 0}`

  try {
    const res = await fetch(url)

    if (!res.ok) {
      console.error("Backend error:", res.status)
      allOdooParts.value = []
      return
    }

    const data = await res.json()
    console.log("🔎 ODOO RESULTATEN:", data)

    /*
      Backend levert nu:
      id, default_code, name, x_studio_extra_omschrijving,
      lst_price, qty_available
    */

    allOdooParts.value = data.map(item => ({
      id: item.id,
      code: item.default_code ?? item.id,
      name: item.name,
      description: item.x_studio_extra_omschrijving ?? "",
      price: item.lst_price ?? item.list_price ?? null,
      stock: item.qty_available ?? null
    }))
  }
  catch (err) {
    console.error("❌ Odoo fout:", err)
    allOdooParts.value = []
  }
}
</script>

<template>
  <div class="page">

    <!-- 🔷 BOVENSTE PARTS TABLE -->
    <DbPartsTable :rows="allRows" :empty-rows="8" />

    <!-- OPTIES -->
    <div class="toggles">
      <label class="opt">
        <input type="checkbox" />
        <span>Show all parts from database</span>
      </label>
      <label class="opt">
        <input type="checkbox" />
        <span>Show unconnected parts only</span>
      </label>
    </div>

    <!-- 🔷 ODOO KOPPELEN -->
    <ConnectOdooPart
        v-model="linkedOdoo"
        :all-parts="allOdooParts"
        @search="onSearchOdoo"
    />

  </div>
</template>

<style scoped>
.page {
  display: grid;
  gap: 16px;
}

.toggles {
  display: flex;
  gap: 28px;
  align-items: center;
  flex-wrap: wrap;
}

.opt {
  display: inline-flex;
  gap: 10px;
  align-items: center;
}
</style>
