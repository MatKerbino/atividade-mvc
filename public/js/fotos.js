document.addEventListener('error', (evento) => {
  const img = evento.target
  if (!(img instanceof HTMLImageElement)) return
  const previa = img.closest('.previa')
  if (previa) previa.classList.add('quebrada')
  else img.remove()
}, true)
