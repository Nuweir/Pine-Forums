import type {
  AgentRobotAvatarAction,
  AvatarAccessory,
} from '@ai-calypse/avatar-studio';
import type { AvatarStudioConfig } from '../../types';

export type AccessoryCategoryName =
  | 'Eyewear'
  | 'Hats & headwear'
  | 'Ears & antennae'
  | 'Audio & face'
  | 'Neckwear'
  | 'Flowers & pins';

export interface AccessoryCatalogItem {
  id: Exclude<AvatarAccessory, 'none'>;
  name: string;
  category: AccessoryCategoryName;
}

export interface AccessoryCategoryGroup {
  category: AccessoryCategoryName;
  items: AccessoryCatalogItem[];
}

export const ACCESSORY_CATEGORIES: AccessoryCategoryGroup[] = [
  {
    category: 'Eyewear',
    items: [
      { id: 'glasses', name: 'Glasses', category: 'Eyewear' },
      { id: 'sunglasses', name: 'Shades', category: 'Eyewear' },
      { id: 'round-glasses', name: 'Round glasses', category: 'Eyewear' },
      { id: 'square-glasses', name: 'Square glasses', category: 'Eyewear' },
      { id: 'cat-eye', name: 'Cat-eye glasses', category: 'Eyewear' },
      { id: 'aviators', name: 'Aviators', category: 'Eyewear' },
      { id: 'heart-glasses', name: 'Heart glasses', category: 'Eyewear' },
      { id: 'star-glasses', name: 'Star glasses', category: 'Eyewear' },
      { id: 'monocle', name: 'Monocle', category: 'Eyewear' },
      { id: 'goggles', name: 'Goggles', category: 'Eyewear' },
      { id: 'visor', name: 'Visor', category: 'Eyewear' },
      { id: 'eye-patch', name: 'Eye patch', category: 'Eyewear' },
    ],
  },
  {
    category: 'Hats & headwear',
    items: [
      { id: 'crown', name: 'Crown', category: 'Hats & headwear' },
      { id: 'party', name: 'Party hat', category: 'Hats & headwear' },
      { id: 'halo', name: 'Halo', category: 'Hats & headwear' },
      { id: 'beanie', name: 'Beanie', category: 'Hats & headwear' },
      { id: 'top-hat', name: 'Top hat', category: 'Hats & headwear' },
      { id: 'fedora', name: 'Fedora', category: 'Hats & headwear' },
      { id: 'cowboy', name: 'Cowboy hat', category: 'Hats & headwear' },
      { id: 'cap', name: 'Baseball cap', category: 'Hats & headwear' },
      { id: 'beret', name: 'Beret', category: 'Hats & headwear' },
      { id: 'bucket', name: 'Bucket hat', category: 'Hats & headwear' },
      { id: 'wizard', name: 'Wizard hat', category: 'Hats & headwear' },
      { id: 'santa', name: 'Santa hat', category: 'Hats & headwear' },
      { id: 'chef', name: 'Chef hat', category: 'Hats & headwear' },
      { id: 'graduation', name: 'Graduation cap', category: 'Hats & headwear' },
      { id: 'pirate', name: 'Pirate hat', category: 'Hats & headwear' },
    ],
  },
  {
    category: 'Ears & antennae',
    items: [
      { id: 'cat-ears', name: 'Cat ears', category: 'Ears & antennae' },
      { id: 'bunny-ears', name: 'Bunny ears', category: 'Ears & antennae' },
      { id: 'bear-ears', name: 'Bear ears', category: 'Ears & antennae' },
      { id: 'fox-ears', name: 'Fox ears', category: 'Ears & antennae' },
      { id: 'horns', name: 'Devil horns', category: 'Ears & antennae' },
      { id: 'antlers', name: 'Antlers', category: 'Ears & antennae' },
      { id: 'alien-antennae', name: 'Alien antennae', category: 'Ears & antennae' },
    ],
  },
  {
    category: 'Audio & face',
    items: [
      { id: 'headphones', name: 'Headphones', category: 'Audio & face' },
      { id: 'moustache', name: 'Moustache', category: 'Audio & face' },
    ],
  },
  {
    category: 'Neckwear',
    items: [
      { id: 'bow', name: 'Bow tie', category: 'Neckwear' },
      { id: 'scarf', name: 'Scarf', category: 'Neckwear' },
      { id: 'tie', name: 'Necktie', category: 'Neckwear' },
      { id: 'necklace', name: 'Necklace', category: 'Neckwear' },
      { id: 'medal', name: 'Medal', category: 'Neckwear' },
      { id: 'choker', name: 'Choker', category: 'Neckwear' },
      { id: 'bandana', name: 'Bandana', category: 'Neckwear' },
    ],
  },
  {
    category: 'Flowers & pins',
    items: [
      { id: 'flower', name: 'Flower', category: 'Flowers & pins' },
      { id: 'star-pin', name: 'Star pin', category: 'Flowers & pins' },
      { id: 'heart-pin', name: 'Heart pin', category: 'Flowers & pins' },
      { id: 'lightning-pin', name: 'Lightning pin', category: 'Flowers & pins' },
      { id: 'leaf-pin', name: 'Leaf pin', category: 'Flowers & pins' },
      { id: 'snowflake-pin', name: 'Snowflake pin', category: 'Flowers & pins' },
      { id: 'butterfly-pin', name: 'Butterfly pin', category: 'Flowers & pins' },
    ],
  },
];

export const ALL_ACCESSORIES: AccessoryCatalogItem[] = ACCESSORY_CATEGORIES.flatMap(
  (group) => group.items
);

export interface LiveActionOption {
  id: AgentRobotAvatarAction;
  label: string;
}

export const LIVE_ACTIONS: LiveActionOption[] = [
  { id: 'idle', label: 'Idle' },
  { id: 'success', label: 'Success' },
  { id: 'love', label: 'Love' },
  { id: 'surprise', label: 'Surprise' },
  { id: 'waiting', label: 'Waiting' },
  { id: 'inspect', label: 'Inspect' },
  { id: 'input', label: 'Input' },
  { id: 'send', label: 'Send' },
  { id: 'warning', label: 'Warning' },
  { id: 'angry', label: 'Angry' },
  { id: 'failure', label: 'Failure' },
  { id: 'error', label: 'Error' },
  { id: 'blocked', label: 'Blocked' },
  { id: 'bored', label: 'Bored' },
  { id: 'sleep', label: 'Sleep' },
  { id: 'wake', label: 'Wake' },
  { id: 'random', label: 'Random' },
];

export interface ColorPreset {
  label: string;
  hex: string;
}

export const BODY_COLOR_PRESETS: ColorPreset[] = [
  { label: 'Obsidian', hex: '#08090b' },
  { label: 'Forest Pine', hex: '#182725' },
  { label: 'Midnight Navy', hex: '#141e30' },
  { label: 'Plum Dusk', hex: '#2a1b3d' },
  { label: 'Terracotta', hex: '#7c2d12' },
  { label: 'Crimson', hex: '#7f1d1d' },
  { label: 'Cobalt', hex: '#1d4ed8' },
  { label: 'Emerald', hex: '#047857' },
  { label: 'Slate', hex: '#334155' },
  { label: 'Ivory', hex: '#e2e8f0' },
];

export const EYE_COLOR_PRESETS: ColorPreset[] = [
  { label: 'Pure White', hex: '#ffffff' },
  { label: 'Lime Glow', hex: '#dbf59d' },
  { label: 'Electric Cyan', hex: '#67e8f9' },
  { label: 'Amber', hex: '#fcd34d' },
  { label: 'Rose Pink', hex: '#f9a8d4' },
  { label: 'Coral', hex: '#fb7185' },
  { label: 'Lavender', hex: '#c4b5fd' },
  { label: 'Mint', hex: '#6ee7b7' },
  { label: 'Sky Blue', hex: '#93c5fd' },
  { label: 'Orange', hex: '#fdba74' },
];

export const BANNER_COLORS: ColorPreset[] = [
  { label: 'Slate Ink', hex: '#1e293b' },
  { label: 'Deep Forest', hex: '#14332d' },
  { label: 'Midnight', hex: '#172554' },
  { label: 'Burgundy', hex: '#4c1d24' },
  { label: 'Plum', hex: '#3b1d52' },
  { label: 'Charcoal', hex: '#18181b' },
  { label: 'Teal', hex: '#115e59' },
  { label: 'Copper', hex: '#7c2d12' },
  { label: 'Indigo', hex: '#312e81' },
  { label: 'Sage', hex: '#3f6212' },
];

export const DEFAULT_AVATAR_CONFIG: AvatarStudioConfig = {
  appearance: {
    body: '#08090b',
    eyes: '#ffffff',
    accessoryColor: '#ffffff',
    matchEyes: false,
    accessory: 'none',
    eyeSize: 100,
    spacing: 0,
    headRoundness: 50,
  },
  behavior: {
    antennaFlash: false,
    pointerFollow: true,
    loop: true,
    pressSqueeze: true,
    antennaDrag: true,
    motion: 'auto',
    wakeOn: 'activity',
  },
  action: 'idle',
};
