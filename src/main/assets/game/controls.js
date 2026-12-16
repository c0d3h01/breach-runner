function bindControls(profile, playing) {
  const held = new Map();
  const taps = new Set();
  const keys = {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ArrowUp: 'jump',
    Space: 'jump',
    ShiftLeft: 'dash',
    ShiftRight: 'dash',
  };

  addEventListener('keydown', (event) => {
    if (!playing()) return;
    const [jump, left, , right] = profile.layout;
    const layout = { ['Key' + jump]: 'jump', ['Key' + left]: 'left', ['Key' + right]: 'right' };
    const action = keys[event.code] || layout[event.code];
    if (!action) return;
    event.preventDefault();
    held.set(event.code, action);
  });
  addEventListener('keyup', (event) => held.delete(event.code));

  for (const button of document.querySelectorAll('[data-key]')) {
    const action = button.dataset.key;
    button.onpointerdown = (event) => {
      button.setPointerCapture(event.pointerId);
      held.set(event.pointerId, action);
      if (action === 'jump' || action === 'dash') taps.add(action);
    };
    button.onlostpointercapture = (event) => held.delete(event.pointerId);
  }

  function read() {
    const input = {};
    for (const action of held.values()) input[action] = true;
    for (const action of taps) input[action] = true;
    return input;
  }

  return {
    read,
    consume: () => taps.clear(),
    reset() {
      held.clear();
      taps.clear();
    },
  };
}
