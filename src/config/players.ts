import type { Player } from '../types';
import honeyImg from '../assets/avatars/honey.webp';
import adityaImg from '../assets/avatars/aditya.webp';
import amulyaImg from '../assets/avatars/amulya.webp';
import brennanImg from '../assets/avatars/brennan.webp';
import chakshuImg from '../assets/avatars/chakshu.webp';
import kaileyImg from '../assets/avatars/kailey.webp';
import kimayaImg from '../assets/avatars/kimaya.webp';
import omkarImg from '../assets/avatars/omkar.webp';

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
 * Full-body images with a transparent background work best; describe
 * where the person is with  art  so they stand and crop correctly.
 *
 * color / skin / hair / accessory style the built-in avatar.
 * accessory: 'hat' | 'scarf' | 'earmuffs' | 'bow' | 'glasses' | 'none'
 */
export const PLAYERS: Player[] = [
  { id: 'honey', name: 'Honey', color: '#744086', skin: '#F2C9A4', hair: '#3B2416', accessory: 'hat',
    avatar: honeyImg, art: { width: 864, height: 1152, top: 125, bottom: 1113, feetX: 399, face: { x: 400, y: 245, size: 340 } } },
  { id: 'aditya', name: 'Aditya',   color: '#C8691F', skin: '#C68863', hair: '#14100C', accessory: 'scarf',
    avatar: adityaImg, art: { width: 864, height: 1152, top: 55, bottom: 1115, feetX: 431, face: { x: 440, y: 240, size: 400 } } },
  { id: 'amulya', name: 'Amulya', color: '#187A76', skin: '#F7DCC0', hair: '#8A5A2B', accessory: 'bow',
    avatar: amulyaImg, art: { width: 864, height: 1152, top: 66, bottom: 1116, feetX: 410, face: { x: 428, y: 205, size: 340 } } },
  { id: 'chakshu', name: 'Chakshu',  color: '#7A2436', skin: '#8C5A3C', hair: '#1D130B', accessory: 'glasses',
    avatar: chakshuImg, art: { width: 864, height: 1152, top: 62, bottom: 1115, feetX: 403, face: { x: 365, y: 210, size: 345 } } },
  { id: 'omkar', name: 'Omkar',  color: '#2C4A88', skin: '#E8B48C', hair: '#5C3A21', accessory: 'earmuffs',
    avatar: omkarImg, art: { width: 864, height: 1152, top: 50, bottom: 1123, feetX: 443, face: { x: 445, y: 195, size: 330 } } },
  { id: 'kailey', name: 'Kailey',   color: '#B87A1E', skin: '#6E4530', hair: '#0E0B08', accessory: 'hat',
    avatar: kaileyImg, art: { width: 864, height: 1152, top: 70, bottom: 1095, feetX: 410, face: { x: 415, y: 200, size: 300 } } },
  { id: 'brennan', name: 'Brennan', color: '#2E6E6A', skin: '#F2C9A4', hair: '#4A3222', accessory: 'scarf',
    avatar: brennanImg, art: { width: 864, height: 1152, top: 47, bottom: 1114, feetX: 418, face: { x: 432, y: 205, size: 340 } } },
  { id: 'kimaya', name: 'Kimaya', color: '#C25A7E', skin: '#D9A066', hair: '#2A1A10', accessory: 'none',
    avatar: kimayaImg, art: { width: 864, height: 1152, top: 83, bottom: 1083, feetX: 382, face: { x: 375, y: 215, size: 330 } } },
];
