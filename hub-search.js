import {divisionFor, subgroupFor} from './data.js';
import {studySearchText} from './study-catalog.js';

export const HUB_SEARCH_TYPES = {
  areas: 'Assuntos',
  materials: 'Referências',
  documents: 'Documentos',
  discoveries: 'Links e vídeos',
  books: 'Livros',
  notes: 'Anotações e murais',
  tasks: 'Atividades',
  appointments: 'Compromissos',
  sessions: 'Sessões'
};

const searchableText = text => studySearchText(text).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const field = (text, section) => ({text, section});
const collator = new Intl.Collator('pt-BR', {sensitivity: 'base', numeric: true});

function spaceFields(item) {
  const space = item.space;
  if (!space) return [];
  return [
    field(space.description, 'overview'),
    ...(space.topics || []).flatMap(topic => [field(topic.title, 'topics'), field(topic.body, 'topics')]),
    ...(space.images || []).flatMap(image =>
      [image.title, image.fileName, image.caption, image.alt, image.source, image.comment, image.group]
        .map(text => field(text, 'images'))),
    ...(space.materials || []).flatMap(material =>
      [material.title, material.fileName, material.comment, material.url].map(text => field(text, 'materials')))
  ];
}

export function buildHubIndex(state) {
  const index = [];
  const areas = new Map(state.areas.map(area => [area.id, area.name]));
  const books = new Map(state.books.map(book => [book.id, book.title]));
  const columns = new Map(state.columns.map(column => [column.id, column.name]));
  const contextOf = (...parts) => parts.filter(Boolean).join(' · ');
  const add = (kind, item, title, context, fields = []) => {
    const details = fields.filter(({text}) => typeof text === 'string' && text.trim())
      .map(f => ({...f, normalized: searchableText(f.text)}));
    const titleKey = searchableText(title);
    index.push({kind, id: item.id, title, titleKey, context, details,
      allText: [titleKey, searchableText(context), ...details.map(f => f.normalized)].join(' ')});
  };
  for (const area of state.areas) {
    add('areas', area, area.name, contextOf(divisionFor(area), subgroupFor(area)), [field(area.description)]);
  }
  for (const item of state.materials) {
    add('materials', item, item.title, contextOf(areas.get(item.areaId), item.kind),
      [field(item.description), field(item.url)]);
  }
  for (const item of state.documents) {
    add('documents', item, item.title, contextOf(areas.get(item.areaId), item.fileName),
      [field(item.description)]);
  }
  for (const item of state.discoveries) {
    add('discoveries', item, item.title, contextOf(...item.areaIds.map(id => areas.get(id))),
      [field(item.description), ...item.tags.map(tag => field(tag)), ...item.points.map(point => field(point.text)), field(item.url)]);
  }
  for (const item of state.books) {
    add('books', item, item.title, contextOf(item.author, areas.get(item.areaId)),
      [field(item.journal, 'notebook'), field(item.chapter, 'overview'), field(item.nextStep, 'overview'), ...spaceFields(item)]);
  }
  for (const item of state.notes) {
    const cards = item.visual?.stickies || item.stickies || [];
    add('notes', item, item.title, contextOf(books.get(item.bookId), areas.get(item.areaId), item.kind === 'canvas' ? 'Mural' : item.category),
      [field(item.body, 'notebook'), ...cards.map(card => field(card.text, 'canvas')), ...spaceFields(item)]);
  }
  for (const item of state.tasks) {
    add('tasks', item, item.title, contextOf(areas.get(item.areaId), columns.get(item.columnId)), [field(item.details), field(item.kind)]);
  }
  for (const item of state.appointments) {
    add('appointments', item, item.title, contextOf(item.date.split('-').reverse().join('/'), item.time, item.location), [field(item.details)]);
  }
  for (const item of state.sessions) {
    add('sessions', item, 'Sessão de ' + item.date.slice(0, 10).split('-').reverse().join('/'),
      contextOf(areas.get(item.areaId), books.get(item.bookId)),
      [field(item.summary), field(item.next)]);
  }
  return index;
}

function excerpt(text, terms) {
  const clean = text.replace(/\s+/g, ' ').trim();
  const normalized = studySearchText(clean);
  const firstMatch = terms.map(term => normalized.indexOf(term)).filter(at => at >= 0);
  let start = Math.max(0, (firstMatch.length ? Math.min(...firstMatch) : 0) - 42);
  if (start > 0) {
    const boundary = clean.indexOf(' ', start);
    if (boundary >= start && boundary - start <= 16) start = boundary + 1;
  }
  return (start ? '…' : '') + clean.slice(start, start + 148).trimEnd() + (clean.length > start + 148 ? '…' : '');
}

export function searchHub(index, query, {kind = '', limit = 36} = {}) {
  const phrase = searchableText(query);
  if (!phrase) return {rows: [], total: 0, counts: {}};
  const terms = [...new Set(phrase.split(' '))];
  const counts = {};
  const matches = [];
  for (const entry of index) {
    if (!terms.every(term => entry.allText.includes(term))) continue;
    counts[entry.kind] = (counts[entry.kind] || 0) + 1;
    if (kind && entry.kind !== kind) continue;
    const titleScore = entry.titleKey === phrase ? 60 : entry.titleKey.startsWith(phrase) ? 45 : entry.titleKey.includes(phrase) ? 30 : 0;
    const score = titleScore + 4 * terms.filter(term => entry.titleKey.includes(term)).length +
      Number(entry.allText.includes(phrase));
    matches.push({entry, score});
  }
  matches.sort((a, b) => b.score - a.score || collator.compare(a.entry.title, b.entry.title) ||
    a.entry.id.localeCompare(b.entry.id));
  const rows = matches.slice(0, limit).map(({entry: {kind, id, title, context, details, titleKey}}) => {
    let best, bestScore = 0;
    for (const detail of details) {
      const score = terms.filter(term => detail.normalized.includes(term)).length;
      if (score > bestScore) {
        best = detail;
        bestScore = score;
      }
    }
    return {kind, id, title, context, excerpt: best ? excerpt(best.text, terms) : '',
      section: terms.every(term => titleKey.includes(term)) ? undefined : best?.section};
  });
  return {rows, total: matches.length, counts};
}
