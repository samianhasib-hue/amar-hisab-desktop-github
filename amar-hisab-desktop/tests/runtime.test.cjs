const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

function bootApp() {
  const html = fs.readFileSync(path.join(__dirname, '..', 'app', 'index.html'), 'utf8');
  const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  const elements = new Map();
  const document = {
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, { innerHTML: '', textContent: '', value: '', style: {}, focus() {}, scrollIntoView() {} });
      return elements.get(id);
    },
    createElement() { return { click() {}, remove() {}, style: {} }; },
    body: { appendChild() {} }
  };
  const localStorage = { data: new Map(), getItem(k) { return this.data.get(k) ?? null; }, setItem(k,v) { this.data.set(k, String(v)); } };
  const window = { scrollTo() {}, addEventListener() {}, desktopAPI: null };
  const context = { document, localStorage, window, URL, Blob, Date, Math, console, navigator: {}, setTimeout, clearTimeout };
  vm.createContext(context);
  vm.runInContext(script, context, { timeout: 3000 });
  return { context, run: (src) => vm.runInContext(src, context, { timeout: 3000 }) };
}

test('calculator handles precedence, parentheses and percentages', () => {
  const app = bootApp();
  assert.equal(app.run("calcEvaluate('2+3*4')"), 14);
  assert.equal(app.run("calcEvaluate('(2+3)*4')"), 20);
  assert.equal(app.run("calcEvaluate('500*10%')"), 50);
  assert.equal(app.run("calcEvaluate('-8/2')"), -4);
});

test('monthly import reads Bangla headers and Bengali numerals', () => {
  const app = bootApp();
  const row = app.run("normalizeImportRow({তারিখ:'2026-12-30', টাকা:'১,২৫০', খাত:'যাতায়াত', নোট:'বাস ভাড়া', ধরন:'খরচ'}, 0)");
  assert.equal(row.status, 'new');
  assert.equal(row.item.amt, 1250);
  assert.equal(row.item.cat, 'যাতায়াত');
  assert.equal(row.item.note, 'বাস ভাড়া');
});

test('assistant computes monthly spending from stored expense records', () => {
  const app = bootApp();
  app.run("S.exp=[{id:'a',ts:new Date().getTime(),amt:120,cat:'খাবার',note:''},{id:'b',ts:new Date().getTime(),amt:80,cat:'যাতায়াত',note:''}]");
  const response = app.run("aiAnswer('এই মাসের মোট খরচ কত?')");
  assert.match(response, /৳200/);
});

test('budget warnings do not alter stored expense records', () => {
  const app = bootApp();
  app.run("const m=ym(new Date());S.exp=[{id:'expense-1',ts:Date.now(),amt:250,cat:'খাবার',note:''}];S.budgets=[{id:'budget-1',month:m,cat:'খাবার',limit:200}]");
  const screen = app.run('budgetV()');
  assert.match(screen, /বাজেট ছাড়িয়েছে/);
  assert.match(screen, /খরচ লেখা বন্ধ হবে না/);
  assert.equal(app.run('S.exp.length'), 1);
});

test('monthly report and assistant budget query use stored data', () => {
  const app = bootApp();
  app.run("const m=ym(new Date());S.exp=[{id:'expense-1',ts:Date.now(),amt:250,cat:'খাবার',note:''}];S.budgets=[{id:'budget-1',month:m,cat:'খাবার',limit:200}]");
  assert.match(app.run('reportsV()'), /মোট খরচ/);
  assert.match(app.run("aiAnswer('এই মাসের বাজেট কত?')"), /বাজেট ৳200/);
});
