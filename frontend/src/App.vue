<script setup>
import Cebianlan from "./components/luru/Cebianlan.vue";
</script>

<template>
  <div class="sy-buju">
    <aside class="sy-cebian">
      <Cebianlan />
    </aside>
    <main class="sy-zhuti">
      <router-view />
    </main>
  </div>
</template>
