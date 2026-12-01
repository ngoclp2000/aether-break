const dialogs = {
  'lobby-settings': 'lobby-settings-title',
  'hero-details': 'hero-details-title',
  'chapter-intro': 'intro-title',
  'quick-sheet': 'quick-title',
  'quest-dialog': 'quest-speaker',
  'ov-draft': 'draft-title',
  'ov-pause': 'pause-title',
  'ov-result': 'res-title',
};

let active;
const controls = root => [...root.querySelectorAll('button:not(:disabled), input:not(:disabled), a[href], [tabindex="0"]')]
  .filter(element => element.getClientRects().length);

export function openOverlay(id) {
  const node = document.getElementById(id);
  if (active?.node === node) return;
  closeOverlay(active?.node.id, false);
  const before = document.activeElement;
  const inert = [...node.parentElement.children].filter(child => child !== node && !child.inert && child.id !== 'toast');
  for (const child of inert) child.inert = true;
  node.setAttribute('role', 'dialog');
  node.setAttribute('aria-modal', 'true');
  node.setAttribute('aria-labelledby', dialogs[id]);
  node.classList.remove('hidden');
  active = { node, before, inert };
  const heading = document.getElementById(dialogs[id]);
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}

export function closeOverlay(id, restore = true) {
  if (!id) return;
  const node = document.getElementById(id);
  node.classList.add('hidden');
  if (active?.node !== node) return;
  const { before, inert } = active;
  active = null;
  for (const child of inert) child.inert = false;
  if (restore && before?.getClientRects().length && !before.closest('[inert]')) {
    before.focus({ preventScroll: true });
  }
}

export function closeActiveOverlay() {
  closeOverlay(active?.node.id, false);
}

document.addEventListener('keydown', event => {
  if (event.key !== 'Tab' || !active) return;
  const items = controls(active.node);
  if (!items.length) {
    event.preventDefault();
    return;
  }
  const selected = items.indexOf(document.activeElement);
  if (selected < 0 || (event.shiftKey ? selected === 0 : selected === items.length - 1)) {
    event.preventDefault();
    items.at(event.shiftKey ? -1 : 0).focus();
  }
});
