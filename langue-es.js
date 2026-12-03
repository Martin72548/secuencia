(() => {

  const data = window.dataGeniallyOffline;
  const translations = window.gameSpanishTranslations;
  if (!translations) return;
  const reviewed = translations.reviewed ?? {};

  const keyTooltip = data.interactivityActions['LMunYcsz6Tc2UkgDqK2F5'];
  if (keyTooltip?.type === 'htmlTooltip') {
    keyTooltip.html = keyTooltip.html.replace(
      './images/1779540589767-petit_parchemin_sf_mess-removebg-preview-372560cc.png',
      './images/llave-bajo-la-losa.png'
    );
  }

  const serpentTooltip = data.interactivityActions['cxH76m2RlkroLd2NaT_QE'];
  if (serpentTooltip?.type === 'htmlTooltip') {
    serpentTooltip.html = serpentTooltip.html.replace(
      './images/1781824580791-1781824580791-7f6702f3.png',
      './images/lipanchais2.png'
    );
  }

  const byMessage = new Map();
  for (const item of data.Texts) {
    if (Object.hasOwn(translations.texts, item.Id)) {
      byMessage.set(item.TextMessage, translations.texts[item.Id]);
    }
  }

  function findNode(node, type) {
    if (!node) return undefined;
    if (node.type === type) return node;
    for (const child of node.content ?? []) {
      const match = findNode(child, type);
      if (match) return match;
    }
    return undefined;
  }

  const yellowFills = new Set([
    'rgba(238, 183, 43, 1)', 'rgba(189, 140, 15, 1)', '#eebd4b'
  ]);
  const panelsBySlide = new Map();
  for (const panel of data.Svgs) {
    if (panel.IsHidden || !panel.Colors?.some(color => yellowFills.has(color.toLowerCase()))) continue;
    if (!panelsBySlide.has(panel.IdSlide)) panelsBySlide.set(panel.IdSlide, []);
    panelsBySlide.get(panel.IdSlide).push(panel);
  }

  const ruler = document.createElement('canvas').getContext('2d');
  function fitYellowPanel(item, paragraphs) {
    if (!ruler || item.IsHidden) return;
    const left = parseFloat(item.Position.PositionLeft);
    const top = parseFloat(item.Position.PositionTop);
    const width = parseFloat(item.Size.Width);
    const fontSize = parseFloat(item.FontSize);
    const panel = (panelsBySlide.get(item.IdSlide) ?? [])
      .filter(candidate => candidate.IdGroup === item.IdGroup && candidate.ZIndex < item.ZIndex)
      .sort((a, b) => b.ZIndex - a.ZIndex)
      .find(candidate => {
        const x = parseFloat(candidate.Position.PositionLeft);
        const y = parseFloat(candidate.Position.PositionTop);
        return left >= x - 3 && left + width * .8 <= x + parseFloat(candidate.Size.Width) &&
          top >= y - 3 && top < y + parseFloat(candidate.Size.Height);
      });
    if (!panel || !fontSize || !width) return;

    const panelLeft = parseFloat(panel.Position.PositionLeft);
    const panelTop = parseFloat(panel.Position.PositionTop);
    const innerWidth = Math.min(width, panelLeft + parseFloat(panel.Size.Width) - left - 5);
    const innerHeight = panelTop + parseFloat(panel.Size.Height) - top - 6;
    const lineHeight = parseFloat(item.LineHeight) || 1.15;
    if (innerHeight < fontSize || innerWidth < fontSize) return;

    function fits(size) {
      ruler.font = `${size}px "${item.FontFamily || 'Arial'}", Arial, sans-serif`;
      let lines = 0;
      for (const paragraph of paragraphs) {
        let line = '';
        lines++;
        for (const word of paragraph.split(/\s+/)) {
          if (ruler.measureText(word).width > innerWidth) return false;
          const nextLine = line ? line + ' ' + word : word;
          if (line && ruler.measureText(nextLine).width > innerWidth * .96) {
            lines++;
            line = word;
          } else {
            line = nextLine;
          }
        }
      }
      return lines * size * lineHeight + (paragraphs.length - 1) * size * .5 <= innerHeight;
    }

    let size = fontSize;
    while (size > 8 && !fits(size)) size = Math.max(8, size - .25);
    if (size < fontSize) item.FontSize = size + 'px';
    if (innerWidth < width - 4) item.Size = { ...item.Size, Width: innerWidth + 'px' };
  }

  const instructionsId = '7aa73264-3d7d-473d-b96b-35aab9155443';
  const instructions = data.Texts.find(({ Id }) => Id === instructionsId);
  const sections = new Map();
  if (instructions && reviewed[instructionsId]) {
    const [welcome, setup, team] = reviewed[instructionsId].split('\n');
    const setupId = '3afd6b37-df96-4ce7-96e3-a50304d2d423';
    const teamId = '0fe89336-22cc-4ca1-b49b-6d3a5ea4e704';
    data.Texts.push({ ...instructions, Id: setupId }, { ...instructions, Id: teamId });
    const slots = [
      [instructionsId, 30, 63, welcome.replace(/^¡?J/, '')],
      [setupId, 112, 62, setup.replace(/^A/, '')],
      [teamId, 191, 66, team.replace(/^S/, '')],
      ['6eefbf8a-aada-48c9-abc9-8d06cf951cf7', 274, 67,
        reviewed['6eefbf8a-aada-48c9-abc9-8d06cf951cf7']],
      ['e3db7c63-1c77-4c10-8dfb-fd6a0782276c', 360, 49,
        reviewed['e3db7c63-1c77-4c10-8dfb-fd6a0782276c']]
    ];
    for (const [id, top, height, text] of slots) sections.set(id, { top, height, text });

    const banner = data.Svgs.find(({ Id }) => Id === '0dbe32eb-7352-4cbd-abc1-ccfe53eae02c');
    const serpentSceneId = data.Svgs.find(({ Id }) => Id === '97ecb24b-7075-4597-a4e2-d89248a99008')?.IdSlide;
    if (banner && serpentSceneId) {
      const hintId = 'be4a5ada-457a-48f2-ae09-97fb7e2cdb99';
      const entrance = { EffectIn: 'fade-in', DelayIn: '2', DurationIn: 'vel1' };
      data.Svgs.push({
        ...banner, ...entrance, Id: 'eb335f3a-19ee-413b-9999-3ea87c80b30b',
        IdSlide: serpentSceneId,
        IdGroup: null, ZIndex: 8, BigZIndex: 8, Opacity: '0.95',
        Position: { PositionLeft: '275px', PositionTop: '68px' },
        Size: { Width: '649px', Height: '68px' }
      });
      data.Texts.push({
        ...instructions, ...entrance, Id: hintId, IdSlide: serpentSceneId,
        ZIndex: 9, BigZIndex: 9
      });
      sections.set(hintId, {
        left: 291, top: 79, height: 48, width: 617, center: true,
        text: 'Tu astucia te será más útil que tu conocimiento de lenguas para entender el mensaje de la serpiente.'
      });
    }

    const translatorTipId = '1ab6aa9c-96d5-4216-bc8d-523c1f1e71fa';
    data.Texts = data.Texts.filter(({ Id }) => Id !== translatorTipId);
    const unusedAlertId = '478f09c8-1dfc-48cc-99bd-abb3289423f8';
    data.Images = data.Images.filter(({ Id }) => Id !== unusedAlertId);
    const alerts = new Map([
      ['36c6c848-f926-4ad5-a44e-e049c10be604', 274],
      ['25f154b8-e388-48ed-a766-bd2d4964d2b5', 360]
    ]);

    const initials = new Map([
      ['236c6398-6c89-4e42-96f0-080a8995097a', 30],
      ['7149ef93-cb57-43bc-9503-c28edee4e6ad', 112],
      ['3d7ef027-a35b-46a0-b075-7ccdd4ad55ef', 191]
    ]);
    for (const image of data.Images) {
      if (image.IdSlide !== instructions.IdSlide) continue;
      const alertTop = alerts.get(image.Id);
      if (alertTop !== undefined) {
        image.Position = { PositionLeft: '54px', PositionTop: alertTop + 'px' };
        image.IsHidden = false;
      }
      const top = initials.get(image.Id);
      if (top !== undefined) {
        image.Position = { PositionLeft: '17px', PositionTop: top - 13 + 'px' };
        image.Size = { Width: '86px', Height: '86px' };
      }
    }
  }

  for (const item of data.Texts) {
    const section = sections.get(item.Id);
    const translation = section?.text ?? reviewed[item.Id] ?? translations.texts[item.Id] ?? byMessage.get(item.TextMessage);
    if (!translation) continue;
    if (section) {
      item.Position = { PositionLeft: (section.left ?? 87) + 'px', PositionTop: section.top + 'px' };
      item.Size = { Width: (section.width ?? 1073) + 'px', Height: section.height + 'px' };
      item.FontFamily = instructions.FontFamily;
      item.FontSize = '19px';
    }
    const paragraphs = translation.split(/\n+/);
    if (!section) fitYellowPanel(item, paragraphs);
    const paragraph = findNode((section ? instructions : item).Content, 'paragraph');
    const run = findNode(paragraph, 'text');
    const splitRomanNumeral = text => text.split(/(?<=siglo )(II)\b/);
    item.Content = {
      type: 'doc',
      content: paragraphs.map(text => ({
        ...paragraph,
        type: 'paragraph',
        ...(section?.center && { attrs: { ...paragraph?.attrs, nodeTextAlignment: 'center' } }),
        content: splitRomanNumeral(text).filter(Boolean).map(part => ({
          ...run, type: 'text', text: part,
          ...(part === 'II' && { marks: [...(run?.marks ?? []), { type: 'fontFamily', attrs: { fontFamily: 'Georgia' } }] })
        }))
      }))
    };
    const container = document.createElement('div');
    for (const text of paragraphs) {
      const line = document.createElement('p');
      if (section?.center) line.style.textAlign = 'center';
      for (const part of splitRomanNumeral(text)) {
        if (part !== 'II') {
          line.append(part);
          continue;
        }
        const numeral = document.createElement('span');
        numeral.style.fontFamily = 'Georgia';
        numeral.textContent = part;
        line.append(numeral);
      }
      container.append(line);
    }
    item.TextMessage = container.innerHTML;
  }

  for (const activity of data.Activities) {
    const button = activity.Appearance?.Button;
    if (button && (button.ButtonText === 'send' || /^envoyer$/i.test(button.CustomButtonText?.trim() ?? ''))) {
      button.ButtonText = 'custom';
      button.CustomButtonText = 'MI RESPUESTA';
    }
    const translation = translations.activities[activity.Id];
    if (!translation) continue;
    activity.Question = translation.question;
    for (const answer of activity.Answers) {
      answer.Text = translation.answers[answer.Id] ?? answer.Text;
    }
    Object.assign(activity.Options, translation.options);
  }

  document.documentElement.lang = 'es';
  document.title = 'El prisionero del castillo';
})();
