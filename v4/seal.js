// The movie shows only card backs. The saved draw supplies the actual faces.
export function unseal(data, sound, faces, finish) {
  if (data.opts.reduced) return finish()
  const panel = document.createElement('dialog')
  panel.className = 'sealFilm'
  panel.setAttribute('aria-label', 'Ouverture du Ringpack')
  panel.innerHTML =
    '<header>Ringpack <small>№ ' +
    data.profile.opened +
    '</small></header><div class="sealStage"><video poster="assets/seal.webp" playsinline disablepictureinpicture preload="auto"></video><div class="sealDraw">' +
    faces +
    '</div></div><button autofocus>Passer ›</button>'
  const video = panel.querySelector('video')
  let done = false,
    release,
    url,
    raf
  const fast = data.opts.fast
  panel.style.setProperty('--speed', fast ? '0.606s' : '1s')
  function sync() {
    if (done) return
    if (video.currentTime >= 5.68) {
      panel.classList.add('sealLight')
    } else raf = requestAnimationFrame(sync)
  }
  function end() {
    if (done) return
    done = true
    clearTimeout(timeout)
    cancelAnimationFrame(raf)
    document.removeEventListener('visibilitychange', hidden)
    video.pause()
    release?.()
    panel.close()
    panel.remove()
    if (url) URL.revokeObjectURL(url)
    finish(panel.classList.contains('sealLight'))
  }
  function hidden() {
    if (document.hidden) end()
  }
  const timeout = setTimeout(end, 12000)
  video.onended = video.onerror = panel.oncancel = end
  panel.querySelector('button').onclick = end
  document.addEventListener('visibilitychange', hidden)
  document.body.append(panel)
  panel.showModal()
  // Use a complete blob so mobile range requests work offline too.
  try {
    release = sound.film(video)
  } catch {
    video.muted = true
  }
  fetch('assets/seal.webm')
    .then((response) => {
      if (!response.ok) throw Error('Film indisponible')
      return response.blob()
    })
    .then((blob) => {
      if (done) return
      video.src = url = URL.createObjectURL(blob)
      video.playbackRate = data.opts.fast ? 1.65 : 1
      sync()
      return video.play()
    })
    .catch(end)
}
