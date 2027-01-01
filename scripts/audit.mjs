import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname } from 'node:path';
import { once } from 'node:events';
import { chromium } from 'playwright';
import axe from 'axe-core';

const read = path => readFileSync(path, 'utf8');
const chapters = JSON.parse(read('src/data/chapters.json'));
const sources = JSON.parse(read('src/data/sources.json'));
for (const list of [chapters, sources]) {
  assert.equal(new Set(list.map(x => x.id)).size, list.length, 'Duplicate record identifier');
}
const { atoms, bonds } = JSON.parse(read('src/structure.json'));
assert.equal(atoms.length, 49);
const valence = Array(49).fill(0);
for (const [a,b,n=1] of bonds) {
  valence[a-1] += n;
  valence[b-1] += n;
}
assert.deepEqual(valence, [...Array(19).fill(4),2,2,...Array(28).fill(1)]);
assert.deepEqual(bonds.filter(b => b[2] === 2), [[4,5,2],[3,20,2]]);

const files = new Map();
for (const file of readdirSync('dist', { recursive: true, withFileTypes: true })) {
  if (!file.isFile()) continue;
  const filename = file.parentPath + '/' + file.name;
  const url = filename.replaceAll('\\','/').replace(/^dist/,'').replace(/index\.html$/, '');
  files.set(url, filename);
}
const pages = [...files.keys()].filter(p => p.endsWith('/') || p.endsWith('.html'));
const prod = 'https://1testosterone.com';
const atlasPath = '/atlas/molecular-identity/';
assert.ok(pages.includes(atlasPath));
const esterPath = '/atlas/esterification/';
assert.ok(pages.includes(esterPath));
const deliveryPath = '/atlas/pharmaceutical-delivery/';
const routes = ['gel', 'undecanoate', 'oral-tu'];
assert.ok(pages.includes(deliveryPath));
assert.equal(pages.length, chapters.length + 7);
const expectedForms = [
  ['identity','C19H28O2',0,'100.0'],
  ['propionate','C22H32O3',3,'83.7'],
  ['enanthate','C26H40O3',7,'72.0'],
  ['cypionate','C27H40O3',3,'69.9'],
  ['undecanoate-structure','C30H48O3',11,'63.2'],
];
for (const record of sources.filter(s=>s.molecule)) {
  const {formula,mass} = record.molecule;
  const [c,h,o] = formula.match(/\d+/g).map(Number);
  assert.equal(c*12011 + h*1008 + o*15999, Math.round(mass*1000),record.id);
}
for (const p of pages.filter(p=>p !== '/404.html')) {
  assert.ok(read('dist/sitemap-0.xml').includes('<loc>'+prod+p+'</loc>'), 'Missing sitemap URL '+p);
}
for (const c of chapters) assert.ok(read('dist/rss.xml').includes(prod+'/chapters/'+c.id+'/'));
for (const text of [read('dist/index.html'), read('dist/rss.xml'),read('dist/sitemap-0.xml')]) {
  assert.doesNotMatch(text, /dihydroboldenone|\bDHB\b|1-testosterone/i);
}

const types = { '.css':'text/css', '.js':'text/javascript', '.html':'text/html; charset=utf-8',
  '.woff2':'font/woff2', '.xml':'application/xml', '.svg':'image/svg+xml' };
const server = createServer((req,res) => {
  const file = files.get(new URL(req.url,'http://localhost').pathname);
  if (!file) return res.writeHead(404).end();
  res.writeHead(200, {'Content-Type':types[extname(file)] || 'text/plain'});
  res.end(readFileSync(file));
});
const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || undefined});
try {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:'+server.address().port;
  const page = await browser.newPage();
  const sitemap = read('dist/sitemap.xml');
  assert.match(read('dist/robots.txt'), /^Sitemap: https:\/\/1testosterone\.com\/sitemap\.xml$/m);
  const locations = await page.evaluate(xml => {
    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    if (doc.documentElement.localName !== 'urlset' ||
        doc.documentElement.namespaceURI !== 'http://www.sitemaps.org/schemas/sitemap/0.9') {
      throw Error('Invalid sitemap XML');
    }
    return [...doc.querySelectorAll('url > loc')].map(loc => loc.textContent);
  }, sitemap);
  assert.deepEqual(locations.sort(), pages.filter(p => p !== '/404.html').map(p => prod+p).sort());
  const errors = [], ids = new Map(), links = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (!r.ok()) errors.push(r.status()+' '+r.url()); });
  // Stub only Vercel's loader. The actual Astro integration must queue the pageview.
  let analyticsRequests = 0;
  await page.route('**/*', route => {
    if (route.request().url() === origin + '/_vercel/insights/script.js') {
      analyticsRequests++;
      return route.fulfill({ contentType: 'application/javascript', body: '' });
    }
    if (route.request().url().startsWith(origin + '/')) return route.continue();
    errors.push('External request '+route.request().url());
    return route.abort();
  });
  for (const p of pages) {
    analyticsRequests = 0;
    await page.goto(origin+p);
    const track = process.env.VERCEL_ENV === 'production' && p !== '/404.html';
    assert.equal(analyticsRequests, Number(track), 'Analytics loader count on '+p);
    const views = await page.evaluate(() => (window.vaq || [])
      .filter(([event]) => event === 'pageview').map(([,data]) => data.path));
    assert.deepEqual(views, track ? [p] : [], 'Unexpected pageviews on '+p);
    const info = await page.evaluate(() => ({
      ids: [...document.querySelectorAll('[id]')].map(n=>n.id),
      hrefs: [...document.links].map(a=>a.href),
      canonical: document.querySelector('link[rel=canonical]')?.href,
      schema: JSON.parse(document.querySelector('[type="application/ld+json"]')?.textContent || 'null'),
      citations: [...document.querySelectorAll('.cite')].map(a=>a.hash.slice(5)),
      refs: [...document.querySelectorAll('.refs li > a')].map(a=>a.href),
    }));
    assert.equal(new Set(info.ids).size, info.ids.length, 'Duplicate id '+p);
    ids.set(p, new Set(info.ids));
    links.push(...info.hrefs.map(href=>[p,new URL(href)]));
    if (p !== '/404.html') {
      assert.equal(info.canonical,prod+p);
      assert.equal(info.schema.url,prod+p);
    }
    if (p === '/404.html') {
      assert.equal(info.canonical, undefined);
      assert.equal(info.schema, null);
      assert.equal(await page.locator('meta[name=robots]').getAttribute('content'), 'noindex');
      const recovery = await page.locator('main a').evaluateAll(links => links.map(link => link.href));
      assert.ok(recovery.includes(origin+'/#chapters'));
      assert.ok(recovery.includes(origin+atlasPath));
    }
    const chapter = chapters.find(c=>p==='/chapters/'+c.id+'/');
    if (chapter) {
      const refs = chapter.sections.flatMap(s=>s.refs);
      assert.deepEqual(info.citations, refs);
      assert.deepEqual(info.refs,[...new Set(refs)].map(id=>sources.find(s=>s.id===id).url));
      assert.deepEqual(info.schema.citation,info.refs);
    }
    if (p === evidencePath) {
      assert.equal(info.schema['@type'], 'CollectionPage');
      const evidence = page.locator('.evidence-record');
      assert.equal(await evidence.count(), sources.length, 'Every source must have one evidence record');
      for (const source of sources) {
        const record = page.locator('#'+source.id);
        assert.equal(await record.count(), 1, 'Missing or duplicate evidence anchor '+source.id);
        assert.equal(await record.locator('h3 a').getAttribute('href'), source.url);
        assert.ok((await record.locator('.evidence-scope').innerText()).includes(source.scope));
        assert.ok((await record.locator('.evidence-record-meta').innerText()).includes(source.publisher));
        assert.equal(await record.locator('.evidence-record-foot time').getAttribute('datetime'), source.checked);
        const expectedUse = [
          ...chapters.filter(c=>c.sections.some(section=>section.refs.includes(source.id))).map(c=>c.title),
          ...(source.id && ['identity','numbering','steroidogenesis','leydig','precursor','feedback','dht','estradiol','cypionate'].includes(source.id) ? ['Molecular identity atlas'] : []),
          ...(source.id && ['identity','propionate','enanthate','cypionate','undecanoate-structure','atomic-weights','hydrolysis','undecanoate','equivalence'].includes(source.id) ? ['Esterification atlas'] : []),
          ...(source.id && ['gel','undecanoate','oral-tu','lymph','oral-trial','equivalence'].includes(source.id) ? ['Pharmaceutical delivery explorer'] : []),
        ];
        const used = await record.locator('.evidence-used a').allTextContents();
        assert.deepEqual(used, [...new Set(expectedUse)], 'Incorrect usage links for '+source.id);
        for (const link of await record.locator('.evidence-used a').all()) {
          const href = await link.getAttribute('href');
          assert.ok(pages.includes(new URL(href, origin).pathname), 'Broken usage route '+href);
        }
      }
      const expectedKinds = [...new Set(sources.map(s=>s.kind))].sort();
      const actualKinds = await page.locator('.evidence-group-head > div > p').allTextContents();
      assert.deepEqual([...actualKinds].sort(), expectedKinds);
      assert.equal(await page.locator('.evidence-pathways .pathway-card').count(), chapters.length+3);
      assert.ok((await page.locator('.evidence-principle').innerText()).includes('Chemical identity is not clinical performance'));
    }
    if (p === deliveryPath) {
      const ids = [...routes, 'lymph', 'oral-trial', 'equivalence'];
      assert.deepEqual(info.refs, ids.map(id=>sources.find(s=>s.id===id).url));
      assert.deepEqual(info.schema.citation,info.refs);
      for (const id of ids) assert.ok(info.hrefs.includes(origin+p+'#ref-'+id));
      const options = page.locator('input[name=route]');
      assert.equal(await options.count(),routes.length);
      await options.first().focus();
      for (const id of routes) {
        const panel = page.locator('.route:visible');
        assert.equal(await panel.getAttribute('id'),'route-'+id);
        assert.ok(await panel.getByRole('img').getAttribute('aria-label'));
        assert.ok(await panel.locator('a[href="#ref-'+id+'"]').isVisible());
        await page.keyboard.press('ArrowRight');
      }
      // Table 2 reports proportions, not concentrations or an equivalence margin.
      const rows = page.locator('.result');
      assert.equal(await rows.count(),2);
      for (const [index,n,total,low,high] of [[0,145,166,81.3,92],[1,48,55,75.5,94.7]]) {
        const row = rows.nth(index);
        const label = await row.innerText();
        assert.ok(label.includes(n+' of '+total));
        const percent = (100*n/total).toFixed(1);
        assert.ok(label.includes(percent+'%'));
        assert.ok(label.includes(low.toFixed(1)+'–'+high.toFixed(1)+'%'));
        assert.equal(await row.locator('b').evaluate(el=>el.style.left),percent+'%');
        const [start,width] = await row.locator('i').evaluate(el=>[parseFloat(el.style.left),parseFloat(el.style.width)]);
        assert.equal(start,low);
        assert.equal((start+width).toFixed(1),high.toFixed(1));
      }
    }
    if (p === esterPath) {
      assert.deepEqual(info.refs, info.schema.citation);
      const controls = page.locator('input[name=form]');
      assert.equal(await controls.count(), expectedForms.length);
      await controls.first().check();
      for (const [id,formula,count,percent] of expectedForms) {
        const record = sources.find(s=>s.id===id);
        assert.equal(record.molecule.formula,formula);
        assert.ok(info.refs.includes(record.url));
        const sheet = page.locator('.sheet:visible');
        assert.equal(await sheet.getAttribute('data-form'), id);
        assert.equal((await sheet.locator('strong').innerText()).normalize('NFKC'),formula);
        assert.equal(await sheet.locator('[data-bond="4=5"]').count(),1);
        assert.equal(await sheet.locator('[data-bond="17-OH"]').count(),count ? 0 : 1);
        assert.equal(await sheet.locator('[data-bond="ester"]').count(),count ? 1 : 0);
        assert.equal(await sheet.locator('[data-bond="carbonyl"]').count(),count ? 1 : 0);
        assert.equal(await sheet.locator('[data-ring="cyclopentyl"]').count(),id==='cypionate' ? 1 : 0);
        if (count) assert.equal(await sheet.locator('polyline').evaluate(el=>el.points.numberOfItems),count);
        const row = page.locator('[data-record="'+id+'"]');
        assert.equal(await row.locator('a').getAttribute('href'),record.url);
        assert.ok((await row.textContent()).includes(record.molecule.mass.toFixed(3)));
        assert.equal(await row.locator('b').innerText(),percent+'%');
        assert.equal(await row.locator('i').evaluate(el=>parseFloat(el.style.width)), Number(percent));
        await page.keyboard.press('ArrowRight');
      }
      await page.locator('.method summary').click();
      for (const [id] of expectedForms) {
        assert.ok((await page.locator('.method').innerText()).includes(sources.find(s=>s.id===id).molecule.key));
      }
    }
    if (p === atlasPath) {
      assert.deepEqual(info.refs, info.schema.citation);
      for (const source of sources.filter(s=>['identity','precursor','dht','estradiol'].includes(s.id))) {
        assert.ok(info.refs.includes(source.url));
        const row = page.locator('#record-'+source.id);
        assert.equal(await row.locator('a').getAttribute('href'), source.url);
        assert.ok((await row.textContent()).includes(source.molecule.key));
      }
      const structures = page.locator('.comparison svg');
      assert.equal(await structures.count(), 3);
      assert.equal(await structures.nth(0).locator('[data-bond="4=5"]').count(), 1);
      assert.equal(await structures.nth(1).locator('[data-bond="4=5"]').count(), 0);
      assert.equal(await structures.nth(1).locator('[data-bond="5a-H"]').count(), 1);
      assert.equal(await structures.nth(2).locator('[data-carbon="19"]').count(), 0);
      assert.equal(await structures.nth(2).locator('[data-ring="aromatic"]').count(), 1);
      assert.equal(await page.locator('.conversion [data-bond="17=O"]').count(), 1);
      const controls = page.locator('input[name="carbon"]');
      assert.equal(await controls.count(),19);
      await controls.nth(16).focus();
      for (let i=0; i<19; i++) {
        const selected = (16+i)%19+1;
        assert.equal(await page.locator('.detail:visible').getAttribute('id'),'atom-'+selected);
        await page.keyboard.press('ArrowRight');
      }
    }
    await page.addScriptTag({ content: axe.source });
    for (const [width,colorScheme] of [[1440,'light'],[375,'dark'],[320,'light']]) {
      await page.emulateMedia({colorScheme});
      await page.setViewportSize({width, height:900});
      await page.evaluate(()=>document.fonts.ready);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth), 'Overflow '+p+' '+width);
      if (p === atlasPath) {
        await page.locator('.spot input[value="3"]').check();
        assert.ok(await page.locator('#atom-3').isVisible());
        await page.locator('.spot input[value="17"]').check();
      }
      if (p === deliveryPath) {
        for (const id of routes) {
          await page.locator('input[value="'+id+'"]').check();
          assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth), 'Route overflow '+id+' '+width);
        }
      }
      if (width === 320) continue;
      const violations = await page.evaluate(async () => (await window.axe.run(document,{
        runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}
      })).violations.map(v=>[v.id,v.nodes.map(n=>[n.target,n.failureSummary])]));
      if (violations.length) errors.push([p,width,violations]);
    }
    if (await page.locator('.plate').count()) {
      await page.locator('input[value=model]').check();
      assert.ok(await page.locator('.projection').isVisible());
      await page.keyboard.press('ArrowLeft');
      assert.ok(await page.locator('.structure').isVisible());
    }
  }
  for (const [p,u] of links) {
    if (u.origin !== origin) { assert.equal(u.protocol,'https:'); continue; }
    assert.ok(files.has(u.pathname),p+' → '+u.pathname);
    if (u.hash) assert.ok(ids.get(u.pathname)?.has(decodeURIComponent(u.hash.slice(1))),p+' → '+u.href);
  }
  const touch = await browser.newPage({ hasTouch:true, javaScriptEnabled:false, viewport:{width:390,height:844} });
  await touch.goto(origin+atlasPath);
  await touch.locator('.spot input[value="5"]').tap();
  assert.ok(await touch.locator('#atom-5').isVisible());
  await touch.goto(origin+esterPath);
  await touch.locator('input[value="undecanoate-structure"]').tap();
  assert.ok(await touch.locator('[data-form="undecanoate-structure"]').isVisible());
  await touch.goto(origin+deliveryPath);
  for (const id of routes) {
    await touch.locator('input[value="'+id+'"]').tap();
    assert.ok(await touch.locator('#route-'+id).isVisible());
  }
  await touch.close();
  await page.goto(origin+'/');
  await page.locator('#theme').click();
  await page.reload();
  assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
  assert.deepEqual(errors, []);
  console.log(pages.length+' pages, '+links.length+' links, '+sources.length+' source records. Checks passed.');
} finally {
  await browser.close();
  server.close();
}
