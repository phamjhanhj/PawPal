import widgetCss from './content.css?inline';

const HOST_ID = 'pawpal-extension-root';

if (!document.getElementById(HOST_ID) && document.documentElement) {
  const host = document.createElement('div');
  host.id = HOST_ID;
  host.setAttribute('aria-label', 'PawPal');

  const shadow = host.attachShadow({ mode: 'closed' });
  const style = document.createElement('style');
  style.textContent = widgetCss;

  const widget = document.createElement('section');
  widget.className = 'pawpal-widget';
  widget.setAttribute('aria-label', 'Thú cưng ảo Bông');
  widget.innerHTML = `
    <div class="pawpal-card">
      <button class="pawpal-drag-handle" type="button" aria-label="Kéo để di chuyển Bông">
        <span class="pawpal-avatar" aria-hidden="true">🐾</span>
        <span class="pawpal-copy">
          <strong>Bông</strong>
          <span>Mình ở đây nè!</span>
        </span>
      </button>
      <button class="pawpal-toggle" type="button" aria-label="Thu gọn Bông" aria-expanded="true">−</button>
    </div>
  `;

  shadow.append(style, widget);
  document.documentElement.append(host);

  const dragHandle = widget.querySelector<HTMLButtonElement>('.pawpal-drag-handle');
  const toggle = widget.querySelector<HTMLButtonElement>('.pawpal-toggle');
  let isDragging = false;
  let pointerOffsetX = 0;
  let pointerOffsetY = 0;

  dragHandle?.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;

    const bounds = widget.getBoundingClientRect();
    isDragging = true;
    pointerOffsetX = event.clientX - bounds.left;
    pointerOffsetY = event.clientY - bounds.top;
    widget.style.left = `${bounds.left}px`;
    widget.style.top = `${bounds.top}px`;
    widget.style.right = 'auto';
    widget.style.bottom = 'auto';
    widget.classList.add('is-dragging');
    dragHandle.setPointerCapture(event.pointerId);
    event.preventDefault();
  });

  dragHandle?.addEventListener('pointermove', (event) => {
    if (!isDragging) return;

    const maxLeft = Math.max(8, window.innerWidth - widget.offsetWidth - 8);
    const maxTop = Math.max(8, window.innerHeight - widget.offsetHeight - 8);
    const left = Math.min(maxLeft, Math.max(8, event.clientX - pointerOffsetX));
    const top = Math.min(maxTop, Math.max(8, event.clientY - pointerOffsetY));
    widget.style.left = `${left}px`;
    widget.style.top = `${top}px`;
  });

  const stopDragging = () => {
    isDragging = false;
    widget.classList.remove('is-dragging');
  };

  dragHandle?.addEventListener('pointerup', stopDragging);
  dragHandle?.addEventListener('pointercancel', stopDragging);

  toggle?.addEventListener('click', () => {
    const collapsed = widget.classList.toggle('is-collapsed');
    toggle.setAttribute('aria-label', collapsed ? 'Mở rộng Bông' : 'Thu gọn Bông');
    toggle.setAttribute('aria-expanded', String(!collapsed));
    toggle.textContent = collapsed ? '+' : '−';
  });
}
