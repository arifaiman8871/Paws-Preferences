const TOTAL_CATS = 10;
const catImages = [];
let currentIndex = 0;
let isDragging = false;
let startX = 0;
let currentX = 0;
let currentCard = null;
let allRecords = [];

// Generate cat URLs (match 550x520 card size)
for (let i = 0; i < TOTAL_CATS; i++) {
  catImages.push({
    id: `cat-${i}`,
    url: `https://cataas.com/cat?width=550&height=520&${i}`
  });
}

function loadNextCat() {
  const loadingIndicator = document.getElementById("loadingIndicator");
  const buttonContainer = document.getElementById("buttonContainer");
  const counter = document.getElementById("counter");

  if (currentIndex >= catImages.length) {
    showResults();
    return;
  }

  loadingIndicator.style.display = "none";
  buttonContainer.style.display = "flex";

  const cardContainer = document.getElementById("cardContainer");
  const existingCard = cardContainer.querySelector(".cat-card");
  if (existingCard) existingCard.remove();

  const card = document.createElement("div");
  card.className = "cat-card";
  card.innerHTML = `
    <img src="${catImages[currentIndex].url}" class="cat-image">
    <div class="swipe-indicator like">LIKE</div>
    <div class="swipe-indicator dislike">NOPE</div>
  `;

  cardContainer.appendChild(card);
  currentCard = card;

  setupCardInteractions(card);

  counter.textContent = `${currentIndex + 1} / ${catImages.length}`;
}

function setupCardInteractions(card) {
  let startY = 0;

  const start = (e) => {
    isDragging = true;
    const touch = e.type.includes("touch") ? e.touches[0] : e;
    startX = touch.clientX;
    startY = touch.clientY;
    currentX = 0;

    card.classList.add("swiping");
    card.style.transition = "";
  };

  const move = (e) => {
    if (!isDragging) return;
    e.preventDefault();

    const touch = e.type.includes("touch") ? e.touches[0] : e;
    currentX = touch.clientX - startX;

    const rotation = currentX / 15;
    card.style.transform = `translateX(${currentX}px) rotate(${rotation}deg)`;

    const likeInd = card.querySelector(".swipe-indicator.like");
    const nopeInd = card.querySelector(".swipe-indicator.dislike");

    if (currentX > 40) {
      likeInd.classList.add("visible");
      nopeInd.classList.remove("visible");
    } else if (currentX < -40) {
      nopeInd.classList.add("visible");
      likeInd.classList.remove("visible");
    } else {
      likeInd.classList.remove("visible");
      nopeInd.classList.remove("visible");
    }
  };

  const end = () => {
    if (!isDragging) return;
    isDragging = false;
    card.classList.remove("swiping");

    if (currentX > 120) swipeCard(true);
    else if (currentX < -120) swipeCard(false);
    else {
      card.style.transition = "transform 0.2s";
      card.style.transform = "translateX(0)";
      card.querySelector(".like").classList.remove("visible");
      card.querySelector(".dislike").classList.remove("visible");
    }
  };

  card.addEventListener("mousedown", start);
  card.addEventListener("touchstart", start, { passive: false });
  document.addEventListener("mousemove", move);
  document.addEventListener("touchmove", move, { passive: false });
  document.addEventListener("mouseup", end);
  document.addEventListener("touchend", end);
}

function swipeCard(liked) {
  if (!currentCard) return;

  currentCard.classList.add(liked ? "swiped-right" : "swiped-left");

  allRecords.push({ ...catImages[currentIndex], liked });

  currentIndex++;

  setTimeout(loadNextCat, 400);
}

function showResults() {
  document.getElementById("swipeView").style.display = "none";
  const resultsView = document.getElementById("resultsView");
  resultsView.style.display = "flex";

  const likedCats = allRecords.filter((r) => r.liked);

  document.getElementById("resultsStats").textContent =
    `You liked ${likedCats.length} out of ${allRecords.length} cats! 😻`;

  const grid = document.getElementById("likedCatsGrid");
  grid.innerHTML = "";

  likedCats.forEach((cat) => {
    const item = document.createElement("div");
    item.className = "liked-cat-item";
    item.innerHTML = `<img src="${cat.url}" class="liked-cat-image">`;
    grid.appendChild(item);
  });
}

function restartApp() {
  currentIndex = 0;
  allRecords = [];

  document.getElementById("resultsView").style.display = "none";
  document.getElementById("swipeView").style.display = "block";

  document.getElementById("loadingIndicator").style.display = "block";

  loadNextCat();
}

document.getElementById("likeBtn").addEventListener("click", () => swipeCard(true));
document.getElementById("dislikeBtn").addEventListener("click", () => swipeCard(false));
document.getElementById("restartBtn").addEventListener("click", restartApp);

loadNextCat();
