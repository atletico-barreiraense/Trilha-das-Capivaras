/* ---------- início ---------- */
cv.addEventListener('webglcontextlost', e => e.preventDefault());
cv.addEventListener('webglcontextrestored', () => location.reload());
// As caixas numeradas são pintadas com a fonte do título: espera por ela, mas não para sempre
Promise.race([document.fonts ? document.fonts.load('80px "Titan One"', '?1234567890') : 0, new Promise(r => setTimeout(r, 1500))])
  .catch(() => {})
  .then(() => {
    try {
      init3();
      fit();
      show('home');
      $('load').remove();
      requestAnimationFrame(frame);
    } catch (e) {
      console.error(e);
      $('load').remove();
      $('nogl').hidden = false;
    }
  });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
