/* =====================================================================
   ЛР №7. Кожне завдання — окрема функція. Вона запускається кнопкою
   «Запустити завдання» на сторінці lab7.html. Тіло функції — це той самий
   код, що працює у WEB-застосунку (репозиторій LR4_Group_IA-44_Doroshenko):
   js/gallery.js, 2-form.js, js/cart.js. Параметр console — «обгортка», яка
   виводить повідомлення і в консоль браузера, і в панель Console на сторінці.
   ===================================================================== */

/* ---------- Завдання №1: Галерея зображень + basicLightbox ---------- */
function galleryTask(console) {
  /* Кожен об'єкт — один елемент галереї:
     preview — маленька версія для картки, original — велика для модалки,
     description — текст для alt і підпису у модальному вікні. */
  const images = [
    { preview: 'https://picsum.photos/id/1015/360/200', original: 'https://picsum.photos/id/1015/1280/856', description: 'Гірська річка серед лісу' },
    { preview: 'https://picsum.photos/id/1018/360/200', original: 'https://picsum.photos/id/1018/1280/856', description: 'Гірська долина в літній день' },
    { preview: 'https://picsum.photos/id/1019/360/200', original: 'https://picsum.photos/id/1019/1280/856', description: 'Скелі над морським узбережжям' },
    { preview: 'https://picsum.photos/id/1024/360/200', original: 'https://picsum.photos/id/1024/1280/856', description: 'Птах на тлі природи' },
    { preview: 'https://picsum.photos/id/1043/360/200', original: 'https://picsum.photos/id/1043/1280/856', description: 'Берег озера на заході сонця' },
    { preview: 'https://picsum.photos/id/1039/360/200', original: 'https://picsum.photos/id/1039/1280/856', description: 'Водоспад у гірській ущелині' },
    { preview: 'https://picsum.photos/id/1036/360/200', original: 'https://picsum.photos/id/1036/1280/856', description: 'Засніжені гірські вершини' },
    { preview: 'https://picsum.photos/id/1011/360/200', original: 'https://picsum.photos/id/1011/1280/856', description: 'Каное на тихій воді' },
    { preview: 'https://picsum.photos/id/1016/360/200', original: 'https://picsum.photos/id/1016/1280/856', description: 'Каньйон у променях сонця' },
  ];

  const galleryEl = document.querySelector('ul.gallery');

  /* 1. Розмітка будується з масиву й вставляється одним викликом */
  function createMarkup(items) {
    return items
      .map(
        ({ preview, original, description }) => `
      <li class="gallery-item">
        <a class="gallery-link" href="${original}">
          <img class="gallery-image" src="${preview}" data-source="${original}" alt="${description}" loading="lazy" />
        </a>
      </li>`
      )
      .join('');
  }

  galleryEl.insertAdjacentHTML('beforeend', createMarkup(images));

  /* 2. Делегування: один обробник на ul.gallery */
  galleryEl.addEventListener('click', onGalleryClick);

  function onGalleryClick(event) {
    event.preventDefault(); // не переходимо за посиланням <a>

    // клік між елементами галереї — нічого не відбувається
    if (event.target.nodeName !== 'IMG') return;

    const largeUrl = event.target.dataset.source;
    const description = event.target.alt;
    console.log(largeUrl);

    if (typeof basicLightbox === 'undefined') {
      console.warn('Бібліотека basicLightbox не завантажилась (перевірте інтернет/CDN).');
      return;
    }

    /* 3. Модальне вікно basicLightbox із великим зображенням і підписом */
    const instance = basicLightbox.create(`
      <div class="lightbox-box">
        <img class="lightbox-img" src="${largeUrl}" alt="${description}" />
        <p class="lightbox-caption">${description}</p>
      </div>
    `);
    instance.show();
  }
}

/* ---------- Завдання №2: Форма зворотного зв'язку + localStorage ---------- */
function formTask(console) {
  const STORAGE_KEY = 'feedback-form-state';

  /* Об'єкт стану поза будь-якими функціями */
  let formData = { email: '', message: '' };

  const formEl = document.querySelector('.feedback-form');
  const statusEl = document.getElementById('form-status');

  /* ---- Робота зі сховищем (усе в try/catch: JSON може бути пошкоджений) ---- */
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
    } catch (error) {
      console.error('Не вдалося зберегти дані:', error);
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === null) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch (error) {
      console.error('Не вдалося прочитати дані:', error);
      return null;
    }
  }

  function clearState() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Не вдалося очистити сховище:', error);
    }
  }

  /* ---- 1. Відновлення даних при завантаженні сторінки ---- */
  const saved = loadState();
  if (saved) {
    formData.email = saved.email ?? '';     // ?? — щоб у полях не було "undefined"
    formData.message = saved.message ?? '';
    formEl.elements.email.value = formData.email;
    formEl.elements.message.value = formData.message;
  }

  /* ---- 2. Делегування події input на <form> ---- */
  formEl.addEventListener('input', (event) => {
    const { name, value } = event.target;
    if (!(name in formData)) return;

    formData[name] = value.trim();  // зберігаємо без пробілів по краях
    saveState();                    // обидва поля завжди лежать у сховищі разом
    if (statusEl) statusEl.textContent = '';
  });

  /* ---- 3. Відправлення форми ---- */
  formEl.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!formData.email || !formData.message) {
      alert('Fill please all fields');
      return;
    }

    console.log({ ...formData }); // копія: щоб скидання нижче не змінило вже виведений об'єкт

    clearState();
    formData = { email: '', message: '' };
    formEl.reset();
    if (statusEl) statusEl.textContent = 'Дані відправлено (див. консоль), форму очищено.';
  });
}

/* ---------- Завдання №1 (п. 1): Кошик + пагінація ---------- */
function cartTask() {
  const CART_KEY = 'lab7-cart';
  const CATALOG_PER_PAGE = 6; // елементів на сторінці каталогу
  const CART_PER_PAGE = 3;    // елементів на сторінці кошика

  const products = [
    { id: 1, title: 'Ноутбук', price: 32000, icon: '💻' },
    { id: 2, title: 'Смартфон', price: 18500, icon: '📱' },
    { id: 3, title: 'Навушники', price: 2400, icon: '🎧' },
    { id: 4, title: 'Клавіатура', price: 1800, icon: '⌨️' },
    { id: 5, title: 'Миша', price: 950, icon: '🖱️' },
    { id: 6, title: 'Монітор', price: 8700, icon: '🖥️' },
    { id: 7, title: 'Веб-камера', price: 1300, icon: '📷' },
    { id: 8, title: 'Планшет', price: 14200, icon: '📟' },
    { id: 9, title: 'Смарт-годинник', price: 4600, icon: '⌚' },
    { id: 10, title: 'Колонка', price: 2100, icon: '🔊' },
    { id: 11, title: 'Павербанк', price: 1100, icon: '🔋' },
    { id: 12, title: 'Флешка 128 ГБ', price: 450, icon: '💾' },
    { id: 13, title: 'Роутер', price: 1600, icon: '📡' },
    { id: 14, title: 'Мікрофон', price: 3200, icon: '🎙️' },
  ];

  const rootEl = document.getElementById('cart-app');

  const catalogEl = document.getElementById('catalog-list');
  const catalogPagerEl = document.getElementById('catalog-pager');
  const cartEl = document.getElementById('cart-list');
  const cartPagerEl = document.getElementById('cart-pager');
  const totalEl = document.getElementById('cart-total');
  const countEl = document.getElementById('cart-count');

  let cart = loadCart();           // [{ id, qty }]
  let catalogPage = 1;
  let cartPage = 1;

  /* ---------- сховище ---------- */
  function loadCart() {
    try {
      const data = JSON.parse(localStorage.getItem(CART_KEY));
      return Array.isArray(data) ? data.filter((i) => i && i.id && i.qty > 0) : [];
    } catch (error) {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (error) {
      console.error('Не вдалося зберегти кошик:', error);
    }
  }

  /* ---------- CRUD ---------- */
  const findProduct = (id) => products.find((p) => p.id === id);

  function addToCart(id) {                      // Create / Update
    const item = cart.find((i) => i.id === id);
    if (item) item.qty += 1;
    else cart.push({ id, qty: 1 });
  }

  function changeQty(id, delta) {               // Update
    const item = cart.find((i) => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) removeFromCart(id);
  }

  function removeFromCart(id) {                 // Delete
    cart = cart.filter((i) => i.id !== id);
  }

  /* ---------- пагінація ---------- */
  function paginate(items, page, perPage) {
    const totalPages = Math.max(1, Math.ceil(items.length / perPage));
    const current = Math.min(Math.max(1, page), totalPages);
    const start = (current - 1) * perPage;
    return { pageItems: items.slice(start, start + perPage), current, totalPages };
  }

  function pagerMarkup(kind, current, totalPages) {
    if (totalPages <= 1) return '';
    let html = `<button type="button" class="pager-btn" data-action="page" data-kind="${kind}" data-page="${current - 1}" ${current === 1 ? 'disabled' : ''}>‹</button>`;
    for (let p = 1; p <= totalPages; p += 1) {
      html += `<button type="button" class="pager-btn ${p === current ? 'active' : ''}" data-action="page" data-kind="${kind}" data-page="${p}">${p}</button>`;
    }
    html += `<button type="button" class="pager-btn" data-action="page" data-kind="${kind}" data-page="${current + 1}" ${current === totalPages ? 'disabled' : ''}>›</button>`;
    return html;
  }

  const money = (n) => `${n.toLocaleString('uk-UA')} грн`;

  /* ---------- рендер ---------- */
  function renderCatalog() {
    const { pageItems, current, totalPages } = paginate(products, catalogPage, CATALOG_PER_PAGE);
    catalogPage = current;
    catalogEl.innerHTML = pageItems
      .map(
        (p) => `
      <li class="product-card">
        <div class="product-icon">${p.icon}</div>
        <div class="product-title">${p.title}</div>
        <div class="product-price">${money(p.price)}</div>
        <button type="button" class="action-btn" data-action="add" data-id="${p.id}">У кошик</button>
      </li>`
      )
      .join('');
    catalogPagerEl.innerHTML = pagerMarkup('catalog', current, totalPages);
  }

  function renderCart() {
    const { pageItems, current, totalPages } = paginate(cart, cartPage, CART_PER_PAGE);
    cartPage = current;

    if (cart.length === 0) {
      cartEl.innerHTML = '<li class="cart-empty">Кошик порожній</li>';
    } else {
      cartEl.innerHTML = pageItems
        .map(({ id, qty }) => {
          const p = findProduct(id);
          if (!p) return '';
          return `
        <li class="cart-row">
          <span class="cart-name">${p.icon} ${p.title}</span>
          <span class="cart-qty">
            <button type="button" class="qty-btn" data-action="dec" data-id="${id}" aria-label="Зменшити">−</button>
            <span>${qty}</span>
            <button type="button" class="qty-btn" data-action="inc" data-id="${id}" aria-label="Збільшити">+</button>
          </span>
          <span class="cart-sum">${money(p.price * qty)}</span>
          <button type="button" class="remove-btn" data-action="remove" data-id="${id}" aria-label="Видалити">✕</button>
        </li>`;
        })
        .join('');
    }
    cartPagerEl.innerHTML = pagerMarkup('cart', current, totalPages);

    const total = cart.reduce((sum, { id, qty }) => sum + (findProduct(id)?.price ?? 0) * qty, 0);
    const count = cart.reduce((sum, { qty }) => sum + qty, 0);
    totalEl.textContent = money(total);
    countEl.textContent = count;
  }

  function render() {
    renderCatalog();
    renderCart();
  }

  /* ---------- делегування подій на весь блок ---------- */
  rootEl.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-action]');
    if (!btn || btn.disabled) return;

    const id = Number(btn.dataset.id);
    switch (btn.dataset.action) {
      case 'add':
        addToCart(id);
        break;
      case 'inc':
        changeQty(id, 1);
        break;
      case 'dec':
        changeQty(id, -1);
        break;
      case 'remove':
        removeFromCart(id);
        break;
      case 'clear':
        cart = [];
        break;
      case 'page':
        if (btn.dataset.kind === 'catalog') catalogPage = Number(btn.dataset.page);
        else cartPage = Number(btn.dataset.page);
        break;
      default:
        return;
    }
    saveCart();
    render();
  });

  render();
}

/* =====================================================================
   Запуск завдань по кнопках (службовий код сторінки)
   ===================================================================== */
const TASKS = { gallery: galleryTask, form: formTask, cart: cartTask };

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
  function print(method, args) {
    window.console[method](...args);
    if (!lines) return;

    const row = document.createElement('div');
    row.textContent = args.map(formatValue).join(' ');
    lines.append(row);
    lines.scrollTop = lines.scrollHeight;
  }

  return {
    log: (...args) => print('log', args),
    warn: (...args) => print('warn', args),
    error: (...args) => print('error', args),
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

  block.querySelector('.code-html').textContent = dedent(template);
  block.querySelector('.code-js').textContent = functionBody(task);

  function stop() {
    // закриваємо модальне вікно basicLightbox, якщо воно відкрите
    document.querySelectorAll('.basicLightbox').forEach((el) => el.remove());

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

    demo.innerHTML = template;
    demo.hidden = false;
    if (panel) panel.hidden = false;
    stopBtn.disabled = false;
    runBtn.textContent = '↻ Запустити знову';

    task(createConsole(lines));
  }

  runBtn.addEventListener('click', start);
  stopBtn.addEventListener('click', stop);
}

document.querySelectorAll('.task-block').forEach(setupTask);
