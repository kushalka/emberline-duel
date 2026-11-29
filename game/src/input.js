// Keyboard state and the mapping for both local players.
const KEY_MAP = {
  p1: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', guard: 'KeyS', jab: 'KeyF', heavy: 'KeyG', upper: 'KeyH' },
  p2: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', guard: 'ArrowDown', jab: 'Comma', heavy: 'Period', upper: 'Slash' },
};

export function createInput() {
  const down = new Set();
  const pressed = new Set();
  window.addEventListener('keydown', (event) => {
    if (!down.has(event.code)) pressed.add(event.code);
    down.add(event.code);
    if (event.code.startsWith('Arrow') || event.code === 'Slash') event.preventDefault();
  });
  window.addEventListener('keyup', (event) => down.delete(event.code));

  function actions(side) {
    const map = KEY_MAP[side];
    const held = (action) => down.has(map[action]);
    const tapped = (action) => pressed.has(map[action]);
    return { left: held('left'), right: held('right'), jump: tapped('jump'), guard: held('guard'),
      jab: tapped('jab'), heavy: tapped('heavy'), upper: tapped('upper') };
  }

  function endFrame() { pressed.clear(); }
  function restartRequested() { return down.has('KeyR'); }
  return { actions, endFrame, restartRequested };
}
