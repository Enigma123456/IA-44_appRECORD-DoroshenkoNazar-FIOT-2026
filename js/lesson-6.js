/* =====================================================================
   ЛР №6. Кожне завдання — окрема функція. Вона запускається кнопкою
   «Запустити завдання» на сторінці lab6.html (коментувати нічого не треба).
   Параметр console — «обгортка», яка виводить повідомлення і в консоль
   браузера, і в панель Console на сторінці. Параметр window (завдання 5)
   дозволяє зняти слухача при натисканні «Закрити».
   ===================================================================== */

/* ---------- Варіант 1: SHOW ME ---------- */
function task1(console) {
  const button = document.getElementById('show-btn');
  const input = document.getElementById('show-input');

  button.addEventListener('click', () => {
    console.log(input.value);
  });
}

/* ---------- Варіант 3: Приховати / Розкрити ---------- */
function task3() {
  const input = document.getElementById('pass-input');
  const button = document.getElementById('toggle-btn');

  button.addEventListener('click', () => {
    const isVisible = input.type === 'text';

    input.type = isVisible ? 'password' : 'text';
    button.textContent = isVisible ? 'Розкрити' : 'Приховати';
  });
}

/* ---------- Варіант 5: клік по div#place ---------- */
function task5(console, window) {
  const place = document.getElementById('place');

  window.addEventListener('click', (event) => {
    console.log(place.contains(event.target));
  });
}

/* ---------- Варіант 7: категорії ul#categories ---------- */
function task7(console) {
  const categories = document.querySelectorAll('#categories .item');
  console.log(`Number of categories: ${categories.length}`);

  categories.forEach((item) => {
    const title = item.firstElementChild.textContent;
    const count = item.querySelectorAll('li').length;

    console.log(`Category: ${title}`);
    console.log(`Elements: ${count}`);
  });
}

/* ---------- Варіант 8: форма логіна ---------- */
function task8(console) {
  const form = document.querySelector('.login-form');

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const { email, password } = form.elements;

    if (email.value.trim() === '' || password.value.trim() === '') {
      alert('All form fields must be filled in');
      return;
    }

    const formData = {
      [email.name]: email.value.trim(),
      [password.name]: password.value.trim(),
    };

    console.log(formData);
    form.reset();
  });
}

/* ---------- Варіант 9: випадковий колір фону ---------- */
function task9() {
  const button = document.querySelector('.change-color');
  const colorSpan = document.querySelector('.color');

  function getRandomHexColor() {
    return `#${Math.floor(Math.random() * 16777215)
      .toString(16)
      .padStart(6, 0)}`;
  }

  button.addEventListener('click', () => {
    const color = getRandomHexColor();

    document.body.style.backgroundColor = color;
    colorSpan.textContent = color;
  });
}

/* ---------- Варіант 10: Create / Destroy ---------- */
function task10() {
  const input = document.querySelector('#controls input');
  const createBtn = document.querySelector('[data-create]');
  const destroyBtn = document.querySelector('[data-destroy]');
  const boxes = document.getElementById('boxes');

  function getRandomHexColor() {
    return `#${Math.floor(Math.random() * 16777215)
      .toString(16)
      .padStart(6, 0)}`;
  }

  function destroyBoxes() {
    boxes.innerHTML = '';
  }

  function createBoxes(amount) {
    destroyBoxes();

    const fragment = document.createDocumentFragment();
    let size = 30;

    for (let i = 0; i < amount; i += 1) {
      const box = document.createElement('div');
      box.style.width = `${size}px`;
      box.style.height = `${size}px`;
      box.style.backgroundColor = getRandomHexColor();
      fragment.append(box);
      size += 10;
    }

    boxes.append(fragment);
  }

  createBtn.addEventListener('click', () => {
    const amount = Number(input.value);

    if (!Number.isInteger(amount) || amount < 1 || amount > 100) {
      alert('Введіть ціле число від 1 до 100');
      return;
    }

    createBoxes(amount);
    input.value = '';
  });

  destroyBtn.addEventListener('click', destroyBoxes);
}

/* =====================================================================
   Запуск завдань по кнопках (службовий код сторінки)
   ===================================================================== */
const TASKS = { 1: task1, 3: task3, 5: task5, 7: task7, 8: task8, 9: task9, 10: task10 };

function dedent(text) {
  const lines = text.replace(/\t/g, '  ').split(/\r?\n/);
  while (lines.length && lines[0].trim() === '') lines.shift();
  while (lines.length && lines[lines.length - 1].trim() === '') lines.pop();

  const indents = lines.filter((line) => line.trim()).map((line) => line.match(/^ */)[0].length);
  const min = indents.length ? Math.min(...indents) : 0;

  return lines.map((line) => line.slice(min)).join('\n');
}

function functionBody(fn) {
  const source = fn.toString();
  return dedent(source.slice(source.indexOf('{') + 1, source.lastIndexOf('}')));
}

function formatValue(value) {
  return typeof value === 'object' && value !== null ? JSON.stringify(value) : String(value);
}

function createConsole(lines) {
  return {
    log(...args) {
      window.console.log(...args);
      if (!lines) return;

      const row = document.createElement('div');
      row.textContent = args.map(formatValue).join(' ');
      lines.append(row);
      lines.scrollTop = lines.scrollHeight;
    },
  };
}

function createWindow(cleanups) {
  return {
    addEventListener(type, handler, options) {
      window.addEventListener(type, handler, options);
      cleanups.push(() => window.removeEventListener(type, handler, options));
    },
  };
}

function setupTask(block) {
  const task = TASKS[block.dataset.task];
  const template = block.querySelector('.task-template').textContent;
  const demo = block.querySelector('.task-demo');
  const panel = block.querySelector('.console-panel');
  const lines = panel ? panel.querySelector('.console-lines') : null;
  const runBtn = block.querySelector('.run-btn');
  const stopBtn = block.querySelector('.stop-btn');
  let cleanups = [];

  block.querySelector('.code-html').textContent = dedent(template);
  block.querySelector('.code-js').textContent = functionBody(task);

  function stop() {
    cleanups.forEach((cleanup) => cleanup());
    cleanups = [];

    demo.innerHTML = '';
    demo.hidden = true;
    if (panel) {
      lines.innerHTML = '';
      panel.hidden = true;
    }
    stopBtn.disabled = true;
    runBtn.textContent = '▶ Запустити завдання';
  }

  function start() {
    stop();

    const savedBodyStyle = document.body.getAttribute('style');
    cleanups.push(() => {
      if (savedBodyStyle === null) document.body.removeAttribute('style');
      else document.body.setAttribute('style', savedBodyStyle);
    });

    demo.innerHTML = template;
    demo.hidden = false;
    if (panel) panel.hidden = false;
    stopBtn.disabled = false;
    runBtn.textContent = '↻ Запустити знову';

    // setTimeout, щоб клік по кнопці запуску не потрапив у слухачів самого завдання
    setTimeout(() => task(createConsole(lines), createWindow(cleanups)), 0);
  }

  runBtn.addEventListener('click', start);
  stopBtn.addEventListener('click', stop);
}

document.querySelectorAll('.task-block').forEach(setupTask);
