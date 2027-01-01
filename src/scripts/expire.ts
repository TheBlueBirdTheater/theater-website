// Safety net for a site that has not been rebuilt since a run ended: hides anything marked
// data-expires (ticket buttons) once that moment has passed. The weekly rebuild does the real work.
const now = Date.now();
document.querySelectorAll<HTMLElement>('[data-expires]').forEach((el) => {
  if (now > Date.parse(el.dataset.expires ?? '')) el.hidden = true;
});
