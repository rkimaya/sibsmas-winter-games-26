import type { Player } from '../types';
import honeyImg from '../assets/avatars/honey';

/**
 * ============================================================
 *  PLAYER ROSTER — SIBSMAS FAMILY LINEUP
 * ============================================================
 * Add or remove entries freely — the whole app reads from here.
 *
 * To use a custom caricature image for someone:
 *   1. Put the image file in src/assets/avatars/
 *   2. Import it at the top and set  avatar: thatImport  on their entry.
 * The image then replaces the built-in illustrated avatar in
 * selection, the snow globe, games, winner screens and awards.
 * Square images with a transparent or plain background work best.
 *
 * color / skin / hair / accessory style the built-in avatar.
 * accessory: 'hat' | 'scarf' | 'earmuffs' | 'bow' | 'glasses' | 'none'
 */
export const PLAYERS: Player[] = [
  { id: 'honey', name: 'Honey', avatar: honeyImg, color: '#722D39', skin: '#F2C9A4', hair: '#3B2416', accessory: 'hat' },
  { id: 'aditya', name: 'Aditya',   color: '#244735', skin: '#C68863', hair: '#14100C', accessory: 'scarf' },
  { id: 'amulya', name: 'Amulya', color: '#C6A15B', skin: '#F7DCC0', hair: '#8A5A2B', accessory: 'bow' },
  { id: 'chakshu', name: 'Chakshu',  color: '#3E5C76', skin: '#8C5A3C', hair: '#1D130B', accessory: 'glasses' },
  { id: 'omkar', name: 'Omkar',  color: '#7A4E7E', skin: '#E8B48C', hair: '#5C3A21', accessory: 'earmuffs' },
  { id: 'kailey', name: 'Kailey',   color: '#A8523A', skin: '#6E4530', hair: '#0E0B08', accessory: 'hat' },
  { id: 'brennan', name: 'Brennan', color: '#2E6E6A', skin: '#F2C9A4', hair: '#B5522D', accessory: 'scarf' },
  { id: 'kimaya', name: 'Kimaya', color: '#4A4E8F', skin: '#D9A066', hair: '#2A1A10', accessory: 'none' },
];
