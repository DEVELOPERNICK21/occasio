// Renders pricing.html to occasio-pricing.png with the store-asset headless browser helper.
//   node docs/marketing/pricing/render.mjs
import { launch } from '../../store-assets/tools/cdp.mjs';

const browser = await launch({ port: 9347 });
try {
  await browser.viewport(1080, 1350, 2, false);
  await browser.navigate(new URL('./pricing.html', import.meta.url).href);
  const check = await browser.evaluate(`(async () => {
    await document.fonts.ready;
    return {
      bottomOfText: Math.round(document.querySelector('.fine').getBoundingClientRect().bottom),
      overflowPx: document.body.scrollHeight - document.body.clientHeight,
      brokenImages: [...document.images].filter((i) => !i.naturalWidth).length,
    };
  })()`);
  console.log(JSON.stringify(check)); // bottomOfText must stay at or under 1320
  await browser.shot(new URL('./occasio-pricing.png', import.meta.url).pathname);
} finally {
  await browser.close();
}
process.exit(0);
