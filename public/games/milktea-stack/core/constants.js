export const GAME_CONFIG = {
  width: 390,
  height: 844,
  durationMs: 30000,
  safeTop: 88,
  safeBottom: 88,
  baseY: 690,
  layerHeight: 34,
  initialWidth: 196,
  maxWidth: 220,
  perfectTolerance: 6,
  comboWidenThreshold: 3,
  comboWidenAmount: 14,
  baseSpeed: 135, // px/s
  speedStepPer3Layers: 16,
  maxSpeed: 310,
};

export const TOPPINGS = [
  { id: "milk", name: "芝士奶盖", color: "#F8E6A0", edge: "#E2C56A" },
  { id: "taro", name: "厚芋泥", color: "#B999E6", edge: "#9572C9" },
  { id: "matcha", name: "宇治抹茶", color: "#7CC78A", edge: "#57A566" },
  { id: "strawberry", name: "草莓脆", color: "#F59CB6", edge: "#D97595" },
  { id: "boba", name: "黑糖波霸", color: "#A46F4B", edge: "#7C4E30" },
  { id: "pudding", name: "焦糖布丁", color: "#F6BE6A", edge: "#D9963F" },
];

export const TITLES = [
  { minLayers: 17, name: "隐藏款茶饮大师" },
  { minLayers: 11, name: "满杯主理人" },
  { minLayers: 6, name: "半糖打工人" },
  { minLayers: 0, name: "白水学徒" },
];

export function getTitleByLayers(layers) {
  for (const t of TITLES) {
    if (layers >= t.minLayers) return t.name;
  }
  return "白水学徒";
}
