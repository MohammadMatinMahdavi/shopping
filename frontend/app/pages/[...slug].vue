<script setup lang="ts">
// Any unmatched URL terminates here with a real HTTP 404 status (never a soft 404).
throw createError({
  statusCode: 404,
  statusMessage: 'Page Not Found',
  message: 'صفحهٔ مورد نظر پیدا نشد',
  fatal: true,
});
</script>

<template>
  <div />
</template>
