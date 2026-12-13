const forma = document.querySelector("#forma");
const pole = document.querySelector("#tarsene");
const statusText = document.querySelector("#status");
const karti = document.querySelector("#karti");
const filtar = document.querySelector("#filtar");

let seriali = []; // тук пазим резултатите, за да ги филтрираме после

forma.addEventListener("submit", async (event) => {
  event.preventDefault(); // страницата не се презарежда

  const duma = pole.value.trim();
  if (duma === "") {
    statusText.textContent = "Напиши име на сериал.";
    return;
  }

  seriali = [napalniFiltar([])];
  karti.replaceChildren();
  statusText.textContent = "Зарежда се...";

  try {
    const otgovor = await fetch(
      `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(duma)}`
    );

    if (!otgovor.ok) {
      throw new Error(`Сървърът върна ${otgovor.status}`);
    }

    const danni = await otgovor.json();
    seriali = danni.map((element) => element.show);

    if (seriali.length === 0) {
      statusText.textContent = "Няма резултати.";
      return;
    }

    statusText.textContent = "";
    napalniFiltar(seriali);
    pokazhi(seriali);
  } catch (greshka) {
    statusText.textContent =
      "Нещо се обърка. Провери интернета и опитай пак.";
  }
});

function pokazhi(spisak) {
  karti.replaceChildren(); // изчистваме старите карти

  for (const serial of spisak) {
    const karta = document.createElement("article");
    karta.className = "karta";

    if (serial.image?.medium) {
      const snimka = document.createElement("img");
      snimka.src = serial.image.medium;
      snimka.alt = serial.name;
      karta.append(snimka);
    } else {
      karta.append(element("p", "Няма снимка"));
    }

    const zhanrove = serial.genres?.join(", ") || "няма данни";
    const reiting = serial.rating?.average ?? "няма";
    const godina = serial.premiered?.slice(0, 4) ?? "неизвестна";

    karta.append(
      element("h2", serial.name),
      element("p", `Жанр: ${zhanrove}`),
      element("p", `Рейтинг: ${reiting}`),
      element("p", `Година: ${godina}`)
    );

    karti.append(karta);
  }
}

function element(tag, tekst) {
  const nov = document.createElement(tag);
  nov.textContent = tekst;
  return nov;
}

function napalniFiltar(spisak) {
  const zhanrove = new Set(spisak.flatMap((s) => s.genres ?? []));

  filtar.replaceChildren(new Option("Всички", ""));
  for (const zhanr of [...zhanrove].sort()) {
    filtar.append(new Option(zhanr, zhanr));
  }
}

filtar.addEventListener("change", () => {
  if (seriali.length === 0) return;

  const izbran = filtar.value;
  const filtrirani = seriali.filter(
    (s) => izbran === "" || s.genres?.includes(izbran)
  );

  statusText.textContent = filtrirani.length === 0 ? "Няма резултати." : "";
  pokazhi(filtrirani);
});