// Run from any directory with Node.js. No browser, Excel or storage required.
const {strict: assert} = require('node:assert')
const vm = require('node:vm')
const fs = require('node:fs')
const path = require('node:path')
const ctx = vm.createContext({window: {}})
for (const name of ['data.js', 'check.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, name), 'utf8'), ctx, {filename: name})
}
const api = ctx.window.learn35
const {get, check, solution} = api
assert.equal(api.version, 1)
assert.deepEqual(Object.keys(ctx.window), ['learn35'])
const pq = 'pq:1', xl = 'excel:2'
// Independently derived from Case_02 Остатки and Excel_03 Импорт + transfer examples.
const cases = [
  [pq,0,'pq-rename', [['Назначение','Цель',/имя/],['ПДМ','Артикул',/имя/]]],
  [pq,1,'pq-trim', [[' p-102 '.trim(),' p-102',/краю/],[' Цех 07  '.trim(),'Цех07',/внутренний/]]],
  [pq,2,'pq-upper', [['p-101'.toUpperCase(),'p-101',/регистр/],['ab-007'.toUpperCase(),'AB-7',/нули/]]],
  [xl,0,'xl-space', [['\u00a0p-103'.trim(),'\u00a0p-103',/160/],['p-009\u00a0'.trim(),'p-009\u00a0',/160/]]],
  [xl,1,'xl-upper', [['p-106\u00a0 '.trim().toUpperCase(),'Р-106',/латин/],['p-004'.toUpperCase(),'P-4',/нули/]]],
  [xl,2,'xl-number', [[String(Number('007')),'007',/ЕЧИСЛО/],['12\u00a0345 678'.replace(/\s/g,''),'12345 678',/разделитель/]]]
]
const shape = 'id step variant title window diagram path fallback success prompt hint'.split(' ').sort()
for (const [id, step, diagram, examples] of cases) {
  assert.notEqual(get(id,step,0).prompt, get(id,step,1).prompt)
  for (const [variant,[expected,wrong,reason]] of examples.entries()) {
    const key = [id,step,variant]
    const card = get(...key)
    assert.deepEqual(Object.keys(card).sort(), shape)
    assert.deepEqual([card.id,card.step,card.variant],key)
    assert.equal(card.window,id === pq ? 'pq' : 'excel')
    assert.equal(card.diagram,diagram)
    assert.ok(Array.isArray(card.path) && card.path.length >= 3)
    for (const s of [card.title,...card.path,card.fallback,card.success,card.prompt,card.hint])
      assert.ok(typeof s === 'string' && s.trim())
    const before = JSON.stringify(card)
    const result = check(...key,expected)
    assert.equal(result.ok,true)
    assert.deepEqual(Object.keys(result).sort(),['message','ok'])
    if (diagram === 'xl-number') assert.match(result.message,/ЕЧИСЛО/)
    assert.equal(solution(...key),expected)
    const error = check(...key,wrong)
    assert.equal(error.ok,false)
    assert.match(error.message,reason)
    for (const bad of ['', ' \u00a0', undefined, null, 7, {}, '=A1']) assert.equal(check(...key,bad).ok,false)
    assert.deepEqual(check(...key,expected),result)
    assert.equal(JSON.stringify(card),before)
    card.path[0]='changed'
    card.prompt=''
    assert.equal(JSON.stringify(get(...key)),before)
  }
}
for (const key of [['pq:0',0,0],['__proto__',0,0],[pq,3,0],[pq,-1,0],[xl,1.5,0],[xl,'0',1],[pq,0,2],[xl,1,-1],[xl,0,'0'],[pq,0],[null,0,0]]) {
  assert.equal(get(...key),null)
  assert.equal(check(...key,'x'),null)
  assert.equal(solution(...key),null)
}
for (const [id,step,v,s,re] of [
  [pq,1,1,'Цех  07',/внутренний/],[xl,0,0,'p- 103',/Внутри/],
  [xl,1,0,'P106',/дефис/],[pq,1,0,'P-102',/регистр/],
  [xl,2,1,'12\u00a0345678',/160/],[xl,2,1,'12345679',/цифры/],
  [xl,0,1,'p-9',/нули/],[pq,0,1,'пдм',/регистр/]
]) assert.match(check(id,step,v,s).message,re)
console.log('PASS 6 cards, 12 correct + 12 incorrect, 8 extra diagnostics, 11 unsupported keys, empty input, repeat and isolation')
