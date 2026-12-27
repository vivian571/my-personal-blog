import { GAME_CONFIG, TOPPINGS, getTitleByLayers } from "./constants.js";

export function pickTopping(index) {
  return TOPPINGS[index % TOPPINGS.length];
}

export function getSpeedForLayer(layerCount) {
  const steps = Math.floor(layerCount / 3);
  return Math.min(
    GAME_CONFIG.maxSpeed,
    GAME_CONFIG.baseSpeed + steps * GAME_CONFIG.speedStepPer3Layers
  );
}

export function createGameState(bestScore = 0) {
  const baseTopping = pickTopping(0);
  const baseWidth = GAME_CONFIG.initialWidth;
  const baseX = (GAME_CONFIG.width - baseWidth) / 2;
  const baseLayer = {
    x: baseX,
    width: baseWidth,
    y: GAME_CONFIG.baseY,
    topping: baseTopping,
    perfect: false,
  };

  return {
    phase: "idle", // idle | playing | ended
    endReason: null, // time_up | miss
    remainingMs: GAME_CONFIG.durationMs,
    score: 0,
    bestScore,
    combo: 0,
    perfectCount: 0,
    layers: [baseLayer],
    fallingSlices: [],
    active: {
      x: 24,
      width: baseWidth,
      dir: 1,
      speed: getSpeedForLayer(1),
      topping: pickTopping(1),
    },
    lastFeedback: null, // { type: 'perfect'|'ok'|'miss', text, at }
    cameraY: 0,
  };
}

export function startGame(state) {
  const fresh = createGameState(state.bestScore || 0);
  fresh.phase = "playing";
  return fresh;
}

export function stepGame(state, dtMs) {
  if (state.phase !== "playing") return state;
  const dtSec = Math.max(0, dtMs) / 1000;

  // Move active block horizontally
  let nx = state.active.x + state.active.dir * state.active.speed * dtSec;
  const minX = 16;
  const maxX = GAME_CONFIG.width - 16 - state.active.width;
  if (nx <= minX) {
    nx = minX;
    state.active.dir = 1;
  } else if (nx >= maxX) {
    nx = maxX;
    state.active.dir = -1;
  }
  state.active.x = nx;

  // Update falling slices
  state.fallingSlices = state.fallingSlices
    .map((s) => ({
      ...s,
      vy: s.vy + 760 * dtSec,
      y: s.y + s.vy * dtSec,
      x: s.x + s.vx * dtSec,
      rot: s.rot + s.vrot * dtSec,
      alpha: Math.max(0, s.alpha - dtSec * 1.4),
    }))
    .filter((s) => s.alpha > 0.02 && s.y < GAME_CONFIG.height + 100);

  // Countdown
  state.remainingMs = Math.max(0, state.remainingMs - Math.max(0, dtMs));
  if (state.remainingMs <= 0) {
    state.phase = "ended";
    state.endReason = "time_up";
    if (state.score > state.bestScore) state.bestScore = state.score;
  }

  return state;
}

export function dropLayer(state, nowMs = Date.now()) {
  if (state.phase !== "playing") return { event: "ignored", state };

  const top = state.layers[state.layers.length - 1];
  const act = state.active;
  const delta = act.x - top.x;
  const absDelta = Math.abs(delta);
  const isDoubleTime = state.remainingMs <= 10000;
  const mult = isDoubleTime ? 2 : 1;

  let nextX = act.x;
  let nextWidth = act.width;
  let isPerfect = false;

  if (absDelta <= GAME_CONFIG.perfectTolerance) {
    // Perfect snap!
    nextX = top.x;
    nextWidth = top.width;
    isPerfect = true;
    state.combo += 1;
    state.perfectCount += 1;

    // 3-combo widen bonus
    if (state.combo > 0 && state.combo % GAME_CONFIG.comboWidenThreshold === 0) {
      const grow = Math.min(GAME_CONFIG.comboWidenAmount, GAME_CONFIG.maxWidth - nextWidth);
      nextX -= grow / 2;
      nextWidth += grow;
    }
  } else {
    const overlapLeft = Math.max(top.x, act.x);
    const overlapRight = Math.min(top.x + top.width, act.x + act.width);
    const overlapWidth = overlapRight - overlapLeft;

    if (overlapWidth <= 0) {
      // Complete miss
      state.fallingSlices.push({
        x: act.x,
        y: top.y - GAME_CONFIG.layerHeight,
        width: act.width,
        height: GAME_CONFIG.layerHeight,
        color: act.topping.color,
        edge: act.topping.edge,
        vx: delta >= 0 ? 70 : -70,
        vy: -80,
        rot: 0,
        vrot: delta >= 0 ? 2.4 : -2.4,
        alpha: 1,
      });
      state.phase = "ended";
      state.endReason = "miss";
      state.combo = 0;
      state.lastFeedback = { type: "miss", text: "洒掉了！", at: nowMs };
      if (state.score > state.bestScore) state.bestScore = state.score;
      return { event: "miss", state };
    }

    // Cut overhang slice
    const cutWidth = act.width - overlapWidth;
    const cutX = delta > 0 ? overlapRight : act.x;
    state.fallingSlices.push({
      x: cutX,
      y: top.y - GAME_CONFIG.layerHeight,
      width: cutWidth,
      height: GAME_CONFIG.layerHeight,
      color: act.topping.color,
      edge: act.topping.edge,
      vx: delta > 0 ? 60 : -60,
      vy: -60,
      rot: 0,
      vrot: delta > 0 ? 2.0 : -2.0,
      alpha: 1,
    });

    nextX = overlapLeft;
    nextWidth = overlapWidth;
    state.combo = 0;
  }

  const newLayerY = top.y - GAME_CONFIG.layerHeight;
  state.layers.push({
    x: nextX,
    width: nextWidth,
    y: newLayerY,
    topping: act.topping,
    perfect: isPerfect,
  });

  const addedLayers = state.layers.length - 1;
  const gained = (isPerfect ? 150 + state.combo * 25 : 100) * mult;
  state.score += gained;
  if (state.score > state.bestScore) state.bestScore = state.score;

  state.lastFeedback = {
    type: isPerfect ? "perfect" : "ok",
    text: isPerfect
      ? state.combo >= 3 && state.combo % 3 === 0
        ? `PERFECT ×${state.combo} 加宽！+${gained}`
        : `PERFECT ×${state.combo} +${gained}`
      : `+${gained}`,
    at: nowMs,
  };

  // Smooth camera lift when stack grows tall
  const targetCam = Math.max(0, (addedLayers - 6) * GAME_CONFIG.layerHeight);
  state.cameraY = targetCam;

  // Prepare next moving layer
  state.active = {
    x: nextX < GAME_CONFIG.width / 2 ? GAME_CONFIG.width - 16 - nextWidth : 16,
    width: nextWidth,
    dir: nextX < GAME_CONFIG.width / 2 ? -1 : 1,
    speed: getSpeedForLayer(addedLayers + 1),
    topping: pickTopping(addedLayers + 1),
  };

  return {
    event: isPerfect ? "perfect" : "ok",
    gained,
    isDoubleTime,
    state,
  };
}

export function getSummary(state) {
  const stacked = Math.max(0, state.layers.length - 1);
  const title = getTitleByLayers(stacked);
  const perfectRate = stacked > 0 ? Math.round((state.perfectCount / stacked) * 100) : 0;
  return {
    layers: stacked,
    score: state.score,
    bestScore: state.bestScore,
    perfectRate,
    title,
    shareText: `我在 30 秒《奶茶叠叠乐》里叠了 ${stacked} 层（${state.score} 分），拿下「${title}」！你能不歪吗？`,
  };
}
