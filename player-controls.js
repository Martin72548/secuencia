(() => {
  const embed = document.querySelector('.genially-embed');
  const soundSelector = '[data-cy="activateBackgroundAudioButton"], [data-cy="muteBackgroundAudioButton"]';
  let level = 1;
  let engine;
  let applyVolume;

  function connectAudioEngine() {
    const howler = window.Howler;
    if (!howler || howler === engine) return;
    engine = howler;
    const setMasterVolume = howler.volume.bind(howler);
    let gameVolume = setMasterVolume();
    applyVolume = () => setMasterVolume(gameVolume * level);

    // Genially mutes by writing 0 and restores sound by writing 1.
    howler.volume = function (value) {
      if (typeof value !== 'number' || value < 0 || value > 1 || !Number.isFinite(value)) {
        return setMasterVolume();
      }
      gameVolume = value;
      return applyVolume();
    };
    applyVolume();
  }

  function updateControls() {
    connectAudioEngine();
    for (const button of embed.querySelectorAll(soundSelector)) {
      const host = button.closest('#background-audio-controller') || button.parentElement;
      if (host.querySelector('.game-volume-control')) continue;
      host.classList.add('game-sound-control');
      const control = document.createElement('div');
      control.className = 'game-volume-control';
      control.innerHTML = `
        <label><span>Volumen</span><input type="range" min="0" max="100" step="1"><output></output></label>
      `;
      const slider = control.querySelector('input');
      slider.setAttribute('aria-label', 'Volumen del juego');
      slider.addEventListener('pointerdown', event => {
        control.setAttribute('data-adjusting', '');
        const finishAdjustment = endEvent => {
          if (endEvent.pointerId !== event.pointerId) return;
          control.removeAttribute('data-adjusting');
          window.removeEventListener('pointerup', finishAdjustment, true);
          window.removeEventListener('pointercancel', finishAdjustment, true);
        };
        window.addEventListener('pointerup', finishAdjustment, true);
        window.addEventListener('pointercancel', finishAdjustment, true);
      });
      slider.addEventListener('input', () => {
        level = Number(slider.value) / 100;
        connectAudioEngine();
        applyVolume?.();
        syncSliders();
      });
      control.addEventListener('click', event => event.stopPropagation());
      control.addEventListener('keydown', event => event.stopPropagation());
      host.append(control);
      syncSliders();
    }
  }

  function syncSliders() {
    const value = String(Math.round(level * 100));
    for (const control of embed.querySelectorAll('.game-volume-control')) {
      const slider = control.querySelector('input');
      if (slider.value !== value) slider.value = value;
      control.querySelector('output').value = `${value} %`;
    }
  }

  new MutationObserver(updateControls).observe(embed, { childList: true, subtree: true });
  updateControls();
})();
