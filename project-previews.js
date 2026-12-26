(() => {
  // Banner GIFs loop automatically without playback controls.
  document.querySelectorAll('img[data-preview]').forEach(image => {
    image.loading = 'lazy';
    image.src = image.dataset.preview;
  });
})();
