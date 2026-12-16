import petSpriteSheet from './pet-sprite.svg?raw';

const HOST_ID = 'pawpal-extension-root';
const CAT_WIDTH = 76;
const CAT_HEIGHT = 96;
const EDGE_GAP = 10;
const SVG_NS = 'http://www.w3.org/2000/svg';
const spriteMarkup = petSpriteSheet
  .slice(petSpriteSheet.indexOf('<g'), petSpriteSheet.lastIndexOf('</svg>'))
  .trim();

type PetState = 'idle' | 'walking' | 'sleeping' | 'happy';

const STATE_FRAMES: Record<PetState, readonly number[]> = {
  idle: [0],
  walking: [1, 2, 3, 4],
  sleeping: [5],
  happy: [6, 7],
};

const STATE_LABELS: Record<PetState, string> = {
  idle: 'đang nghỉ ngơi',
  walking: 'đang chạy',
  sleeping: 'đang ngủ',
  happy: 'đang vui mừng',
};

if (!document.getElementById(HOST_ID) && document.documentElement) {
  const host = document.createElement('div');
  host.id = HOST_ID;
  host.setAttribute('aria-label', 'PawPal');
  Object.assign(host.style, {
    all: 'initial',
    position: 'fixed',
    inset: '0',
    zIndex: '2147483647',
    pointerEvents: 'none',
  });

  const shadow = host.attachShadow({ mode: 'closed' });
  const cat = document.createElement('button');
  cat.type = 'button';
  cat.setAttribute('aria-label', 'Bông đang nghỉ ngơi');
  const name = document.createElement('span');
  name.textContent = 'Bông';
  name.setAttribute('aria-hidden', 'true');
  const catSprite = document.createElementNS(SVG_NS, 'svg');
  catSprite.setAttribute('viewBox', '0 0 64 64');
  catSprite.setAttribute('aria-hidden', 'true');
  catSprite.innerHTML = spriteMarkup;
  cat.append(name, catSprite);

  Object.assign(cat.style, {
    all: 'initial',
    position: 'absolute',
    left: `${EDGE_GAP}px`,
    bottom: `${EDGE_GAP}px`,
    width: `${CAT_WIDTH}px`,
    height: `${CAT_HEIGHT}px`,
    padding: '0',
    border: '0',
    background: 'transparent',
    pointerEvents: 'auto',
    cursor: 'grab',
    touchAction: 'none',
    userSelect: 'none',
    WebkitTapHighlightColor: 'transparent',
  });
  Object.assign(name.style, {
    position: 'absolute',
    top: '0',
    left: '50%',
    transform: 'translateX(-50%)',
    padding: '4px 9px',
    border: '1px solid #f3d6c0',
    borderRadius: '999px',
    background: '#fffaf5',
    boxShadow: '0 3px 10px rgb(62 38 22 / 14%)',
    color: '#70432b',
    font: '600 12px/1.2 system-ui, sans-serif',
    whiteSpace: 'nowrap',
  });
  Object.assign(catSprite.style, {
    position: 'absolute',
    left: '6px',
    bottom: '0',
    width: '64px',
    height: '64px',
    overflow: 'visible',
    filter: 'drop-shadow(0 3px 3px rgb(62 38 22 / 20%))',
    pointerEvents: 'none',
  });

  shadow.append(cat);
  document.documentElement.append(host);

  let state: PetState = 'idle';
  let frameIndex = 0;
  let frameTimer = 0;
  let stateTimer = 0;
  let previewTimer = 0;
  let x = EDGE_GAP;
  let y = Math.max(EDGE_GAP, window.innerHeight - CAT_HEIGHT - EDGE_GAP);
  let direction = 1;
  let lastFrameTime = 0;
  let isDragging = false;
  let movedDuringDrag = false;
  let suppressNextClick = false;
  let pointerOffsetX = 0;
  let pointerOffsetY = 0;

  const setSpriteFrame = (frame: number) => {
    catSprite.setAttribute('viewBox', `${frame * 64} 0 64 64`);
  };

  const setPetState = (nextState: PetState) => {
    window.clearInterval(frameTimer);
    state = nextState;
    cat.setAttribute('aria-label', `Bông ${STATE_LABELS[nextState]}`);
    frameIndex = 0;
    setSpriteFrame(STATE_FRAMES[nextState][0]);

    const frames = STATE_FRAMES[nextState];
    if (frames.length > 1) {
      frameTimer = window.setInterval(() => {
        frameIndex = (frameIndex + 1) % frames.length;
        setSpriteFrame(frames[frameIndex]);
      }, 150);
    }
  };

  const stopPreview = () => window.clearTimeout(previewTimer);

  const showStatePreview = (index = 0) => {
    const preview: readonly [PetState, number][] = [
      ['idle', 650],
      ['walking', 1700],
      ['happy', 1100],
      ['sleeping', 1400],
      ['walking', 0],
    ];
    const step = preview[index];
    if (!step) return;

    const [nextState, duration] = step;
    setPetState(nextState);
    if (duration > 0) {
      previewTimer = window.setTimeout(() => showStatePreview(index + 1), duration);
    }
  };

  const maxX = () => Math.max(EDGE_GAP, window.innerWidth - CAT_WIDTH - EDGE_GAP);
  const maxY = () => Math.max(EDGE_GAP, window.innerHeight - CAT_HEIGHT - EDGE_GAP);

  const animate = (now: number) => {
    if (lastFrameTime && state === 'walking' && !isDragging) {
      const elapsed = Math.min(now - lastFrameTime, 40) / 1000;
      x += direction * 115 * elapsed;

      if (x >= maxX()) {
        x = maxX();
        direction = -1;
      } else if (x <= EDGE_GAP) {
        x = EDGE_GAP;
        direction = 1;
      }

      cat.style.left = `${x}px`;
      catSprite.style.transform = `scaleX(${direction})`;
    }

    lastFrameTime = now;
    window.requestAnimationFrame(animate);
  };
  window.requestAnimationFrame(animate);

  cat.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;

    stopPreview();
    window.clearTimeout(stateTimer);
    movedDuringDrag = false;
    suppressNextClick = false;
    isDragging = true;
    const bounds = cat.getBoundingClientRect();
    x = bounds.left;
    y = bounds.top;
    cat.style.top = `${y}px`;
    cat.style.bottom = 'auto';
    pointerOffsetX = event.clientX - x;
    pointerOffsetY = event.clientY - y;
    cat.style.cursor = 'grabbing';
    setPetState('walking');
    cat.setPointerCapture(event.pointerId);
    event.preventDefault();
  });

  cat.addEventListener('pointermove', (event) => {
    if (!isDragging) return;

    const nextX = Math.min(maxX(), Math.max(EDGE_GAP, event.clientX - pointerOffsetX));
    const nextY = Math.min(maxY(), Math.max(EDGE_GAP, event.clientY - pointerOffsetY));
    if (Math.hypot(nextX - x, nextY - y) > 3) movedDuringDrag = true;
    x = nextX;
    y = nextY;
    cat.style.left = `${x}px`;
    cat.style.top = `${y}px`;
  });

  const stopDragging = () => {
    if (!isDragging) return;
    isDragging = false;
    cat.style.cursor = 'grab';
    if (movedDuringDrag) suppressNextClick = true;
  };

  cat.addEventListener('pointerup', stopDragging);
  cat.addEventListener('pointercancel', stopDragging);
  cat.addEventListener('click', () => {
    if (suppressNextClick) {
      suppressNextClick = false;
      return;
    }

    stopPreview();
    window.clearTimeout(stateTimer);
    setPetState('happy');
    stateTimer = window.setTimeout(() => setPetState('walking'), 1800);
  });

  cat.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      stopPreview();
      window.clearTimeout(stateTimer);
      setPetState('happy');
      stateTimer = window.setTimeout(() => setPetState('walking'), 1800);
    }
  });

  window.addEventListener('resize', () => {
    x = Math.min(x, maxX());
    y = Math.min(y, maxY());
    cat.style.left = `${x}px`;
    if (cat.style.top !== '') cat.style.top = `${y}px`;
  });

  previewTimer = window.setTimeout(() => showStatePreview(), 900);
}
