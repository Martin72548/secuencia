(() => {
  const data = window.dataGeniallyOffline;
  const translations = window.gameSpanishTranslations;
  const capsuleHeadingGroups = new Set([
    'be159a9a-c060-4949-8f83-e73a1d20aa7c',
    'a21551e4-59ad-451b-a782-a2af440ffbd9',
  ]);
  data.Groups = data.Groups.filter(group => !capsuleHeadingGroups.has(group.Id));
  data.Texts = data.Texts.filter(text => !capsuleHeadingGroups.has(text.IdGroup));
  const parchmentInstruction = '(Completa con tres informaciones que\nretuviste antes de pasar a la prueba final)';
  const parchmentLabels = {
    'd5e38480-8509-4b56-8660-0b2a5f446247': '10b64abd-49e3-4a33-a687-1bc35502e470',
    'ed98f11c-03c7-431a-96ca-8cab9d6aa14f': '3fb8980c-b587-42c8-837d-49fa875bc918',
  };
  for (const [labelId, instructionId] of Object.entries(parchmentLabels)) {
    const label = data.Texts.find(text => text.Id === labelId);
    data.Texts.push({
      ...label,
      Id: instructionId,
      Name: 'Consigna del pergamino',
      TextMessage: parchmentInstruction,
      FontSize: '12px',
      Position: { ...label.Position, PositionTop: '283px' },
      Size: { Width: '240px', Height: '30px' },
    });
    translations.texts[instructionId] = parchmentInstruction;
  }

  Object.assign(translations.texts, {
    '8e2124af-3162-4f3a-a038-83c6e8c0d4b9': 'Leer y escribir en la Edad Media',
    'effa5d86-6f7a-441b-877b-5c9c85a7441f': 'La prueba final',
    '6b154f10-47bf-48b2-9718-46f3eb5716c0': 'Leer y escribir en la Edad Media',
    'e11967ff-c9db-4cc1-bc6f-c14225c0e2ef': 'La prueba final'
  });
  translations.reviewed['7aa73264-3d7d-473d-b96b-35aab9155443'] =
    '¡Joven aventurero, prepárate! Te espera una misión llena de enigmas y magia medieval. Lee la historia con atención y busca pistas para salir del calabozo.\n' +
    'Activa la pantalla completa y el sonido para escuchar la música y los efectos. Ten a mano papel y un bolígrafo.\n' +
    'Sigue las pistas hasta la prueba sobre los soportes y los instrumentos de escritura de la Edad Media.';
  translations.reviewed['6eefbf8a-aada-48c9-abc9-8d06cf951cf7'] =
    'Si necesitas ayuda para resolver la prueba, consulta la ficha «Una pista» y vuelve a intentarlo.';

  const chest = 'Mira dentro del cofre. Está cerrado y necesitas una barra para romper el candado oxidado. Intenta abrir la puerta de la sala con la llave que encontraste en el calabozo. ¡Ten cuidado!';
  const lord = 'En el sistema feudal, un señor feudal concede tierras a un vasallo.';
  const tooltips = {
    'a9VOMf-jQPJFOJ2xVDjrA': 'Calabozo subterráneo de los antiguos castillos fortificados.',
    'rGYyJrvp8_FPSgurT_E0c': 'Sonido agudo y estridente que se produce al rozar dos superficies.',
    'mZkfoKCDfDV-JIyz5KmJ5': 'La estameña es un tejido de lana bastante áspero.',
    'Ki2ZCMXgyvv2UUzlUzGUq': chest,
    'JP0LNMXDgdWAYRgWjvb_l': chest,
    '0I-p6amoewO6SC9_vOS48': lord,
    'd3CRD8WP8xdlmqCHH-oLv': lord,
    'xfqS8WhK1gSMlXg3lSrqi': 'En la lírica de los trovadores, el senhal era un nombre en clave en lengua de oc que ocultaba la identidad de la dama a quien se dedicaba la canción.',
    'mRU7zmsDv6GVtzSeo2-s6': 'Traición',
    'wulgGzGSVGVAkl6MOPzE-': 'Copa medieval, normalmente de metal, con pie y tapa.',
    's1qUjnztcHH4YRKuAYa3C': 'Canso significa «canción de amor» en lengua de oc.',
    '98dMBVrM06Py0Tq2KHSt7': 'Segunda etapa del amor cortés, en la que el enamorado podía hablar con la dama.'
  };
  for (const [id, text] of Object.entries(tooltips)) {
    data.interactivityActions[id].html = '<html><body><p>' + text + '</p></body></html>';
  }
  for (const activity of data.Activities.filter(item => item.Type === 'SORT_ACTIVITY')) {
    const translation = translations.activities[activity.Id];
    translation.options.CorrectAnswerFeedback = '¡Bien hecho! Has asociado las cinco palabras con sus imágenes.';
  }

})();
