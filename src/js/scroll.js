// Silliq scroll (Lenis) + GSAP ScrollTrigger va tepa panel holati.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { reduced } from './ui.js';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
export const lenis = reduced ? null : new Lenis({ lerp: 0.11, anchors: true });
if (lenis) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
const lock = (on) => { document.documentElement.style.overflow = on ? 'hidden' : ''; if (lenis) on ? lenis.stop() : lenis.start(); };
document.addEventListener('cart:open', () => lock(true)); document.addEventListener('cart:close', () => lock(false));

const bar = document.querySelector('.bar');
const stuck = () => bar.classList.toggle('is-stuck', scrollY > 40);
addEventListener('scroll', stuck, { passive: true }); stuck();
export const setMood = (m) => { if (document.body.dataset.mood === m) return; document.body.dataset.mood = m; };
// Brauzer panelining rangi ham ramkaga ergashadi
const theme = document.querySelector('meta[name=theme-color]'), MOOD = { ichimlik: '#A33A1A', taom: '#4A5E28', shirinlik: '#A3294D' };
new MutationObserver(() => { const c = MOOD[document.body.dataset.mood]; theme.content = c; document.documentElement.style.background = c; }).observe(document.body, { attributeFilter: ['data-mood'] });
export { gsap, ScrollTrigger };
