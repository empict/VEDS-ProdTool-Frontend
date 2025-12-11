<template>
  <section class="card">
    <h3>Koppel Database</h3>
    <button class="btn wide" @click="$emit('configure')">Configure</button>
  </section>
</template>

<script setup></script>

<style scoped>
.card{background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:14px}
h3{margin:0 0 12px 0;font-size:16px;font-weight:600}
.btn{height:36px;padding:0 14px;border:1px solid #e5e7eb;border-radius:8px;background:#fff;cursor:pointer;width:100%}
.wide{width:100%}
</style>