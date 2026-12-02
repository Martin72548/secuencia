(() => {
  const embed = document.querySelector('.genially-embed');
  const sceneId = 'ea8a8baf-38b9-4d77-b4ca-295339648149';
  const wandId = '2e7a41e0-e17c-4fc5-b081-bc702c6a1f43';
  const exitId = 'c19ec0c1-b5dc-4d2e-8ab0-93d5d62e206f';
  const { Size } = window.dataGeniallyOffline.Slides.find(({ Id }) => Id === sceneId);
  const width = parseFloat(Size.Width);
  const height = parseFloat(Size.Height);
  const rest = { x: 300, y: 480 };
  const cat = { left: 500, right: 556, top: 98, bottom: 171 };
  const burstDuration = 650;
  const style = document.createElement('style');
  style.textContent = `
    .scene-wand-ready [id="${wandId}"] { visibility: hidden; }
    .scene-wand-active [id="${exitId}"],
    .scene-wand-active [id="${exitId}"] * { pointer-events: none !important; }
    .scene-wand-layer {
      position: absolute; top: 0; left: 0;
      z-index: 2147483647; pointer-events: none;
    }
    .scene-wand-layer[hidden] { display: none; }
    .scene-wand {
      position: absolute; width: 247px; height: 194px; margin: 0;
      padding: 0; border: 0; background: transparent;
      transform: rotate(249deg);
      transform-origin: 87% 11.5%;
      clip-path: polygon(0 94%, 73% 12%, 74% 0, 100% 0, 100% 27%,
        81% 30%, 17% 96%, 15% 100%, 0 100%);
      pointer-events: auto; touch-action: none; cursor: grab;
    }
    .scene-wand:active { cursor: grabbing; }
    .scene-wand img {
      display: block; width: 100%; height: 100%; pointer-events: none;
      filter: brightness(1.4) drop-shadow(0 0 4px #f2bb50);
    }
    .scene-wand::after {
      content: ""; position: absolute; left: 87%; top: 11.5%;
      width: 12px; height: 12px; border-radius: 50%;
      transform: translate(-50%, -50%); pointer-events: none;
      background: radial-gradient(circle, #fff9dc, #ffd25b80 38%, transparent 70%);
      box-shadow: 0 0 10px 3px #e9a32c90;
    }
    .scene-wand-spark {
      position: absolute; border-radius: 50%;
      background: #fff4bb; box-shadow: 0 0 6px 2px #f8ac25;
    }
  `;
  document.head.append(style);

  function mount(slide, exit) {
    const layer = document.createElement('div');
    layer.className = 'scene-wand-layer';
    const wand = document.createElement('div');
    wand.className = 'scene-wand';
    const image = document.createElement('img');
    image.addEventListener('load', () => slide.classList.add('scene-wand-ready'), { once: true });
    image.src = './images/976699d3-2d5d-4477-aeed-3337ed02452f-919e624d.png';
    image.alt = 'Baguette magique';
    image.draggable = false;
    wand.append(image);
    layer.append(wand);
    layer.style.width = `${width}px`;
    layer.style.height = `${height}px`;
    // Inherit the same transition, scaling and clipping as the scene artwork.
    slide.append(layer);

    let drag;
    let completed = false;
    let navigating = false;
    let lastSpark = 0;

    function placeStar({ x, y }) {
      wand.style.left = `${x - 247 * .87}px`;
      wand.style.top = `${y - 194 * .115}px`;
    }

    function sparks({ x, y }, count) {
      for (let i = 0; i < count; i++) {
        const spark = document.createElement('span');
        spark.className = 'scene-wand-spark';
        const size = 2 + Math.random() * (count > 5 ? 5 : 2);
        const angle = Math.random() * 2 * Math.PI;
        const distance = count > 5 ? 25 + Math.random() * 75 : 8 + Math.random() * 23;
        spark.style.cssText = `left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px`;
        layer.append(spark);
        const animation = spark.animate([
          { opacity: 1, transform: 'translate(0, 0) scale(1)' },
          { opacity: 0, transform: `translate(${Math.cos(angle) * distance}px,
              ${Math.sin(angle) * distance + 12}px) scale(.25)` }
        ], { duration: count > 5 ? 450 + Math.random() * 180 : 330, easing: 'ease-out' });
        animation.onfinish = () => spark.remove();
      }
    }

    function point(event) {
      const bounds = layer.getBoundingClientRect();
      return {
        x: (event.clientX - bounds.left) * width / bounds.width,
        y: (event.clientY - bounds.top) * height / bounds.height
      };
    }

    function cast(hit) {
      completed = true;
      drag = undefined;
      placeStar(hit);
      sparks(hit, 30);
      setTimeout(() => {
        layer.hidden = true;
        // Let the browser paint one frame without the wand before navigating.
        requestAnimationFrame(() => requestAnimationFrame(() => {
          if (!layer.isConnected || !exit.isConnected) return;
          navigating = true;
          exit.click();
          navigating = false;
        }));
      }, burstDuration);
    }

    function move(event) {
      if (drag?.id !== event.pointerId) return;
      const current = point(event);
      const previous = drag.point;
      drag.point = current;
      drag.highest = Math.min(drag.highest, current.y);
      const firstY = Math.max(cat.top, drag.highest + 24, previous.y);
      const lastY = Math.min(cat.bottom, current.y);
      if (drag.highest <= cat.top && current.y > previous.y && firstY <= lastY) {
        const slope = (current.x - previous.x) / (current.y - previous.y);
        const firstX = previous.x + slope * (firstY - previous.y);
        const lastX = previous.x + slope * (lastY - previous.y);
        if (Math.min(firstX, lastX) <= cat.right && Math.max(firstX, lastX) >= cat.left) {
          const x = Math.max(cat.left, Math.min(cat.right, firstX));
          const y = x === firstX ? firstY : firstY + (x - firstX) / slope;
          cast({ x, y });
          return;
        }
      }
      placeStar(current);
      if (event.timeStamp - lastSpark >= 32) {
        sparks(current, 3);
        lastSpark = event.timeStamp;
      }
    }

    wand.addEventListener('pointerdown', event => {
      if (drag || completed || event.button !== 0) return;
      event.preventDefault();
      wand.setPointerCapture(event.pointerId);
      const start = point(event);
      drag = { id: event.pointerId, point: start, highest: start.y };
      placeStar(start);
      sparks(start, 3);
    });
    layer.addEventListener('click', event => event.stopPropagation());
    wand.addEventListener('pointermove', move);
    wand.addEventListener('pointerup', move);
    wand.addEventListener('lostpointercapture', () => {
      drag = undefined;
      if (!completed) placeStar(rest);
    });
    function blockHotspot(event) {
      if (navigating || !exit.contains(event.target)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    }
    slide.addEventListener('click', blockHotspot, true);
    slide.classList.add('scene-wand-active');
    placeStar(rest);
    return () => {
      layer.remove();
      slide.classList.remove('scene-wand-active', 'scene-wand-ready');
      slide.removeEventListener('click', blockHotspot, true);
    };
  }

  let activeSlide;
  let removeWand;

  function mountScene() {
    const slide = embed.querySelector(`.genially-view-slide[id="${sceneId}"]`);
    if (slide === activeSlide) return;
    removeWand?.();
    activeSlide = undefined;
    removeWand = undefined;
    const original = slide?.querySelector(`[id="${wandId}"]`);
    const exit = slide?.querySelector(`[id="${exitId}"]`);
    if (original && exit) {
      activeSlide = slide;
      removeWand = mount(slide, exit);
    }
  }

  new MutationObserver(mountScene).observe(embed, { childList: true, subtree: true, attributeFilter: ['id'] });
  mountScene();
})();
