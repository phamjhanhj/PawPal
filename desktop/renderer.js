const pet = document.querySelector('#pet');
const sprite = document.querySelector('#sprite');
const bubble = document.querySelector('#bubble');
const FRAME = 64;
const frames = { idle: [0], walk: [1, 2, 3, 4], sleep: [5], happy: [6, 7] };
const lines = ['Bông đây nè!', 'Chào bạn nha!', 'Meo~ nhớ nghỉ một chút nhé!'];

let screen = window.pawpal.screen();
let x = screen.x + 20;
let y = screen.y + screen.height - screen.petSize - 8;
let direction = 1;
let state = 'walk';
let frameIndex = 0;
let frameClock = 0;
let last = 0;
let bubbleTimer;
let paused = false;
let dragging = false;
let movedDuringDrag = false;
let dragOffset = { x: 0, y: 0 };

function setState(next) {
  state = next;
  frameIndex = 0;
  sprite.style.transform = `translateX(-${frames[state][0] * FRAME}px)`;
  document.querySelector('#sprite-window').style.transform = `scaleX(${direction})`;
}

function speak(message) {
  bubble.textContent = message;
  bubble.classList.add('visible');
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => bubble.classList.remove('visible'), 2400);
}

function setPosition(nextX, nextY) {
  x = Math.max(screen.x, Math.min(nextX, screen.x + screen.width - screen.petSize));
  y = Math.max(screen.y, Math.min(nextY, screen.y + screen.height - screen.petSize));
  window.pawpal.move(x, y);
}

function tick(now) {
  const elapsed = last ? Math.min(now - last, 48) : 0;
  last = now;
  if (!paused && !dragging && state === 'walk') {
    setPosition(x + direction * elapsed * 0.105, y);
    if (x <= screen.x || x >= screen.x + screen.width - screen.petSize) {
      direction *= -1;
      document.querySelector('#sprite-window').style.transform = `scaleX(${direction})`;
    }
    frameClock += elapsed;
    if (frameClock > 145) {
      frameClock = 0;
      frameIndex = (frameIndex + 1) % frames[state].length;
      sprite.style.transform = `translateX(-${frames[state][frameIndex] * FRAME}px)`;
    }
  }
  requestAnimationFrame(tick);
}

pet.addEventListener('pointerdown', (event) => {
  if (event.button !== 0) return;
  dragging = true;
  movedDuringDrag = false;
  pet.classList.add('dragging');
  dragOffset = { x: event.screenX - x, y: event.screenY - y };
  pet.setPointerCapture(event.pointerId);
  event.preventDefault();
});

pet.addEventListener('pointermove', (event) => {
  if (dragging) {
    if (Math.hypot(event.screenX - dragOffset.x - x, event.screenY - dragOffset.y - y) > 3) movedDuringDrag = true;
    setPosition(event.screenX - dragOffset.x, event.screenY - dragOffset.y);
  }
});

pet.addEventListener('pointerup', () => {
  if (!dragging) return;
  dragging = false;
  pet.classList.remove('dragging');
  setState('walk');
});

pet.addEventListener('click', () => {
  if (movedDuringDrag) { movedDuringDrag = false; return; }
  setState('happy');
  speak(lines[Math.floor(Math.random() * lines.length)]);
  setTimeout(() => { if (!dragging) setState(paused ? 'sleep' : 'walk'); }, 1250);
});

pet.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  paused = !paused;
  setState(paused ? 'sleep' : 'walk');
  speak(paused ? 'Bông nghỉ một lát nhé.' : 'Bông chạy tiếp đây!');
});

window.pawpal.onPause((nextPaused) => {
  paused = nextPaused;
  setState(paused ? 'sleep' : 'walk');
});
window.pawpal.onScreenChanged((nextScreen) => {
  screen = nextScreen;
  setPosition(Math.min(x, screen.x + screen.width - screen.petSize), Math.min(y, screen.y + screen.height - screen.petSize));
});

setState('walk');
requestAnimationFrame(tick);
setTimeout(() => speak('Bông chạy cùng bạn nè!'), 900);
