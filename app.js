const queryEl = document.querySelector('#query');
const tasksEl = document.querySelector('#tasks');
const countEl = document.querySelector('#taskCount');
const toastEl = document.querySelector('#toast');

const STORAGE_KEY = 'smart_price_hunter_tasks';

function loadTasks() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || '[]'
        );

        return Array.isArray(saved)
            ? saved.map(item => {
                if (typeof item === 'string') {
                    return {
                        id: String(Date.now() + Math.random()),
                        query: item,
                        filters: {},
                        createdAt: new Date().toISOString()
                    };
                }
                return item;
            })
            : [];
    } catch {
        return [];
    }
}

let tasks = loadTasks();

function saveTasks() {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(tasks)
    );
}

function toast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');

    clearTimeout(toast.timer);

    toast.timer = setTimeout(() => {
        toastEl.classList.remove('show');
    }, 2800);
}

function parseQuery(text) {
    const lower = text.toLowerCase();
    const filters = {};

    // Бюджет
    const budget = text.match(
        /(?:до|не дороже|максимум)\s*([\d\s.,]+)\s*(?:сум|сўм)?/i
    );

    if (budget) {
        const price = budget[1].replace(/[^\d]/g, '');

        if (price) {
            filters.maxPrice = Number(price);
        }
    }

    // Размер
    const size = lower.match(
        /размер\s*(\d{1,2}(?:[.,]\d)?)/i
    );

    if (size) {
        filters.size = size[1].replace(',', '.');
    }

    // Цвет
    const colors = [
        ['чёрный', 'чёрн'],
        ['черный', 'черн'],
        ['белый', 'бел'],
        ['серый', 'сер'],
        ['синий', 'син'],
        ['красный', 'красн'],
        ['зелёный', 'зел'],
        ['хаки', 'хаки'],
        ['оливковый', 'оливк']
    ];

    for (const [name, key] of colors) {
        if (lower.includes(name) ||
            (name === 'хаки' && lower.includes('хаки'))) {
            filters.color = name;
            break;
        }
    }

    // Бренд
    const brands = [
        'Nike',
        'Adidas',
        'Puma',
        'Reebok',
        'New Balance',
        'Asics',
        'Samsung',
        'Apple',
        'Xiaomi',
        'Sony',
        'Bosch',
        'HP',
        'Lenovo'
    ];

    const brand = brands.find(item =>
        lower.includes(item.toLowerCase())
    );

    if (brand) {
        filters.brand = brand;
    }

    // Категория
    if (/кроссов|кед|ботин|обув/i.test(lower)) {
        filters.category = 'Обувь';
    } else if (/телефон|смартфон/i.test(lower)) {
        filters.category = 'Смартфоны';
    } else if (/ноутбук/i.test(lower)) {
        filters.category = 'Ноутбуки';
    } else if (/телевизор/i.test(lower)) {
        filters.category = 'Телевизоры';
    }

    return filters;
}

function formatPrice(price) {
    return new Intl.NumberFormat('ru-RU').format(price) + ' сум';
}

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}

function render() {
    countEl.textContent = tasks.length;
    tasksEl.replaceChildren();

    if (!tasks.length) {
        const empty = createElement('div', 'empty-state');

        empty.innerHTML = `
            <div class="empty-icon">⌕</div>
            <strong>Пока ничего не отслеживается</strong>
            <p>Добавь первый запрос — он появится здесь.</p>
        `;

        tasksEl.append(empty);
        return;
    }

    tasks.forEach(task => {
        const card = createElement('article', 'task');

        const top = createElement('div', 'task-top');

        const title = createElement(
            'div',
            'task-title',
            task.query
        );

        const badge = createElement(
            'span',
            'demo-tag',
            'ПОДГОТОВЛЕНО'
        );

        top.append(title, badge);

        const note = createElement(
            'div',
            'task-note',
            'Поисковый запрос сохранён на устройстве.'
        );

        const filters = task.filters || {};
        const details = [];

        if (filters.brand) {
            details.push('Бренд: ' + filters.brand);
        }

        if (filters.category) {
            details.push('Категория: ' + filters.category);
        }

        if (filters.color) {
            details.push('Цвет: ' + filters.color);
        }

        if (filters.size) {
            details.push('Размер: ' + filters.size);
        }

        if (filters.maxPrice) {
            details.push(
                'Бюджет: до ' + formatPrice(filters.maxPrice)
            );
        }

        const filterInfo = createElement(
            'div',
            'task-note',
            details.length
                ? details.join(' · ')
                : 'Дополнительные фильтры не определены.'
        );

        const actions = createElement('div', 'task-actions');

        const status = createElement(
            'span',
            'task-note',
            'Ожидает подключения каталога Uzum'
        );

        const remove = createElement(
            'button',
            '',
            'Удалить'
        );

        remove.addEventListener('click', () => {
            tasks = tasks.filter(item => item.id !== task.id);

            saveTasks();
            render();

            toast('Задача удалена.');
        });

        actions.append(status, remove);

        card.append(top, note, filterInfo, actions);

        tasksEl.append(card);
    });
}

// Добавление поисковой задачи
document.querySelector('#searchBtn')
    .addEventListener('click', () => {

        const value = queryEl.value.trim();

        if (!value) {
            toast('Напиши, какой товар нужно найти.');
            queryEl.focus();
            return;
        }

        const task = {
            id: String(Date.now() + Math.random()),
            query: value,
            filters: parseQuery(value),
            createdAt: new Date().toISOString()
        };

        tasks.unshift(task);

        saveTasks();

        queryEl.value = '';

        render();

        toast('Поисковая задача сохранена!');
    });

// Поддержка PWA
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker
            .register('./sw.js')
            .catch(error => {
                console.error('Service Worker:', error);
            });
    });
}

render();
