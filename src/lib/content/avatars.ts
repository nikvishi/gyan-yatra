import type { AvatarDef } from "@/lib/types";

export const AVATARS: AvatarDef[] = [
  {
    id: "mora",
    name: "Mora",
    meaning: "The peacock — India's national bird",
    src: "/avatars/mora.jpg",
  },
  {
    id: "sheru",
    name: "Sheru",
    meaning: "The tiger cub — brave and curious",
    src: "/avatars/sheru.jpg",
  },
  {
    id: "hathi",
    name: "Hathi",
    meaning: "The elephant calf — gentle and wise",
    src: "/avatars/hathi.jpg",
  },
  {
    id: "mriga",
    name: "Mriga",
    meaning: "The spotted deer — quick and kind",
    src: "/avatars/mriga.jpg",
  },
  {
    id: "totu",
    name: "Totu",
    meaning: "The parakeet — a chatter of questions",
    src: "/avatars/totu.jpg",
  },
  {
    id: "kamal",
    name: "Kamal",
    meaning: "The lotus — grows clean from the mud",
    src: "/avatars/kamal.jpg",
  },
];

export function avatarById(id: string): AvatarDef {
  return AVATARS.find((a) => a.id === id) ?? AVATARS[0];
}
