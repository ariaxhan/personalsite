#!/usr/bin/env node
// hero-verify.mjs
// Gate for the personalsite hero. Loads the page at a mobile viewport
// (390x844) and a desktop viewport (1440x900) and measures, in pixels,
// whether the hero fills exactly one viewport on load.
// Pass: hero bottom equals viewport bottom (within 2px), zero pink visible
// on load, no hero content cut off, pink appears only after scrolling, and
// a small scroll does not snap to a section boundary.
// Fail: exit code 1 with the failing measurement printed.
// Usage: node scripts/hero-verify.mjs <url>   (default: https://ariaxhan.com)
import { chromium } from 'playwright';

const url = process.argv[2] || 'https://ariaxhan.com';
const VIEWPORTS = [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'desktop', width: 1440, height: 900 },
];
const TOL = 2; // px tolerance for hero bottom vs viewport bottom

const failures = [];

async function checkViewport(browser, vp) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  const m = await page.evaluate(() => {
    const hero = document.querySelector('.hero');
    const work = document.querySelector('.work');
    const note = document.querySelector('.hero-note');
    const cta = document.querySelector('.hero-cta');
    const vh = window.innerHeight;
    const heroRect = hero ? hero.getBoundingClientRect() : null;
    const workRect = work ? work.getBoundingClientRect() : null;
    const noteRect = note ? note.getBoundingClientRect() : null;
    const ctaRect = cta ? cta.getBoundingClientRect() : null;
    // Pink visible on load: any row of the work section inside the viewport.
    const pinkVisibleOnLoad = workRect ? workRect.top < vh && workRect.bottom > 0 : false;
    return {
      vh,
      heroBottom: heroRect ? heroRect.bottom : null,
      heroTop: heroRect ? heroRect.top : null,
      workTop: workRect ? workRect.top : null,
      noteBottom: noteRect ? noteRect.bottom : null,
      ctaBottom: ctaRect ? ctaRect.bottom : null,
      pinkVisibleOnLoad,
      scrollY0: window.scrollY,
    };
  });

  const label = `${vp.name} ${vp.width}x${vp.height} (vh=${m.vh})`;
  // 1. Hero bottom must equal viewport bottom (within tolerance).
  if (m.heroBottom === null) {
    failures.push(`${label}: no .hero element found`);
  } else if (Math.abs(m.heroBottom - m.vh) > TOL) {
    failures.push(`${label}: hero bottom ${m.heroBottom} != viewport ${m.vh} (off by ${Math.round(m.heroBottom - m.vh)}px)`);
  } else {
    console.log(`${label}: hero bottom ${m.heroBottom} == viewport ${m.vh} OK`);
  }
  // 2. No pink visible on load.
  if (m.pinkVisibleOnLoad) {
    failures.push(`${label}: pink work section visible on load (work top ${m.workTop}, viewport ${m.vh})`);
  } else {
    console.log(`${label}: no pink visible on load (work top ${m.workTop}) OK`);
  }
  // 3. Hero content not cut off: note and CTA bottoms inside the viewport.
  if (m.noteBottom !== null && m.noteBottom > m.vh + TOL) {
    failures.push(`${label}: hero note cut off (bottom ${m.noteBottom} > viewport ${m.vh})`);
  } else {
    console.log(`${label}: hero note bottom ${m.noteBottom} inside viewport OK`);
  }
  if (m.ctaBottom !== null && m.ctaBottom > m.vh + TOL) {
    failures.push(`${label}: hero CTA cut off (bottom ${m.ctaBottom} > viewport ${m.vh})`);
  } else {
    console.log(`${label}: hero CTA bottom ${m.ctaBottom} inside viewport OK`);
  }

  // 4. After a small scroll (20% of viewport), pink must appear, and the
  //    scroll must NOT snap to a section boundary (scrollY must stay near
  //    the requested offset, not jump to 0 or to vh).
  const small = Math.round(m.vh * 0.2);
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), small);
  await page.waitForTimeout(400);
  const after = await page.evaluate(() => {
    const work = document.querySelector('.work');
    const r = work ? work.getBoundingClientRect() : null;
    return { scrollY: window.scrollY, workTop: r ? r.top : null, vh: window.innerHeight };
  });
  const pinkAfterScroll = after.workTop !== null && after.workTop < after.vh;
  if (!pinkAfterScroll) {
    failures.push(`${label}: pink NOT visible after scrolling ${small}px (work top ${after.workTop})`);
  } else {
    console.log(`${label}: pink visible after scroll ${small}px (work top ${after.workTop}) OK`);
  }
  const snapped = Math.abs(after.scrollY - small) > 30;
  if (snapped) {
    failures.push(`${label}: scroll snapped (requested ${small}px, landed ${after.scrollY}px)`);
  } else {
    console.log(`${label}: scroll did not snap (requested ${small}px, landed ${after.scrollY}px) OK`);
  }

  await ctx.close();
}

const browser = await chromium.launch();
for (const vp of VIEWPORTS) {
  await checkViewport(browser, vp);
}
await browser.close();

if (failures.length) {
  console.log('\nHERO VERIFY: FAIL');
  for (const f of failures) console.log('  - ' + f);
  process.exit(1);
}
console.log('\nHERO VERIFY: PASS');
process.exit(0);
