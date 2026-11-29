const colors = [
  { id: "red", name: "Red", idName: "Merah", hex: "#ff4f5e", soft: "#fff0ed", emoji: "🍎", example: "A red apple", idExample: "Apel merah" },
  { id: "yellow", name: "Yellow", idName: "Kuning", hex: "#ffc928", soft: "#fff7d9", emoji: "🍌", example: "A yellow banana", idExample: "Pisang kuning" },
  { id: "blue", name: "Blue", idName: "Biru", hex: "#299cf0", soft: "#eaf6ff", emoji: "🌤️", example: "A blue sky", idExample: "Langit biru" },
  { id: "green", name: "Green", idName: "Hijau", hex: "#35bd68", soft: "#eaf9eb", emoji: "🍃", example: "A green leaf", idExample: "Daun hijau" },
  { id: "orange", name: "Orange", idName: "Oranye", hex: "#ff842b", soft: "#fff0e3", emoji: "🍊", example: "An orange", idExample: "Buah jeruk" },
  { id: "purple", name: "Purple", idName: "Ungu", hex: "#9858e8", soft: "#f3edff", emoji: "🍇", example: "Purple grapes", idExample: "Anggur ungu" },
  { id: "black", name: "Black", idName: "Hitam", hex: "#26324a", soft: "#e8ebf0", emoji: "🐈‍⬛", example: "A black cat", idExample: "Kucing hitam" },
  { id: "white", name: "White", idName: "Putih", hex: "#ffffff", soft: "#f1f3f5", emoji: "🥛", example: "White milk", idExample: "Susu putih" }
];

const progressKey = "colorGardenProgress";
function readProgress() {
  const saved = localStorage.getItem(progressKey);
  if (saved === null) {
    return { learnedColors: [], quizCompleted: false, bestQuizScore: 0, stars: 0, completedActivities: [], childName: "" };
  }
  const progress = JSON.parse(saved);
  if (!Array.isArray(progress.learnedColors)
    || !Array.isArray(progress.completedActivities)
    || typeof progress.quizCompleted !== "boolean"
    || !Number.isInteger(progress.bestQuizScore)
    || !Number.isInteger(progress.stars)
    || typeof progress.childName !== "string") {
    throw new Error("Saved Color Garden progress is invalid. Clear this site's saved progress and try again.");
  }
  return progress;
}

const initialProgress = readProgress();
document.querySelectorAll("[data-total-stars]").forEach((element) => {
  element.textContent = `⭐ ${initialProgress.stars}`;
});

function saveProgress(progress) {
  localStorage.setItem(progressKey, JSON.stringify(progress));
  document.querySelectorAll("[data-total-stars]").forEach((element) => {
    element.textContent = `⭐ ${progress.stars}`;
  });
  return progress;
}

function updateProgress(change) {
  const progress = readProgress();
  change(progress);
  return saveProgress(progress);
}

function markColorLearned(color) {
  return updateProgress((progress) => {
    if (!progress.learnedColors.includes(color.id)) progress.learnedColors.push(color.id);
  });
}

function awardStars(amount) {
  return updateProgress((progress) => {
    progress.stars += amount;
  });
}

function completeActivity(activity, stars = 1) {
  return updateProgress((progress) => {
    if (progress.completedActivities.includes(activity)) return;
    progress.completedActivities.push(activity);
    progress.stars += stars;
  });
}

function encourageMascot(message) {
  document.querySelectorAll(".mascot-message").forEach((element) => {
    element.textContent = message;
  });
}

const homeProgress = document.getElementById("home-progress");
if (homeProgress) {
  const progress = initialProgress;
  const growth = progress.learnedColors.length + progress.completedActivities.length;
  document.getElementById("garden-progress").textContent =
    `${progress.learnedColors.length} / ${colors.length} warna dipelajari · ⭐ ${progress.stars}`;
  const flowers = document.getElementById("garden-flowers");
  for (let index = 0; index < Math.min(growth, 12); index += 1) {
    const flower = document.createElement("span");
    flower.setAttribute("aria-hidden", "true");
    flower.textContent = ["🌱", "🌷", "🌼", "🌸"][index % 4];
    flowers.appendChild(flower);
  }
  if (growth === 0) flowers.textContent = "🌱 🌱 🌱";
  document.querySelectorAll("[data-total-stars]").forEach((element) => {
    element.textContent = `⭐ ${progress.stars}`;
  });
}

function say(text) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const voice = new SpeechSynthesisUtterance(text);
  voice.lang = "en-US";
  voice.rate = 0.82;
  window.speechSynthesis.speak(voice);
}

function shuffle(items) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

const colorGrid = document.getElementById("color-grid");
if (colorGrid) {
  const progress = readProgress();
  document.getElementById("learn-progress").textContent =
    `${progress.learnedColors.length} / ${colors.length} warna sudah dipelajari`;
  colors.forEach((color) => {
    const button = document.createElement("button");
    button.className = "color-card";
    button.type = "button";
    button.style.setProperty("--swatch", color.hex);
    button.style.setProperty("--soft", color.soft);
    button.setAttribute("aria-label", `${color.name}, ${color.idName}. ${color.example}, ${color.idExample}.`);
    button.setAttribute("aria-pressed", String(progress.learnedColors.includes(color.id)));
    if (progress.learnedColors.includes(color.id)) button.classList.add("learned");
    button.innerHTML = `<span class="color-swatch" aria-hidden="true">${color.emoji}</span><span class="color-name"><span lang="en">${color.name}</span> <span>/ ${color.idName}</span></span><span class="color-example">${color.example} · ${color.idExample}</span>`;
    button.addEventListener("click", () => {
      const updatedProgress = markColorLearned(color);
      button.classList.add("learned");
      button.setAttribute("aria-pressed", "true");
      document.getElementById("learn-progress").textContent =
        `${updatedProgress.learnedColors.length} / ${colors.length} warna sudah dipelajari`;
      if (updatedProgress.learnedColors.length === colors.length) {
        completeActivity("learning", 2);
        encourageMascot("Semua 8 warna sudah kamu pelajari! Saatnya mencoba kuis! 🏆");
      } else {
        encourageMascot(`Hebat! ${color.name} artinya ${color.idName}. ${color.idExample}!`);
      }
      say(`${color.name}. ${color.example}.`);
    });
    colorGrid.appendChild(button);
  });
}

const lessonPage = document.getElementById("lesson-page");
if (lessonPage) {
  let currentColor = 0;
  let lessonTimer = null;
  const playButton = document.getElementById("lesson-play");
  function showLesson() {
    const color = colors[currentColor];
    document.getElementById("lesson-index").textContent = `${currentColor + 1} / ${colors.length}`;
    document.getElementById("lesson-heading").textContent = `${color.name} / ${color.idName}!`;
    document.getElementById("lesson-sentence").textContent = `${color.example}. ${color.idExample}.`;
    document.getElementById("lesson-word").textContent = `Ucapkan / Say: ${color.name.toUpperCase()}`;
    document.getElementById("lesson-emoji").textContent = color.emoji;
    document.getElementById("lesson-dot").style.background = color.hex;
    document.querySelectorAll(".lesson-step").forEach((step, index) => {
      step.classList.toggle("active", index === currentColor);
    });
  }
  function nextLessonColor() {
    currentColor = (currentColor + 1) % colors.length;
    showLesson();
    const color = colors[currentColor];
    say(`${color.name}. ${color.example}.`);
  }
  function stopLesson() {
    window.clearInterval(lessonTimer);
    lessonTimer = null;
    playButton.textContent = "▶ Putar pelajaran";
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }
  document.getElementById("lesson-next").addEventListener("click", nextLessonColor);
  playButton.addEventListener("click", () => {
    if (lessonTimer) {
      stopLesson();
      return;
    }
    playButton.textContent = "⏸ Jeda pelajaran";
    const speakCurrent = () => {
      const color = colors[currentColor];
      say(`${color.name}. ${color.example}. ${color.name}, ${color.name}, ${color.name}!`);
    };
    speakCurrent();
    lessonTimer = window.setInterval(() => {
      currentColor = (currentColor + 1) % colors.length;
      showLesson();
      speakCurrent();
    }, 3600);
  });
  showLesson();
}

const mixPage = document.getElementById("mix-page");
if (mixPage) {
  const primaryColors = colors.filter((color) => ["Red", "Blue", "Yellow"].includes(color.name));
  const mixes = {
    "Blue|Red": colors.find((color) => color.name === "Purple"),
    "Blue|Yellow": colors.find((color) => color.name === "Green"),
    "Red|Yellow": colors.find((color) => color.name === "Orange")
  };
  const selected = [];
  const discovered = new Set();
  const options = document.getElementById("paint-options");
  const blobs = [document.getElementById("mix-left"), document.getElementById("mix-right")];
  const resultBlob = document.getElementById("mix-result");
  const mixButton = document.getElementById("mix-button");
  const feedback = document.getElementById("mix-feedback");
  primaryColors.forEach((color) => {
    const button = document.createElement("button");
    button.className = "paint-option";
    button.type = "button";
    button.dataset.color = color.name;
    button.style.setProperty("--paint", color.hex);
    button.style.setProperty("--paint-soft", color.soft);
    button.setAttribute("aria-pressed", "false");
    button.innerHTML = `<span class="paint-chip" aria-hidden="true"></span>${color.name} / ${color.idName}`;
    button.addEventListener("click", () => {
      const existing = selected.findIndex((item) => item.name === color.name);
      if (existing >= 0) selected.splice(existing, 1);
      else if (selected.length < 2) selected.push(color);
      else {
        feedback.textContent = "Pilih dua warna saja.";
        return;
      }
      options.querySelectorAll(".paint-option").forEach((option) => {
        option.setAttribute("aria-pressed", String(selected.some((item) => item.name === option.dataset.color)));
      });
      blobs.forEach((blob, index) => {
        blob.style.background = selected[index] ? selected[index].hex : "#e6e1d8";
        blob.textContent = selected[index] ? selected[index].emoji : "?";
      });
      mixButton.disabled = selected.length !== 2;
      feedback.textContent = selected.length === 2 ? "Siap dicampur! Warna apa yang akan muncul?" : "Pilih satu warna lagi.";
    });
    options.appendChild(button);
  });
  mixButton.addEventListener("click", () => {
    if (selected.length !== 2) return;
    const pair = selected.map((color) => color.name).sort().join("|");
    const result = mixes[pair];
    if (!result) return;
    resultBlob.style.background = result.hex;
    resultBlob.style.color = result.name === "Yellow" ? "#26324a" : "#fff";
    resultBlob.textContent = result.name;
    document.getElementById("mix-caption").textContent = `${selected[0].name} + ${selected[1].name} = ${result.name} / ${result.idName}!`;
    discovered.add(pair);
    feedback.textContent = `Kamu menemukan ${discovered.size} dari 3 campuran warna!`;
    if (discovered.size === 3) {
      completeActivity("mixes", 2);
      encourageMascot("Hebat! Kamu berhasil menemukan semua campuran warna! 🌈");
    }
    say(`${selected[0].name} and ${selected[1].name} make ${result.name}.`);
  });
  document.getElementById("mix-clear").addEventListener("click", () => {
    selected.length = 0;
    options.querySelectorAll(".paint-option").forEach((option) => option.setAttribute("aria-pressed", "false"));
    blobs.forEach((blob) => {
      blob.style.background = "#e6e1d8";
      blob.textContent = "?";
    });
    resultBlob.style.background = "#e6e1d8";
    resultBlob.style.color = "#fff";
    resultBlob.textContent = "?";
    mixButton.disabled = true;
    document.getElementById("mix-caption").textContent = "Pilih dua warna untuk mulai!";
    feedback.textContent = `${discovered.size} dari 3 campuran warna ditemukan.`;
  });
}

const gamePage = document.getElementById("play-page");
if (gamePage) {
  let targetIndex = 0;
  let answered = false;
  const foundGameColors = new Set();
  const gameChoices = document.getElementById("game-choices");
  function updateGameScore() {
    document.getElementById("game-score").textContent = `⭐ ${readProgress().stars}`;
  }
  function newGameRound() {
    answered = false;
    targetIndex = Math.floor(Math.random() * colors.length);
    const target = colors[targetIndex];
    document.getElementById("target-name").textContent = target.name.toUpperCase();
    document.getElementById("target-id-name").textContent = target.idName.toUpperCase();
    document.getElementById("target-dot").style.setProperty("--target", target.hex);
    document.getElementById("game-feedback").textContent = "Pilih gambar yang sesuai dengan warnanya!";
    gameChoices.replaceChildren();
    const otherChoices = shuffle(colors.map((color, index) => ({ color, index })).filter((item) => item.index !== targetIndex)).slice(0, 4);
    shuffle([...otherChoices, { color: target, index: targetIndex }]).forEach(({ color, index }) => {
      const button = document.createElement("button");
      button.className = "game-choice";
      button.type = "button";
      button.dataset.colorId = color.id;
      button.setAttribute("aria-label", `${color.example}, ${color.idExample}`);
      button.innerHTML = `<span class="choice-emoji" aria-hidden="true">${color.emoji}</span><span class="choice-name">${color.example}<br>${color.idExample}</span>`;
      button.addEventListener("click", () => {
        if (answered) return;
        answered = true;
        const correct = index === targetIndex;
        button.classList.add(correct ? "correct" : "incorrect");
        if (correct) {
          awardStars(1);
          updateGameScore();
          foundGameColors.add(color.id);
          document.getElementById("game-feedback").textContent = `Benar! ${color.name} artinya ${color.idName}. 🌟`;
          encourageMascot(`Hebat! Kamu menemukan warna ${color.name} / ${color.idName}!`);
          if (foundGameColors.size === colors.length) {
            completeActivity("guess", 2);
            updateGameScore();
            encourageMascot("Kamu menemukan semua warna! Hebat sekali! 🏆");
          }
        } else {
          document.getElementById("game-feedback").textContent = `Belum tepat. Cari ${target.example} / ${target.idExample}.`;
          encourageMascot("Tidak apa-apa, coba lagi ya! Kamu pasti bisa. 💪");
          gameChoices.querySelectorAll(".game-choice").forEach((choice) => {
            if (choice.dataset.colorId === target.id) choice.classList.add("correct");
          });
        }
        gameChoices.querySelectorAll(".game-choice").forEach((choice) => { choice.disabled = true; });
      });
      gameChoices.appendChild(button);
    });
  }
  updateGameScore();
  document.getElementById("game-next").addEventListener("click", newGameRound);
  newGameRound();

  const colorPalette = document.getElementById("color-palette");
  if (colorPalette) {
    let selectedColor = null;
    const coloringArt = document.querySelector(".coloring-art");
    const coloringFeedback = document.getElementById("coloring-feedback");
    colors.forEach((color) => {
      const button = document.createElement("button");
      button.className = "color-palette-button";
      button.type = "button";
      button.style.setProperty("--palette-color", color.hex);
      button.setAttribute("aria-label", `${color.name}, ${color.idName}`);
      button.setAttribute("aria-pressed", "false");
      button.innerHTML = `<span class="palette-swatch" aria-hidden="true"></span><span>${color.name}<br>${color.idName}</span>`;
      button.addEventListener("click", () => {
        selectedColor = color;
        colorPalette.querySelectorAll(".color-palette-button").forEach((option) => {
          option.setAttribute("aria-pressed", String(option === button));
        });
        coloringFeedback.textContent = `Warna dipilih: ${color.name} / ${color.idName}. Tekan bagian gambar!`;
      });
      colorPalette.appendChild(button);
    });
    coloringArt.addEventListener("click", (event) => {
      const part = event.target.closest("[data-colorable]");
      if (!part) return;
      if (!selectedColor) {
        coloringFeedback.textContent = "Pilih warna terlebih dahulu.";
        return;
      }
      part.setAttribute("fill", selectedColor.hex);
      part.dataset.painted = "true";
      part.setAttribute("aria-label", `${part.dataset.colorable}, ${selectedColor.name} / ${selectedColor.idName}`);
      coloringFeedback.textContent = `${selectedColor.name} / ${selectedColor.idName}! Bagus sekali!`;
      if ([...coloringArt.querySelectorAll("[data-colorable]")].every((shape) => shape.dataset.painted === "true")) {
        completeActivity("coloring", 2);
        encourageMascot("Gambar tamanmu penuh warna! Karya yang indah! 🌷");
        coloringFeedback.textContent = "Semua bagian sudah diwarnai! Tamanmu indah sekali! 🌸";
      }
    });
    coloringArt.addEventListener("keydown", (event) => {
      if ((event.key === "Enter" || event.key === " ") && event.target.matches("[data-colorable]")) {
        event.preventDefault();
        event.target.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      }
    });
  }

  const huntChoices = document.getElementById("hunt-choices");
  if (huntChoices) {
    let huntColor = null;
    let huntAnswered = false;
    const foundHuntColors = new Set();
    function newHuntRound() {
      huntAnswered = false;
      huntColor = colors[Math.floor(Math.random() * colors.length)];
      document.getElementById("hunt-question").textContent =
        `Find ${huntColor.name} / ${huntColor.idName}!`;
      document.getElementById("hunt-progress").textContent = `Ditemukan: ${foundHuntColors.size} / ${colors.length}`;
      document.getElementById("hunt-feedback").textContent = "Pilih satu gambar!";
      huntChoices.replaceChildren();
      const distractors = shuffle(colors.filter((color) => color.id !== huntColor.id)).slice(0, 3);
      shuffle([huntColor, ...distractors]).forEach((color) => {
        const button = document.createElement("button");
        button.className = "hunt-choice";
        button.type = "button";
        button.dataset.colorId = color.id;
        button.setAttribute("aria-label", `${color.example}, ${color.idExample}`);
        button.innerHTML = `<span aria-hidden="true">${color.emoji}</span><strong>${color.example}</strong><span>${color.idExample}</span>`;
        button.addEventListener("click", () => {
          if (huntAnswered) return;
          huntAnswered = true;
          const correct = color.id === huntColor.id;
          button.classList.add(correct ? "correct" : "incorrect");
          if (correct) {
            foundHuntColors.add(color.id);
            awardStars(1);
            document.getElementById("hunt-feedback").textContent = `Benar! ${color.name} artinya ${color.idName}. 🌟`;
            encourageMascot(`Betul! Kamu menemukan ${color.idExample}! 🔎`);
            document.getElementById("hunt-progress").textContent = `Ditemukan: ${foundHuntColors.size} / ${colors.length}`;
            if (foundHuntColors.size === colors.length) {
              completeActivity("hunt", 2);
              encourageMascot("Kamu menemukan semua benda berwarna! Penjelajah hebat! 🔎");
            }
          } else {
            document.getElementById("hunt-feedback").textContent =
              `Coba lagi nanti. Jawabannya ${huntColor.name} / ${huntColor.idName}.`;
            encourageMascot("Belum tepat, tapi kamu sudah mencoba! 🌱");
            huntChoices.querySelectorAll(".hunt-choice").forEach((option) => {
              if (option.dataset.colorId === huntColor.id) option.classList.add("correct");
            });
          }
          huntChoices.querySelectorAll(".hunt-choice").forEach((option) => { option.disabled = true; });
        });
        huntChoices.appendChild(button);
      });
    }
    document.getElementById("hunt-next").addEventListener("click", newHuntRound);
    newHuntRound();
  }

  const memoryBoard = document.getElementById("memory-board");
  const memoryMatches = document.getElementById("memory-matches");
  const memoryMoves = document.getElementById("memory-moves");
  const memoryFeedback = document.getElementById("memory-feedback");
  let openMemoryCards = [];
  let matchedMemoryPairs = new Set();
  let memoryMoveCount = 0;
  let memoryLocked = false;
  let memoryTimer = null;
  function renderMemoryGame() {
    window.clearTimeout(memoryTimer);
    openMemoryCards = [];
    matchedMemoryPairs = new Set();
    memoryMoveCount = 0;
    memoryLocked = false;
    memoryBoard.replaceChildren();
    memoryMatches.textContent = `Pasangan: 0 / ${colors.length}`;
    memoryMoves.textContent = "Langkah: 0";
    memoryFeedback.textContent = "Tekan dua kartu untuk mencari pasangan warna!";
    const cards = colors.flatMap((color, colorIndex) => [
      { color, colorIndex, kind: "color" },
      { color, colorIndex, kind: "object" }
    ]);
    shuffle(cards).forEach((card) => {
      const button = document.createElement("button");
      button.className = "memory-card";
      button.type = "button";
      button.setAttribute("aria-label", "Kartu tertutup");
      button.setAttribute("aria-pressed", "false");
      button.dataset.colorIndex = String(card.colorIndex);
      button.dataset.kind = card.kind;
      const back = document.createElement("span");
      back.className = "memory-card-back";
      back.setAttribute("aria-hidden", "true");
      back.textContent = "🌈";
      const front = document.createElement("span");
      front.className = "memory-card-front";
      front.hidden = true;
      if (card.kind === "color") {
        const swatch = document.createElement("span");
        swatch.className = "memory-swatch";
        swatch.style.setProperty("--memory-color", card.color.hex);
        swatch.setAttribute("aria-hidden", "true");
        const name = document.createElement("span");
        name.className = "memory-label";
        name.textContent = `${card.color.name} / ${card.color.idName}`;
        front.append(swatch, name);
      } else {
        const emoji = document.createElement("span");
        emoji.className = "memory-emoji";
        emoji.setAttribute("aria-hidden", "true");
        emoji.textContent = card.color.emoji;
        const example = document.createElement("span");
        example.className = "memory-label";
        example.textContent = `${card.color.example} · ${card.color.idExample}`;
        front.append(emoji, example);
      }
      button.append(back, front);
      button.addEventListener("click", () => {
        if (memoryLocked || button.disabled || openMemoryCards.some((item) => item.button === button)) return;
        button.classList.add("flipped");
        button.setAttribute("aria-pressed", "true");
        button.setAttribute("aria-label", card.kind === "color"
          ? `${card.color.name}, ${card.color.idName}`
          : `${card.color.example}, ${card.color.idExample}`);
        back.hidden = true;
        front.hidden = false;
        openMemoryCards.push({ button, card });
        if (openMemoryCards.length !== 2) return;
        memoryMoveCount += 1;
        memoryMoves.textContent = `Langkah: ${memoryMoveCount}`;
        const [first, second] = openMemoryCards;
        if (first.card.colorIndex === second.card.colorIndex) {
          matchedMemoryPairs.add(first.card.colorIndex);
          openMemoryCards.forEach(({ button: matchedButton }) => {
            matchedButton.classList.add("matched");
            matchedButton.disabled = true;
          });
          memoryMatches.textContent = `Pasangan: ${matchedMemoryPairs.size} / ${colors.length}`;
          memoryFeedback.textContent = matchedMemoryPairs.size === colors.length
            ? "Hebat! Semua pasangan warna ditemukan! 🎉"
            : `Cocok! ${first.card.color.name} / ${first.card.color.idName} — ${first.card.color.example}!`;
          if (matchedMemoryPairs.size === colors.length) {
            completeActivity("memory", 2);
            encourageMascot("Kamu berhasil mengingat semua pasangan! 🌟");
          }
          say(`${first.card.color.name}. ${first.card.color.example}.`);
          openMemoryCards = [];
        } else {
          memoryLocked = true;
          memoryFeedback.textContent = "Belum cocok. Ingat posisi kartunya, ya!";
          memoryTimer = window.setTimeout(() => {
            openMemoryCards.forEach(({ button: mismatchedButton }) => {
              mismatchedButton.classList.remove("flipped");
              mismatchedButton.setAttribute("aria-pressed", "false");
              mismatchedButton.setAttribute("aria-label", "Kartu tertutup");
              mismatchedButton.querySelector(".memory-card-back").hidden = false;
              mismatchedButton.querySelector(".memory-card-front").hidden = true;
            });
            openMemoryCards = [];
            memoryLocked = false;
          }, 900);
        }
      });
      memoryBoard.appendChild(button);
    });
  }
  document.getElementById("memory-reset").addEventListener("click", renderMemoryGame);
  renderMemoryGame();

  const questions = [
    {
      text: "What color is a banana?",
      textId: "Pisang berwarna apa?",
      picture: "🍌",
      pictureLabel: "banana / pisang",
      optionIds: ["red", "yellow", "green"],
      answer: "yellow"
    },
    {
      text: "What color is the sky on a sunny day?",
      textId: "Apa warna langit saat cerah?",
      picture: "🌤️",
      pictureLabel: "sunny sky / langit cerah",
      optionIds: ["blue", "purple", "black"],
      answer: "blue"
    },
    {
      text: "What color is a leaf?",
      textId: "Apa warna daun?",
      picture: "🍃",
      pictureLabel: "leaf / daun",
      optionIds: ["green", "orange", "white"],
      answer: "green"
    },
    {
      text: "What color is an apple?",
      textId: "Apa warna apel ini?",
      picture: "🍎",
      pictureLabel: "apple / apel",
      optionIds: ["red", "yellow", "blue"],
      answer: "red"
    },
    {
      text: "What color is an orange fruit?",
      textId: "Apa warna buah jeruk?",
      picture: "🍊",
      pictureLabel: "orange / jeruk",
      optionIds: ["orange", "red", "green"],
      answer: "orange"
    },
    {
      text: "What color are grapes?",
      textId: "Apa warna buah anggur?",
      picture: "🍇",
      pictureLabel: "grapes / anggur",
      optionIds: ["purple", "yellow", "white"],
      answer: "purple"
    },
    {
      text: "What color is a cat?",
      textId: "Apa warna kucing ini?",
      picture: "🐈‍⬛",
      pictureLabel: "cat / kucing",
      optionIds: ["black", "orange", "blue"],
      answer: "black"
    },
    {
      text: "What color is milk?",
      textId: "Apa warna susu?",
      picture: "🥛",
      pictureLabel: "milk / susu",
      optionIds: ["white", "green", "purple"],
      answer: "white"
    }
  ];
  questions.forEach((question, index) => {
    const optionIds = question.optionIds;
    if (new Set(optionIds).size !== optionIds.length || !optionIds.includes(question.answer)) {
      throw new Error(`Invalid answer options for quiz question ${index + 1}.`);
    }
    optionIds.forEach((id) => {
      if (!colors.some((color) => color.id === id)) {
        throw new Error(`Unknown color in quiz question ${index + 1}: ${id}.`);
      }
    });
  });
  const quizPanel = document.getElementById("quiz-panel");
  let questionIndex = 0;
  let quizScore = 0;
  let quizAnswered = false;
  function renderQuestion() {
    quizAnswered = false;
    const question = questions[questionIndex];
    quizPanel.innerHTML = `<div class="quiz-top"><h2>Siap, bintang warna?</h2><span class="progress-pill">Soal ${questionIndex + 1} / ${questions.length}</span></div><p class="quiz-question">${question.text}<span class="quiz-question-id">${question.textId}</span></p><div class="quiz-picture-prompt"><span class="quiz-prompt-picture" role="img" aria-label="${question.pictureLabel}">${question.picture}</span><button class="quiz-speak" type="button" aria-label="Dengarkan pertanyaan">🔊</button></div><div class="quiz-options"></div><div class="quiz-bottom"><span class="quiz-feedback" aria-live="polite"></span><button class="button quiz-next" type="button" disabled>${questionIndex === questions.length - 1 ? "Lihat nilainya →" : "Soal berikutnya →"}</button></div>`;
    const options = quizPanel.querySelector(".quiz-options");
    shuffle(question.optionIds.map((id) => colors.find((color) => color.id === id))).forEach((option) => {
      if (!option) throw new Error(`Missing color option in quiz question ${questionIndex + 1}.`);
      const button = document.createElement("button");
      button.className = "quiz-option";
      button.type = "button";
      button.setAttribute("aria-label", `${option.name}, ${option.idName}`);
      button.dataset.answer = option.id;
      button.innerHTML = `<span class="quiz-color-picture" style="--quiz-color:${option.hex}" aria-hidden="true"></span><span class="quiz-option-label">${option.name}<br>${option.idName}</span>`;
      options.appendChild(button);
    });
  }
  function showQuizResult() {
    const finalScore = Math.round((quizScore / questions.length) * 100);
    completeActivity("quiz", 2);
    updateProgress((progress) => {
      progress.quizCompleted = true;
      progress.bestQuizScore = Math.max(progress.bestQuizScore, quizScore);
    });
    quizPanel.innerHTML = `<div class="quiz-result"><div class="result-emoji" aria-hidden="true">${quizScore >= questions.length - 1 ? "🏆" : "🌟"}</div><h3>${quizScore >= questions.length - 1 ? "Hebat sekali!" : "Kerja bagus, bintang warna!"}</h3><p class="quiz-score-label">Nilaimu</p><div class="quiz-score">${finalScore}<span> / 100</span></div><p>Kamu menjawab ${quizScore} dari ${questions.length} soal dengan benar.</p><p>Nilai terbaik: ${readProgress().bestQuizScore} / ${questions.length}</p><button class="button" type="button" data-action="retry">Ulangi kuis ↻</button></div>`;
  }
  quizPanel.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button || !quizPanel.contains(button)) return;
    if (button.classList.contains("quiz-speak")) {
      say(questions[questionIndex].text);
      return;
    }
    if (button.dataset.action === "retry") {
      questionIndex = 0;
      quizScore = 0;
      renderQuestion();
      return;
    }
    if (button.classList.contains("quiz-option") && !quizAnswered) {
      quizAnswered = true;
      const question = questions[questionIndex];
      const correct = button.dataset.answer === question.answer;
      const correctOption = colors.find((option) => option.id === question.answer);
      if (!correctOption) throw new Error(`Missing correct answer for quiz question ${questionIndex + 1}.`);
      if (correct) {
        quizScore += 1;
        awardStars(1);
      }
      button.classList.add(correct ? "correct" : "incorrect");
      quizPanel.querySelectorAll(".quiz-option").forEach((option) => {
        option.disabled = true;
        if (option.dataset.answer === question.answer) option.classList.add("correct");
      });
      quizPanel.querySelector(".quiz-feedback").textContent = correct
        ? "Benar! Hebat! / That's right! ⭐"
        : `Belum tepat. Jawabannya ${correctOption.name} / ${correctOption.idName}.`;
      encourageMascot(correct
        ? "Jawabanmu benar! Terus kumpulkan bintang! ⭐"
        : "Ayo terus mencoba, setiap soal membuatmu makin pintar! 🌱");
      quizPanel.querySelector(".quiz-next").disabled = false;
      return;
    }
    if (button.classList.contains("quiz-next") && quizAnswered) {
      if (questionIndex < questions.length - 1) {
        questionIndex += 1;
        renderQuestion();
      } else {
        showQuizResult();
      }
    }
  });
  renderQuestion();
}

const matchingPage = document.getElementById("matching-page");
if (matchingPage) {
  const colorWords = document.getElementById("match-colors");
  const objects = document.getElementById("match-objects");
  const matched = new Set();
  let selectedIndex = null;
  function renderMatching() {
    selectedIndex = null;
    matched.clear();
    colorWords.replaceChildren();
    objects.replaceChildren();
    document.getElementById("matching-count").textContent = `Pasangan: 0 / ${colors.length}`;
    document.getElementById("matching-feedback").textContent = "Pilih satu nama warna!";
    colors.forEach((color, index) => {
      const button = document.createElement("button");
      button.className = "match-item color-word";
      button.type = "button";
      button.textContent = `${color.name} / ${color.idName}`;
      button.style.setProperty("--match-color", color.hex);
      button.addEventListener("click", () => {
        if (matched.has(index)) {
          document.getElementById("matching-feedback").textContent = "Warna ini sudah cocok. Pilih warna lain!";
          return;
        }
        selectedIndex = index;
        colorWords.querySelectorAll(".match-item").forEach((item, itemIndex) => {
          item.classList.toggle("selected", itemIndex === selectedIndex);
          item.classList.remove("mismatch");
        });
        objects.querySelectorAll(".match-item").forEach((item) => item.classList.remove("mismatch"));
        document.getElementById("matching-feedback").textContent = `Cari benda berwarna ${color.name} / ${color.idName}!`;
      });
      colorWords.appendChild(button);
    });
    shuffle(colors.map((color, index) => ({ color, index }))).forEach(({ color, index }) => {
      const button = document.createElement("button");
      button.className = "match-item object-word";
      button.type = "button";
      button.dataset.colorId = color.id;
      button.setAttribute("aria-label", `${color.example}, ${color.idExample}`);
      button.innerHTML = `<span class="match-emoji" aria-hidden="true">${color.emoji}</span><span>${color.example}<br>${color.idExample}</span>`;
      button.addEventListener("click", () => {
        if (matched.has(index)) return;
        if (selectedIndex === null) {
          document.getElementById("matching-feedback").textContent = "Pilih nama warna terlebih dahulu!";
          return;
        }
        if (selectedIndex !== index) {
          colorWords.children[selectedIndex].classList.add("mismatch");
          button.classList.add("mismatch");
          document.getElementById("matching-feedback").textContent = "Belum cocok. Coba gambar yang lain!";
          return;
        }
        colorWords.querySelectorAll(".match-item").forEach((item) => item.classList.remove("mismatch"));
        objects.querySelectorAll(".match-item").forEach((item) => item.classList.remove("mismatch"));
        matched.add(index);
        colorWords.children[index].classList.remove("selected");
        colorWords.children[index].classList.add("matched");
        colorWords.children[index].disabled = true;
        button.classList.add("matched");
        button.disabled = true;
        selectedIndex = null;
        document.getElementById("matching-count").textContent = `Pasangan: ${matched.size} / ${colors.length}`;
        document.getElementById("matching-feedback").textContent = matched.size === colors.length
          ? "Hebat! Semua warna sudah cocok!"
          : `Benar! ${color.name} / ${color.idName} cocok dengan ${color.idExample}.`;
        if (matched.size === colors.length) {
          completeActivity("matching", 2);
          encourageMascot("Semua warna sudah cocok! Kamu luar biasa! 🌟");
        }
        say(`${color.name}. ${color.example}.`);
      });
      objects.appendChild(button);
    });
  }
  document.getElementById("matching-reset").addEventListener("click", renderMatching);
  renderMatching();
}

const achievementPage = document.getElementById("achievement-page");
if (achievementPage) {
  const progress = readProgress();
  const unlocked = colors.every((color) => progress.learnedColors.includes(color.id)) && progress.quizCompleted;
  const checklist = document.getElementById("achievement-checklist");
  colors.forEach((color) => {
    const learned = progress.learnedColors.includes(color.id);
    const item = document.createElement("li");
    item.className = learned ? "achievement-done" : "";
    item.innerHTML = `<span class="achievement-color" style="--swatch:${color.hex}" aria-hidden="true">${color.emoji}</span><span>${color.name} / ${color.idName}</span><span class="achievement-check" aria-label="${learned ? "Selesai" : "Belum selesai"}">${learned ? "✓" : "○"}</span>`;
    checklist.appendChild(item);
  });
  const quizItem = document.createElement("li");
  quizItem.className = progress.quizCompleted ? "achievement-done" : "";
  quizItem.innerHTML = `<span class="achievement-color quiz-achievement-color" aria-hidden="true">🧠</span><span>Kuis warna / Color quiz</span><span class="achievement-check" aria-label="${progress.quizCompleted ? "Selesai" : "Belum selesai"}">${progress.quizCompleted ? "✓" : "○"}</span>`;
  checklist.appendChild(quizItem);
  const completedSteps = progress.learnedColors.filter((id) => colors.some((color) => color.id === id)).length
    + Number(progress.quizCompleted);
  document.getElementById("achievement-progress-bar").style.width = `${Math.round((completedSteps / (colors.length + 1)) * 100)}%`;
  document.getElementById("achievement-status").textContent =
    `${completedSteps} dari ${colors.length + 1} langkah selesai · Nilai terbaik kuis: ${progress.bestQuizScore} / ${colors.length}`;
  document.getElementById("certificate-locked").hidden = unlocked;
  document.getElementById("certificate").hidden = !unlocked;
  document.getElementById("print-certificate").disabled = !unlocked;
  if (unlocked) {
    document.getElementById("certificate-date").textContent =
      `Diperoleh pada ${new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}`;
    encourageMascot("Sertifikatmu terbuka! Kamu hebat sekali! 🏆");
  }
  const childName = document.getElementById("child-name");
  const certificateName = document.getElementById("certificate-name");
  childName.value = progress.childName;
  certificateName.textContent = progress.childName.trim() || "Penjelajah Warna Kecil";
  childName.addEventListener("input", () => {
    certificateName.textContent = childName.value.trim() || "Penjelajah Warna Kecil";
    updateProgress((currentProgress) => {
      currentProgress.childName = childName.value.slice(0, 40);
    });
  });
  document.getElementById("print-certificate").addEventListener("click", () => {
    if (!unlocked) throw new Error("Complete all eight color lessons and the quiz before printing.");
    window.print();
  });
}
