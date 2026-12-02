(() => {
  const sceneId = 'b2388969-7efa-496d-b543-5ed87d5c8b91';
  const textId = 'b33a7a43-74f9-4eba-b5fc-72f37a864647';
  const choices = {
    SÍ: 'c0334b00-615e-43d8-9631-113a9c35b086',
    NO: '44440737-ac85-4343-996c-5ca1dd86379f'
  };
  const { Areas, BaseWidgets } = window.dataGeniallyOffline;
  const choiceIds = Object.values(choices);

  // Retain the Genially navigation actions without the separate Rive hotspots.
  for (const widget of BaseWidgets.filter(({ Id }) => choiceIds.includes(Id))) {
    const { Id, IdSlide, IsHidden, Blocked, LayerTitle, ZIndex, BigZIndex,
      Position, Size, Rotation, interactivities, ReadingOrder } = widget;
    Areas.push({ Id, IdSlide, IsHidden, Blocked, LayerTitle, ZIndex, BigZIndex,
      Position, Size, Rotation, interactivities, ReadingOrder, Name: 'Area' });
  }
  window.dataGeniallyOffline.BaseWidgets = BaseWidgets.filter(({ Id }) => !choiceIds.includes(Id));

  const embed = document.querySelector('.genially-embed');
  const style = document.createElement('style');
  style.textContent = `
    ${choiceIds.map(id => `[id="${id}"]`).join(', ')} { display: none !important; }
    .scene-serpents-choice {
      position: relative; pointer-events: auto; cursor: pointer;
      display: inline; padding: 0; border: 0; background: none;
      font: inherit; color: inherit; letter-spacing: inherit; overflow: visible;
    }
    .scene-serpents-choice::after {
      content: ""; position: absolute; left: calc(100% + 5px); top: 50%;
      width: 16px; height: 16px; box-sizing: border-box;
      transform: translateY(-50%); border: 2px solid #eebd4b;
      border-radius: 50%; box-shadow: 0 0 0 1px #604016;
      pointer-events: auto;
    }
    .scene-serpents-choice:is(:hover, :focus-visible) { text-decoration: underline; }
    .scene-serpents-choice:is(:hover, :focus-visible)::after { background: #eebd4b; }
  `;
  document.head.append(style);

  function bindChoices() {
    const slide = embed.querySelector(`.genially-view-slide[id="${sceneId}"]`);
    const text = slide?.querySelector(`[id="${textId}"]`);
    if (!text) return;

    const walker = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.parentElement.closest('.scene-serpents-choice')) nodes.push(node);
    }
    for (const node of nodes) {
      const matches = [...node.data.matchAll(/(?<!\p{L})(SÍ|NO)(?!\p{L})/gu)];
      if (!matches.length) continue;
      const fragment = document.createDocumentFragment();
      let end = 0;
      for (const { 0: label, index } of matches) {
        fragment.append(node.data.slice(end, index));
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'scene-serpents-choice';
        button.textContent = label;
        button.addEventListener('click', event => {
          event.stopPropagation();
          slide.querySelector(`[id="${choices[label]}"]`)?.click();
        });
        fragment.append(button);
        end = index + label.length;
      }
      fragment.append(node.data.slice(end));
      node.replaceWith(fragment);
    }
  }

  new MutationObserver(bindChoices).observe(embed, { childList: true, subtree: true });
  bindChoices();
})();
