// Meydandaki anitin agi: arac/heykel.py uretir, sehirle birlikte iner
import { al } from '../ortak.js';
export const HEYKEL = {};
export const heykelYukle = async (yol) => { if (!HEYKEL.p) Object.assign(HEYKEL, JSON.parse(new TextDecoder().decode(await al(yol('heykel.bin'))))); };
