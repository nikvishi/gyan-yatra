export type ShopItem = {
  id: string;
  kind: "car" | "frame" | "freeze";
  name: string;
  nameHi: string;
  price: number;
  /** CSS color for cars and avatar frames. */
  color?: string;
};

export const SHOP_ITEMS: ShopItem[] = [
  { id: "car-saffron", kind: "car", name: "Saffron racer", nameHi: "केसरिया रेसर", price: 0, color: "var(--color-saffron)" },
  { id: "car-peacock", kind: "car", name: "Peacock racer", nameHi: "मोर रेसर", price: 80, color: "var(--color-peacock)" },
  { id: "car-marigold", kind: "car", name: "Marigold racer", nameHi: "गेंदा रेसर", price: 80, color: "var(--color-marigold)" },
  { id: "car-leaf", kind: "car", name: "Jungle racer", nameHi: "जंगल रेसर", price: 120, color: "var(--color-leaf)" },
  { id: "car-night", kind: "car", name: "Midnight racer", nameHi: "आधी रात रेसर", price: 160, color: "#3b4a8c" },
  { id: "frame-none", kind: "frame", name: "No frame", nameHi: "कोई फ्रेम नहीं", price: 0 },
  { id: "frame-gold", kind: "frame", name: "Golden frame", nameHi: "सुनहरा फ्रेम", price: 100, color: "var(--color-marigold)" },
  { id: "frame-peacock", kind: "frame", name: "Peacock frame", nameHi: "मोर फ्रेम", price: 100, color: "var(--color-peacock)" },
  { id: "frame-rangoli", kind: "frame", name: "Rangoli frame", nameHi: "रंगोली फ्रेम", price: 180, color: "var(--color-clay)" },
  { id: "streak-freeze", kind: "freeze", name: "Streak freeze", nameHi: "लगन रक्षक", price: 60 },
];

export const MAX_FREEZES = 3;

export function shopItem(id: string): ShopItem | undefined {
  return SHOP_ITEMS.find((i) => i.id === id);
}

export function carColor(id: string): string {
  return shopItem(id)?.color ?? "var(--color-saffron)";
}

export function frameColor(id: string): string | undefined {
  return shopItem(id)?.color;
}
