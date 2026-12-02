(() => {
  const data = window.dataGeniallyOffline;
  const leftShift = 35;
  const layouts = [
    { order: 30, slotX: 445, dropX: 200, rows: [93, 220, 352, 478, 575],
      wordOrder: [2, 0, 4, 1, 3] },
    { order: 33, slotX: 330, dropX: 125, rows: [123, 242, 385, 494, 597],
      wordOrder: [0, 2, 3, 1, 4] }
  ];

  const scenes = layouts.map(layout => {
    const scene = data.Slides.find(({ Order }) => Order === layout.order);
    const activity = data.Activities.find(({ IdSlide, Type }) =>
      IdSlide === scene.Id && Type === 'SORT_ACTIVITY');
    const images = data.Images.filter(({ IdSlide }) => IdSlide === scene.Id);
    // The last two drawings are in the right column.
    const drawings = layout.drawingSources?.map((source, index, sources) => {
      const rightColumnStart = sources.length - 2;
      const rightColumn = index >= rightColumnStart;
      const left = rightColumn ? 445 : 125;
      const top = 87 + layout.rowGap * (rightColumn ? index - rightColumnStart : index);
      const image = images.find(({ Source }) => Source.startsWith(`./images/${source}-`));
      const originalHeight = Number.parseFloat(image.Size.Height);
      const height = Math.min(originalHeight, layout.maxHeight);
      const width = Number.parseFloat(image.Size.Width) * height / originalHeight;
      image.Position = { PositionLeft: `${left}px`, PositionTop: `${top}px` };
      image.Size = { Width: `${width}px`, Height: `${height}px` };
      return { left, top, width, height };
    });
    if (drawings) {
      data.Texts = data.Texts.filter(({ Id }) => !layout.numbering.includes(Id));
    }
    for (const image of drawings ? [] : images) {
      const x = Number.parseFloat(image.Position.PositionLeft);
      image.Position.PositionLeft = `${x - leftShift}px`;
    }
    const outcomes = [
      { id: `scene-match-${layout.order}-success`, action: activity.Options.CorrectAction, trigger: 'onSuccess' },
      { id: `scene-match-${layout.order}-error`, action: activity.Options.IncorrectAction, trigger: 'onError' }
    ];

    // Use Genially's own click actions to preserve its navigation.
    for (const { id, action } of outcomes) {
      data.interactivityActions[id] = action;
      data.Areas.push({
        Id: id, IdSlide: scene.Id, IsHidden: false, Blocked: false, LayerTitle: null,
        ZIndex: 0, BigZIndex: 0, ReadingOrder: 0, Name: 'Area',
        Position: { PositionLeft: '0px', PositionTop: '0px' },
        Size: { Width: '1px', Height: '1px' },
        Rotation: { Rotatione: 'rotate(0deg)' },
        interactivities: { click: id }
      });
    }
    data.Activities = data.Activities.filter(item => item !== activity);
    return { ...layout, id: scene.Id, activity, outcomes, drawings };
  });

  const embed = document.querySelector('.genially-embed');
  const style = document.createElement('style');
  style.textContent = `
    [data-item-id^="scene-match-"] { display: none; }
    .matching-match {
      position: absolute; inset: 0; z-index: 15; pointer-events: none;
      color: #261b14; font: 24px/1.33 "Schibsted Grotesk", sans-serif;
    }
    .matching-match p, .matching-match button { position: absolute; margin: 0; }
    .matching-match button { font: inherit; color: inherit; pointer-events: auto; }
    .matching-instruction { top: 36px; left: 545px; width: 525px; }
    .matching-match[data-drawings] .matching-instruction {
      top: 83px; left: 745px; width: 385px; font-size: 21px;
    }
    .matching-match .matching-word {
      border: 0; background: transparent; padding: 4px 8px; white-space: nowrap;
      font-family: Georgia, serif; font-weight: 700; cursor: grab;
      touch-action: none; user-select: none; z-index: 2;
    }
    .matching-word[aria-pressed="true"] { text-decoration: underline; }
    .matching-match .matching-slot {
      width: 285px; height: 60px; transform: translateY(-50%);
      border: 0; background: transparent; padding: 0; text-align: left;
      color: #4d3627; cursor: pointer;
    }
    .matching-slot::before { content: "······"; letter-spacing: 3px; }
    .matching-slot[data-filled]::before { content: ""; }
    .matching-match[data-drawings] .matching-slot { height: 28px; }
    .matching-match .matching-slot[data-drop-active] {
      background: #f4d48a;
      outline: 2px solid #79501e;
      border-radius: 4px;
    }
    .matching-match .matching-submit {
      bottom: 30px; right: 75px; border: 0; border-radius: 24px;
      padding: 8px 20px; background: #261b14; color: white; font-size: 18px;
    }
    .matching-submit:disabled { opacity: .55; }
    .matching-feedback { left: 735px; bottom: 95px; width: 370px; font-size: 20px; }
  `;
  document.head.append(style);

  const cloudPositions = [
    { x: 770, y: 243, size: 27, angle: -8 },
    { x: 960, y: 300, size: 39, angle: 8 },
    { x: 780, y: 366, size: 23, angle: -3 },
    { x: 815, y: 450, size: 30, angle: 7 },
    { x: 990, y: 482, size: 26, angle: -8 }
  ];
  const drawingCloud = [
    { x: 780, y: 205, size: 30, angle: -6 },
    { x: 855, y: 265, size: 25, angle: 5 },
    { x: 755, y: 325, size: 24, angle: -4 },
    { x: 780, y: 385, size: 26, angle: 4 },
    { x: 985, y: 385, size: 23, angle: -6 },
    { x: 810, y: 465, size: 25, angle: 4 }
  ];
  function mount(slide, host, { rows, slotX, dropX, activity, outcomes, wordOrder, drawings }) {
    const positions = drawings ? drawingCloud : cloudPositions;
    const cloud = wordOrder.map((answer, index) => ({ ...positions[index], answer }));
    const targets = drawings
      ? drawings.map(drawing => ({ x: drawing.left, y: drawing.top + drawing.height + 19 }))
      : rows.map(y => ({ x: slotX - leftShift, y }));
    const panel = document.createElement('div');
    panel.className = 'matching-match';
    panel.toggleAttribute('data-drawings', Boolean(drawings));
    panel.innerHTML = `
      <p class="matching-instruction">Glisse chaque mot du nuage à côté de l’image qui lui correspond, puis clique sur Envoyer.</p>
      <p class="matching-feedback" role="status"></p>
      <button class="matching-submit" type="button" disabled>Envoyer</button>
    `;
    if (drawings) panel.querySelector('.matching-instruction').textContent =
      'Glisse chaque mot sur le dessin correspondant, puis clique sur Envoyer.';
    if (document.documentElement.lang === 'es') {
      panel.querySelector('.matching-submit').textContent = 'MI RESPUESTA';
      panel.querySelector('.matching-instruction').textContent = drawings
        ? 'Arrastra cada palabra hasta el dibujo correspondiente y pulsa MI RESPUESTA.'
        : 'Arrastra cada palabra junto a la imagen correspondiente y pulsa MI RESPUESTA.';
    }
    const submit = panel.querySelector('.matching-submit');
    const feedback = panel.querySelector('.matching-feedback');
    const assignments = new Map();
    let selected = null;
    let drag = null;
    let submitted = false;

    const slots = targets.map(({ x, y }, index) => {
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = 'matching-slot';
      slot.style.top = `${y}px`;
      slot.style.left = `${x}px`;
      slot.addEventListener('click', () => {
        if (selected !== null) placeWord(selected, index);
      });
      panel.append(slot);
      return slot;
    });

    function dropTarget(event) {
      const box = panel.getBoundingClientRect();
      const x = (event.clientX - box.left) * panel.offsetWidth / box.width;
      const y = (event.clientY - box.top) * panel.offsetHeight / box.height;
      return targets.findIndex((target, index) => {
        const drawing = drawings?.[index];
        const left = drawing ? target.x - 12 : target.x - (slotX - dropX);
        const top = drawing ? drawing.top - 6 : target.y - 30;
        const bottom = target.y + (drawing ? 16 : 30);
        const right = target.x + Math.max(slots[index].offsetWidth, drawing?.width ?? 0);
        return x >= left && x <= right &&
          y >= top && y <= bottom;
      });
    }

    const words = cloud.map(({ answer }) => {
      const word = document.createElement('button');
      word.type = 'button';
      word.className = 'matching-word';
      word.textContent = activity.Answers[answer].Text;
      let ignorePointerClick = false;
      word.addEventListener('click', event => {
        if (event.detail && ignorePointerClick) return;
        if (submitted) return;
        selected = selected === answer ? null : answer;
        update();
      });
      word.addEventListener('pointerdown', event => {
        if (submitted || drag || event.button !== 0) return;
        ignorePointerClick = false;
        const bounds = word.getBoundingClientRect();
        drag = { answer, id: event.pointerId, x: event.clientX, y: event.clientY,
          offsetX: event.clientX - bounds.left, offsetY: event.clientY - (bounds.top + bounds.height / 2),
          moved: false };
        word.setPointerCapture(event.pointerId);
      });
      word.addEventListener('pointermove', event => {
        if (drag?.id !== event.pointerId) return;
        if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 5) return;
        drag.moved = true;
        const box = panel.getBoundingClientRect();
        word.style.left = `${(event.clientX - box.left - drag.offsetX) * panel.offsetWidth / box.width}px`;
        word.style.top = `${(event.clientY - box.top - drag.offsetY) * panel.offsetHeight / box.height}px`;
        word.style.transform = 'translateY(-50%)';
        word.style.zIndex = '4';
        const target = dropTarget(event);
        slots.forEach((slot, index) => slot.toggleAttribute('data-drop-active', index === target));
      });
      word.addEventListener('pointerup', event => {
        if (drag?.id !== event.pointerId) return;
        const moved = drag.moved;
        drag = null;
        if (!moved) return;
        ignorePointerClick = true;
        const target = dropTarget(event);
        if (target >= 0) placeWord(answer, target);
        else {
          if (!drawings && slots.every(slot => event.clientX > slot.getBoundingClientRect().right)) {
            assignments.delete(answer);
          }
          selected = null;
          update();
        }
      });
      word.addEventListener('lostpointercapture', () => {
        if (!drag || drag.answer !== answer) return;
        drag = null;
        update();
      });
      panel.append(word);
      return word;
    });

    function placeWord(answer, index) {
      if (submitted) return;
      const previous = assignments.get(answer);
      for (const [other, row] of assignments) {
        if (row !== index || other === answer) continue;
        if (drawings && previous !== undefined) assignments.set(other, previous);
        else assignments.delete(other);
        break;
      }
      assignments.set(answer, index);
      selected = null;
      update();
    }

    function update() {
      const filled = new Set(assignments.values());
      slots.forEach((slot, index) => {
        slot.removeAttribute('data-drop-active');
        slot.toggleAttribute('data-filled', filled.has(index));
        slot.setAttribute('aria-label', `Espacio junto a la imagen ${index + 1}`);
        slot.disabled = submitted;
      });
      cloud.forEach(({ answer, x, y, angle, size }, index) => {
        const word = words[index];
        const row = assignments.get(answer);
        word.style.left = `${row === undefined ? x - (drawings ? 0 : leftShift) : targets[row].x}px`;
        word.style.top = `${row === undefined ? y : targets[row].y}px`;
        word.style.fontSize = `${row === undefined ? size : 20}px`;
        word.style.transform = `translateY(-50%) rotate(${row === undefined ? angle : 0}deg)`;
        word.style.zIndex = '';
        word.setAttribute('aria-pressed', String(answer === selected));
        word.disabled = submitted;
      });
      submit.disabled = submitted || assignments.size !== targets.length;
    }

    submit.addEventListener('click', () => {
      if (submit.disabled) return;
      const correct = activity.Answers.every(({ CorrectOrder }, index) =>
        assignments.get(index) === CorrectOrder);
      const outcome = outcomes[correct ? 0 : 1];
      const actionArea = slide.querySelector(`#${outcome.id}`);
      if (!actionArea) return;
      submitted = true;
      update();
      feedback.textContent = (correct ? activity.Options.CorrectAnswerFeedback :
        activity.Options.IncorrectAnswerFeedback) ?? '';
      const sound = activity.Options.SoundActions.find(({ trigger }) => trigger === outcome.trigger);
      if (sound) {
        const audio = new Audio(sound.source);
        audio.volume = sound.volume / 100 * (window.Howler?.volume() ?? 1);
        audio.play().catch(() => {});
      }
      setTimeout(() => {
        if (actionArea.isConnected) actionArea.click();
      }, activity.Options.FeedbackActionDelay * 1000);
    });
    panel.addEventListener('click', event => event.stopPropagation());
    host.append(panel);
    update();
  }

  function mountActivity() {
    for (const scene of scenes) {
      for (const slide of embed.querySelectorAll(`.genially-view-slide[id="${scene.id}"]`)) {
        const host = slide.querySelector('.genially-view-slide-wrapper-transform');
        if (host && !host.querySelector('.matching-match')) mount(slide, host, scene);
      }
    }
  }

  new MutationObserver(mountActivity).observe(embed, { childList: true, subtree: true });
  mountActivity();
})();
