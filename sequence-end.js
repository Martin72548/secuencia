(() => {
  const embed = document.querySelector(".genially-embed");
  const update = () => {
    const slide = embed.querySelector(".genially-view-slide[id=\"a7c58b08-3427-44d4-bc5a-1494fe9ba130\"]");
    if (!slide || slide.querySelector(".sequence-end")) return;
    const end = document.createElement("section");
    end.className = "sequence-end";
    end.innerHTML = "<h1>¡Prueba superada!</h1><p>Has reconocido el códice, el rollo, la tablilla de cera, la hoja de pergamino y el cálamo.</p><a href=\"./\">Volver a empezar</a>";
    slide.append(end);
    end.querySelector("a").focus();
  };
  new MutationObserver(update).observe(embed, { childList: true, subtree: true });
})();
