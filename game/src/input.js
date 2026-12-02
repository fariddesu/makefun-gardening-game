// Mouse, pointer-drag, and keyboard input handling for Sunloom Garden.

import { GRID, WORLD, bedRect } from './config.js';
import { CROPS } from './crops.js';
import { TOOL_WATER } from './garden.js';
import { hitTestHud } from './hud.js';

function canvasCoords(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = WORLD.width / rect.width;
  const scaleY = WORLD.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

function findBedAt(x, y, beds) {
  for (const bed of beds) {
    const r = bedRect(bed.col, bed.row);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      return bed.index;
    }
  }
  return -1;
}

export function bindInput(canvas, garden, audio, onUserInteract, onStageKey) {
  const { state } = garden;
  let lastDraggedBed = -1;

  function handlePointerDown(event) {
    onUserInteract?.();
    const pt = canvasCoords(canvas, event);
    state.pointer.x = pt.x;
    state.pointer.y = pt.y;
    state.pointer.inside = true;
    state.pointer.down = true;
    lastDraggedBed = -1;

    const hudHit = hitTestHud(pt.x, pt.y, state);
    if (hudHit) {
      if (hudHit.kind === 'tool') garden.selectTool(hudHit.tool);
      else if (hudHit.kind === 'buy_seed') garden.buySeed(hudHit.cropId);
      else if (hudHit.kind === 'next_day') garden.advanceDay();
      else if (hudHit.kind === 'deliver_order') garden.fulfillActiveOrder();
      else if (hudHit.kind === 'ledger_open') garden.toggleLedger(true);
      else if (hudHit.kind === 'ledger_close') garden.toggleLedger(false);
      else if (hudHit.kind === 'restart') garden.reset();
      else if (hudHit.kind === 'mute') audio?.toggleMute();
      return;
    }

    const bedIdx = findBedAt(pt.x, pt.y, state.beds);
    if (bedIdx >= 0) {
      lastDraggedBed = bedIdx;
      garden.interactBed(bedIdx);
    }
  }

  function handlePointerMove(event) {
    const pt = canvasCoords(canvas, event);
    state.pointer.x = pt.x;
    state.pointer.y = pt.y;
    state.pointer.inside = true;

    const bedIdx = findBedAt(pt.x, pt.y, state.beds);
    state.hoveredBed = bedIdx;

    // Smooth click-drag across beds for quick planting, watering, or harvesting!
    if (state.pointer.down && !state.showLedger && bedIdx >= 0 && bedIdx !== lastDraggedBed) {
      lastDraggedBed = bedIdx;
      garden.interactBed(bedIdx);
    }
  }

  function handlePointerUp() {
    state.pointer.down = false;
    lastDraggedBed = -1;
  }

  function handlePointerLeave() {
    state.pointer.inside = false;
    state.pointer.down = false;
    state.hoveredBed = -1;
    lastDraggedBed = -1;
  }

  function handleKeyDown(event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;

    // Dev staging hotkeys F6-F9 for quick visual checks
    if (key === 'F6' || key === 'F7' || key === 'F8' || key === 'F9') {
      event.preventDefault();
      const map = { F6: 'cover', F7: 'watering', F8: 'harvest', F9: 'ledger' };
      onStageKey?.(map[key]);
      return;
    }

    onUserInteract?.();

    if (key === '1') {
      garden.selectTool(TOOL_WATER);
      return;
    }
    if (key >= '2' && key <= '6') {
      const idx = Number(key) - 2;
      if (CROPS[idx]) garden.selectTool(`seed:${CROPS[idx].id}`);
      return;
    }
    if (key === ' ' || key === 'e' || key === 'E') {
      event.preventDefault();
      if (!state.showLedger) garden.advanceDay();
      return;
    }
    if (key === 'l' || key === 'L') {
      garden.toggleLedger();
      return;
    }
    if (key === 'Escape' && state.showLedger) {
      garden.toggleLedger(false);
      return;
    }
    if (key === 'o' || key === 'O') {
      if (!state.showLedger) garden.fulfillActiveOrder();
      return;
    }
    if (key === 'b' || key === 'B') {
      if (state.activeTool.startsWith('seed:')) {
        garden.buySeed(state.activeTool.slice(5));
      }
      return;
    }
    if (key === 'm' || key === 'M') {
      audio?.toggleMute();
      return;
    }
    if (key === 'r' || key === 'R') {
      garden.reset();
      return;
    }

    // Keyboard bed cursor navigation + Enter to plant/water/harvest
    const col = state.focusedBed % GRID.cols;
    const row = Math.floor(state.focusedBed / GRID.cols);
    if (key === 'ArrowRight' || key === 'd' || key === 'D') {
      state.focusedBed = row * GRID.cols + ((col + 1) % GRID.cols);
      event.preventDefault();
    } else if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
      state.focusedBed = row * GRID.cols + ((col + GRID.cols - 1) % GRID.cols);
      event.preventDefault();
    } else if (key === 'ArrowDown' || key === 's' || key === 'S') {
      state.focusedBed = ((row + 1) % GRID.rows) * GRID.cols + col;
      event.preventDefault();
    } else if (key === 'ArrowUp' || key === 'w' || key === 'W') {
      state.focusedBed = ((row + GRID.rows - 1) % GRID.rows) * GRID.cols + col;
      event.preventDefault();
    } else if (key === 'Enter') {
      event.preventDefault();
      garden.interactBed(state.focusedBed);
    }
  }

  canvas.addEventListener('pointerdown', handlePointerDown);
  canvas.addEventListener('pointermove', handlePointerMove);
  window.addEventListener('pointerup', handlePointerUp);
  canvas.addEventListener('pointerleave', handlePointerLeave);
  window.addEventListener('keydown', handleKeyDown);

  return () => {
    canvas.removeEventListener('pointerdown', handlePointerDown);
    canvas.removeEventListener('pointermove', handlePointerMove);
    window.removeEventListener('pointerup', handlePointerUp);
    canvas.removeEventListener('pointerleave', handlePointerLeave);
    window.removeEventListener('keydown', handleKeyDown);
  };
}
