window.learn35 = (() => {
  const get = learn35Card
  const answers = {
    'pq-rename': ['Назначение', 'ПДМ'],
    'pq-trim': ['p-102', 'Цех 07'],
    'pq-upper': ['P-101', 'AB-007'],
    'xl-space': ['p-103', 'p-009'],
    'xl-upper': ['P-106', 'P-004'],
    'xl-number': ['7', '12345678']
  }
  function solution(id, step, variant) {
    const card = get(id, step, variant)
    return card ? answers[card.diagram][variant] : null
  }
  const fail = message => ({ok: false, message})
  function check(id, step, variant, input) {
    const card = get(id, step, variant)
    if (!card) return null
    const key = card.diagram
    const expected = answers[key][variant]
    const number = key === 'xl-number'
    if (typeof input !== 'string' || !input.trim()) return fail('Введи результат шага.')
    if (input === expected) return {ok: true, message: number
      ? 'Значение верно. Тип ячейки проверь в Excel с помощью ЕЧИСЛО.'
      : 'Верно. ' + (key === 'pq-rename' ? 'Заголовок совпал с образцом.' :
        key === 'pq-trim' && variant === 1 ? 'Пробел внутри названия сохранён.' : 'Код совпал посимвольно.')}
    if (input.startsWith('=')) return fail('Введи результат вычисления. Формулу оставь в Excel.')
    if (key === 'pq-rename') return fail(input.trim().toLowerCase() === expected.toLowerCase()
      ? 'Проверь регистр заголовка и пробелы по краям.'
      : 'Введи новое имя столбца по образцу, без кавычек и значений строк.')
    if (/[\u00a0\u202f⍽]/u.test(input)) return fail(key.startsWith('xl-')
      ? 'Остался неразрывный пробел. Проверь замену СИМВОЛ(160) до следующего действия.'
      : 'Встречается неразрывный пробел. Сравни его с обычным пробелом в исходном тексте.')
    if (input.trim() !== input) return fail('С краю остался пробел. Проверь первый и последний символы.')
    if (number) {
      if (/\s/.test(input)) return fail('Внутри количества остался разделитель. Замени обычный пробел на пустой текст.')
      if (/^0\d+$/.test(input)) return fail('Это количество. Запиши его без ведущих нулей и отдельно проверь тип через ЕЧИСЛО.')
      return fail('Сверь цифры со столбцом количества. Убирай только пробелы, без округления.')
    }
    if (key === 'pq-trim' && variant === 1) {
      return fail(input.replace(/\s/g, '') === 'Цех07'
        ? 'Между названием и номером должен остаться один внутренний пробел.'
        : 'Сверь название и две цифры номера. Обрезка меняет только края.')
    }
    if (/[·\s]/.test(input)) return fail('Внутри этого кода нет пробела. Проверь, не попал ли в ответ знак из примера.')
    if (/[А-Яа-яЁё]/.test(input)) return fail('Проверь раскладку. В этом коде нужны латинские буквы.')
    if (input.toUpperCase() === expected.toUpperCase()) return fail(key.endsWith('-upper')
      ? 'Остались строчные буквы. Переведи весь код в верхний регистр.'
      : 'Пока обрабатываем только пробелы. Сохрани исходный регистр букв.')
    if (!input.includes('-')) return fail('Проверь дефис между буквами и цифрами.')
    if (expected.includes('-0') && /-\d{1,2}$/.test(input)) return fail('В коде значимы ведущие нули. Оставь все три цифры после дефиса.')
    return fail('Сравни буквы и цифры с указанной строкой. Код должен совпасть посимвольно.')
  }
  return Object.freeze({version: 1, get, check, solution})
})()
