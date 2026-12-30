(() => {
  const button = document.getElementById('cat-toggle');
  const photo = document.getElementById('cat-photo');
  const portrait = photo.parentElement;
  let pinned = false;
  let dismissal;

  // Keep the original sentence and headshot usable if the extra image fails.
  function enable() {
    if (photo.naturalWidth) button.disabled = false;
  }
  photo.addEventListener('load', enable, { once: true });
  enable();

  function positionPhoto() {
    const trigger = button.getBoundingClientRect();
    const bounds = portrait.getBoundingClientRect();
    if (trigger.bottom < 0 || trigger.top > innerHeight) return close();
    const byPhrase = bounds.top < 10 || bounds.bottom > innerHeight - 10;
    photo.classList.toggle('by-phrase', byPhrase);
    if (!byPhrase) return;

    // Leave the entire sentence readable when there is room around it.
    const paragraph = button.parentElement.getBoundingClientRect();
    const maxSize = 168;
    const anchor = Math.max(paragraph.top, innerHeight - paragraph.bottom) >= maxSize + 32
      ? paragraph : trigger;
    const above = anchor.top;
    const below = innerHeight - anchor.bottom;
    const size = Math.min(maxSize, innerWidth - 32, Math.max(above, below) - 32);
    if (size <= 0) return close();
    const x = Math.max(16, Math.min(trigger.left + (trigger.width - size) / 2, innerWidth - size - 16));
    const y = above >= below ? anchor.top - size - 16 : anchor.bottom + 16;
    photo.style.setProperty('--photo-size', size + 'px');
    photo.style.setProperty('--photo-x', x + 'px');
    photo.style.setProperty('--photo-y', y + 'px');
  }

  function show() {
    clearTimeout(dismissal);
    if (button.disabled || !photo.hidden) return;
    photo.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    positionPhoto();
  }
  function close() {
    clearTimeout(dismissal);
    pinned = false;
    photo.hidden = true;
    button.setAttribute('aria-expanded', 'false');
  }

  // Allow the pointer to travel from the sentence to the photo.
  for (const target of [button, photo]) {
    target.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') show();
    });
    target.addEventListener('pointerleave', event => {
      if (event.pointerType === 'mouse' && !pinned) dismissal = setTimeout(close, 230);
    });
  }
  button.addEventListener('focus', () => {
    if (button.matches(':focus-visible')) show();
  });
  button.addEventListener('click', event => {
    if (pinned || (event.detail === 0 && !photo.hidden)) return close();
    pinned = true;
    show();
  });
  photo.addEventListener('pointerdown', event => event.preventDefault());
  photo.addEventListener('click', close);
  button.addEventListener('blur', close);
  document.addEventListener('pointerdown', event => {
    if (!photo.hidden && event.target !== photo && !button.contains(event.target)) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !photo.hidden) close();
  });
  for (const event of ['resize', 'scroll']) {
    window.addEventListener(event, () => {
      if (!photo.hidden) positionPhoto();
    }, { passive: true });
  }
})();
