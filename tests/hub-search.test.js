import test from 'node:test';
import assert from 'node:assert/strict';
import {createInitial} from '../data.js';
import {buildHubIndex, searchHub} from '../hub-search.js';
import {dailyReflection} from '../daily-reflection.js';

test('busca global combina termos sem acento e ranqueia o título exato', () => {
  const state = createInitial();
  state.notes.push(
    {id:'nota-titulo', title:'Memória ativa', kind:'text', body:'Teste'},
    {id:'nota-corpo', title:'Aprendizagem', kind:'text', body:'Memória, curiosidade e prática ativa.'}
  );
  const index = buildHubIndex(state);
  const results = searchHub(index,'memoria ATIVA');
  assert.deepEqual(results.rows.slice(0,2).map(row=>row.id), ['nota-titulo','nota-corpo']);
  assert.match(results.rows[1].excerpt,/Memória/);
  assert.equal(results.rows[1].section,'notebook');
  assert.equal(searchHub(index,'memoria ativa',{kind:'books'}).total,0);
  assert.equal(searchHub(index,'…').total,0);
});

test('busca local encontra anexos de livros, tarefas, notas de livros e murais', () => {
  const state = createInitial();
  state.books.push({id:'livro',title:'Leituras',space:{materials:[{title:'Anexo',fileName:'percepção.pdf'}]}});
  state.notes.push({id:'mural',title:'Quadro',kind:'canvas',bookId:'livro',stickies:[{text:'percepção espacial'}]});
  state.tasks.push({id:'tarefa',title:'Comparar fontes',details:'percepção visual'});
  state.quickIdeaDraft = 'rascunho reservado';
  const index = buildHubIndex(state);
  const result = searchHub(index,'percepcao',{limit:2});
  assert.equal(result.total,3);
  assert.equal(result.rows.length,2);
  assert.equal(searchHub(index,'percepcao',{kind:'books'}).rows[0].section,'materials');
  const [note] = searchHub(index,'percepcao',{kind:'notes'}).rows;
  assert.equal(note.section,'canvas');
  assert.match(note.context,/Leituras/);
  assert.equal(searchHub(index,'rascunho reservado').total,0);
});

test('reflexão permanece estável no mesmo dia e varia em dias consecutivos', () => {
  const first = dailyReflection('2026-12-31');
  assert.equal(first,dailyReflection('2026-12-31'));
  assert.notEqual(first,dailyReflection('2027-01-01'));
  assert.notEqual(dailyReflection('2026-10-24'),dailyReflection('2026-10-25'));
});
