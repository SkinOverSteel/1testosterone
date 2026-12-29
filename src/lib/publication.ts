import { getCollection, type CollectionEntry } from 'astro:content';

export const atlas = {
  title: 'Molecular identity atlas',
  path: '/atlas/molecular-identity/',
  refs: ['identity', 'numbering', 'steroidogenesis', 'leydig', 'precursor', 'feedback', 'dht', 'estradiol', 'cypionate'],
};
export const esterAtlas = {
  title: 'Esterification atlas',
  path: '/atlas/esterification/',
  refs: ['identity', 'propionate', 'enanthate', 'cypionate', 'undecanoate-structure', 'atomic-weights', 'hydrolysis', 'undecanoate', 'equivalence'],
};
export const delivery = {
  title: 'Pharmaceutical delivery explorer',
  path: '/atlas/pharmaceutical-delivery/',
  refs: ['gel', 'undecanoate', 'oral-tu', 'lymph', 'oral-trial', 'equivalence'],
};
export const atlases = [atlas, esterAtlas, delivery];
export const subscript = (formula: string) => formula.replace(/\d/g, digit=>'₀₁₂₃₄₅₆₇₈₉'[Number(digit)]);
export const number = (n: number) => String(n).padStart(2, '0');
export const path = (id: string) => '/chapters/' + id + '/';
export const date = (day: string) => new Date(day).toLocaleDateString('en-GB', {
  timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric',
});
export function citations(chapter: CollectionEntry<'chapters'>) {
  return [...new Set(chapter.data.sections.flatMap(s => s.refs))];
}

export async function publication() {
  const chapters = (await getCollection('chapters')).sort((a,b) => a.data.order - b.data.order);
  const sources = (await getCollection('sources')).sort((a,b) => a.data.kind.localeCompare(b.data.kind) || a.id.localeCompare(b.id));
  const records = new Map(sources.map(s => [s.id, s.data]));
  const used = new Set(atlases.flatMap(entry => entry.refs));
  for (const ref of used) {
    if (!records.has(ref)) throw Error('Unresolved atlas citation ' + ref);
  }
  chapters.forEach((chapter, i) => {
    if (chapter.data.order !== i + 1) throw Error('Check reading order at ' + chapter.id);
    for (const section of chapter.data.sections) {
      if (new Set(section.refs).size !== section.refs.length) throw Error('Duplicate citation in ' + section.heading);
      for (const ref of section.refs) {
        if (!records.has(ref)) throw Error('Unresolved citation in ' + chapter.id + ' → ' + ref);
        used.add(ref);
      }
    }
  });
  if (used.size !== records.size) throw Error('Uncited source in registry');
  if (new Set(sources.map(s => s.data.url)).size !== records.size) throw Error('Duplicate evidence URL');
  return { chapters, sources, records };
}
