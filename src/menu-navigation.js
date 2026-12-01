const directions = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

export function moveMenuFocus(key, room) {
  const current = document.activeElement;
  if (current?.matches('input, select, textarea, [contenteditable]')) return false;
  if (current?.matches('.menu-detail-scroll') && (key === 'ArrowUp' || key === 'ArrowDown')) {
    const atEdge = key === 'ArrowUp' ? current.scrollTop === 0
      : current.scrollTop + current.clientHeight >= current.scrollHeight - 1;
    if (!atEdge) return false;
  }

  const controls = [...room.querySelectorAll('button:not(:disabled), input:not(:disabled), [tabindex="0"]')]
    .filter(element => element.getClientRects().length && !element.closest('[inert]'));
  if (!controls.length) return false;
  if (!controls.includes(current)) {
    controls[0].focus();
    return true;
  }

  const [horizontal, vertical] = directions[key];
  const origin = current.getBoundingClientRect();
  let destination;
  let nearest = Infinity;
  for (const control of controls) {
    if (control === current) continue;
    const box = control.getBoundingClientRect();
    const dx = (box.left + box.right - origin.left - origin.right) / 2;
    const dy = (box.top + box.bottom - origin.top - origin.bottom) / 2;
    const forward = horizontal * dx + vertical * dy;
    if (forward < 4) continue;
    const sideways = Math.abs(horizontal * dy - vertical * dx);
    const distance = forward + 3 * sideways;
    if (distance < nearest) {
      destination = control;
      nearest = distance;
    }
  }
  destination?.focus();
  return true;
}
