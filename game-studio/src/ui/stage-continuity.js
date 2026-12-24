// Author-owned visual continuity only. Preserve the last decoded artwork during a
// genuine image load, bounded in time; never modify the scene, choices or saves.
function positionOffset(value, space, axis) {
  const keyword = axis === 'x' ? { left: 0, center: .5, right: 1 } : { top: 0, center: .5, bottom: 1 };
  if (Object.hasOwn(keyword, value)) return space * keyword[value];
  if (/^-?\d+(?:\.\d+)?%$/.test(value)) return space * parseFloat(value) / 100;
  if (/^-?\d+(?:\.\d+)?px$/.test(value)) return parseFloat(value);
  return space / 2;
}

export function fitStageImage(naturalWidth, naturalHeight, boxWidth, boxHeight, fit, position = '50% 50%') {
  if (fit === 'fill') return { x: 0, y: 0, width: boxWidth, height: boxHeight };
  const scale = fit === 'cover' ? Math.max(boxWidth / naturalWidth, boxHeight / naturalHeight)
    : fit === 'contain' ? Math.min(boxWidth / naturalWidth, boxHeight / naturalHeight)
    : fit === 'scale-down' ? Math.min(1, boxWidth / naturalWidth, boxHeight / naturalHeight) : 1;
  const width = naturalWidth * scale, height = naturalHeight * scale;
  const [horizontal = '50%', vertical = '50%'] = position.trim().split(/\s+/);
  return { x: positionOffset(horizontal, boxWidth - width, 'x'), y: positionOffset(vertical, boxHeight - height, 'y'), width, height };
}

export function createStageContinuity({ document: doc, root, maxHoldMs = 1200 }) {
  const view = doc.defaultView;
  let frame = null, holdSince = null, timer = null, decoding = null;
  const removeHold = () => {
    frame?.canvas.parentElement?.removeAttribute('data-original-stage-holding');
    frame?.canvas.remove();
    if (timer !== null) view.clearTimeout(timer);
    timer = null;
    holdSince = null;
  };
  const reset = () => { decoding = null; removeHold(); frame = null; };
  function capture(stage, bounds, layers, signature) {
    const canvas = doc.createElement('canvas');
    const scale = Math.min(2, Math.max(1, view.devicePixelRatio || 1), Math.sqrt(4_000_000 / (bounds.width * bounds.height)));
    canvas.width = Math.max(1, Math.round(bounds.width * scale));
    canvas.height = Math.max(1, Math.round(bounds.height * scale));
    canvas.className = 'original-stage-hold';
    canvas.setAttribute('aria-hidden', 'true');
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.setTransform(canvas.width / bounds.width, 0, 0, canvas.height / bounds.height, 0, 0);
    ctx.fillStyle = '#111b24'; ctx.fillRect(0, 0, bounds.width, bounds.height);
    let drawn = 0;
    for (const layer of layers) {
      const { image, rect, fit, position, opacity } = layer;
      if (!rect.width || !rect.height || opacity === 0) continue;
      const left = rect.left - bounds.left, top = rect.top - bounds.top;
      const target = fitStageImage(image.naturalWidth, image.naturalHeight, rect.width, rect.height, fit, position);
      ctx.save();
      ctx.beginPath();
      ctx.rect(left, top, rect.width, rect.height);
      ctx.clip();
      ctx.globalAlpha = opacity;
      ctx.drawImage(image, left + target.x, top + target.y, target.width, target.height);
      ctx.restore(); drawn++;
    }
    return drawn > 0 ? { canvas, width: bounds.width, height: bounds.height, signature } : null;
  }

  function hold(stage) {
    if (!frame) return;
    if (holdSince === null) {
      holdSince = view.performance.now();
      timer = view.setTimeout(() => { removeHold(); frame = null; }, maxHoldMs);
    }
    if (view.performance.now() - holdSince >= maxHoldMs) { reset(); return; }
    if (frame.canvas.parentElement !== stage) {
      frame.canvas.parentElement?.removeAttribute('data-original-stage-holding');
      stage.insertBefore(frame.canvas, stage.firstChild);
      stage.setAttribute('data-original-stage-holding', 'true');
    }
  }
  const ready = images => images.every(image => image.complete && image.naturalWidth > 0 &&
    (!image.currentSrc || image.currentSrc === image.src));
  const mediaSignature = (bounds, images) => JSON.stringify([bounds.width, bounds.height,
    images.map(image => [image.src, image.dataset.role, image.dataset.slot ?? ''])]);

  function sync() {
    const stage = root.querySelector('.ludory-narrative__stage');
    if (!stage || stage.dataset.neutral || stage.dataset.degraded) { reset(); return; }
    const bounds = stage.getBoundingClientRect();
    const images = [...stage.querySelectorAll('img[data-role]')];
    if (!bounds.width || !bounds.height || !images.length) { reset(); return; }
    if (frame && (Math.abs(frame.width - bounds.width) > 1 || Math.abs(frame.height - bounds.height) > 1)) reset();
    if (!ready(images)) { hold(stage); return; }
    const signature = mediaSignature(bounds, images);
    if (frame?.signature === signature && !frame.canvas.parentElement) return; // Warm unchanged scene.
    if (decoding?.stage === stage && decoding.signature === signature) return;
    // `complete` means the request finished, not that async image pixels are
    // ready to paint. Keep the prior decoded frame until decode and a paint turn.
    hold(stage);
    const token = {stage, signature}; decoding = token;
    const finish = () => {
      if (decoding !== token) return;
      decoding = null;
      const current = root.querySelector('.ludory-narrative__stage');
      if (current !== stage || stage.dataset.neutral || stage.dataset.degraded || !ready(images) ||
          mediaSignature(stage.getBoundingClientRect(), images) !== signature) { sync(); return; }
      const layers = images.map(image => {
        const style = view.getComputedStyle(image);
        return { image, rect: image.getBoundingClientRect(), fit: style.objectFit,
          position: style.objectPosition, opacity: Number(style.opacity) || 0 };
      });
      let next = null;
      try { next = capture(stage, bounds, layers, signature); }
      catch {} // A failed/unsupported snapshot is not a game failure.
      removeHold(); frame = next;
    };
    if (!view.requestAnimationFrame) { finish(); return; }
    Promise.all(images.map(image => image.decode ? image.decode() : Promise.resolve())).then(() => {
      view.requestAnimationFrame(() => view.requestAnimationFrame(finish));
    }, () => {
      if (decoding === token) { decoding = null; removeHold(); frame = null; }
    });
  }
  return { sync, reset };
}
