 
// 1. РАБОТА С DOM - Получение элементов

const menuToggle = document.getElementById('menu-toggle');
const navbar = document.querySelector('.navbar');
const modalToggle = document.getElementById('modal-toggle');
const modal = document.querySelector('.modal');
const form = document.querySelector('form');
const contactForm = document.querySelector('.contact-form');
const serviceCards = document.querySelectorAll('.service-card');
const galleryItems = document.querySelectorAll('.gallery-item');
const body = document.body;


// 2. ЛОКАЛЬНОЕ ХРАНИЛИЩЕ - Инициализация

// Сохранение и загрузка темы
function initTheme() {
    const savedTheme = localStorage.getItem('shkatelov-theme');
    if (savedTheme === 'light') {
        body.classList.add('light-theme');
    }
}

// Сохранение данных формы
function saveFormData() {
    const formData = {
        name: document.getElementById('name')?.value || '',
        email: document.getElementById('email')?.value || '',
        phone: document.getElementById('phone')?.value || '',
        message: document.getElementById('message')?.value || '',
        timestamp: new Date().toISOString()
    };
    localStorage.setItem('shkatelov-form-draft', JSON.stringify(formData));
}

// Загрузка сохраненных данных формы
function loadFormData() {
    const savedData = localStorage.getItem('shkatelov-form-draft');
    if (savedData && form) {
        try {
            const data = JSON.parse(savedData);
            const nameInput = document.getElementById('name');
            const emailInput = document.getElementById('email');
            const phoneInput = document.getElementById('phone');
            const messageInput = document.getElementById('message');
            
            if (nameInput) nameInput.value = data.name || '';
            if (emailInput) emailInput.value = data.email || '';
            if (phoneInput) phoneInput.value = data.phone || '';
            if (messageInput) messageInput.value = data.message || '';
        } catch (e) {
            console.error('Ошибка загрузки данных формы:', e);
        }
    }
}


// 3. СОБЫТИЯ - Прокрутка страницы

let isScrolling = false;
window.addEventListener('scroll', () => {
    if (!isScrolling) {
        window.requestAnimationFrame(() => {
            if (window.scrollY > 100) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
            isScrolling = false;
        });
        isScrolling = true;
    }
});


// 4. МОДАЛЬНОЕ ОКНО - Управление

// Закрытие модального окна по клику вне его
if (modal) {
    const modalOverlay = modal.querySelector('.modal-overlay');
    if (modalOverlay) {
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) {
                modalToggle.checked = false;
            }
        });
    }
}

// Закрытие модального окна по клавише Escape
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalToggle && modalToggle.checked) {
        modalToggle.checked = false;
    }
    
    // Дополнительно: закрытие мобильного меню по Escape
    if (e.key === 'Escape' && menuToggle && menuToggle.checked) {
        menuToggle.checked = false;
    }
});


// 5. ФОРМЫ + ВАЛИДАЦИЯ

// Функция валидации email
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Функция валидации телефона
function validatePhone(phone) {
    const digits = phone.replace(/\D/g, '');
    return digits.length >= 10;
}

// Показ ошибки
function showError(input, message) {
    const formGroup = input.closest('.form-group');
    const errorElement = formGroup.querySelector('.error');
    
    input.classList.add('invalid');
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }
}

// Скрытие ошибки
function hideError(input) {
    const formGroup = input.closest('.form-group');
    const errorElement = formGroup.querySelector('.error');
    
    input.classList.remove('invalid');
    if (errorElement) {
        errorElement.style.display = 'none';
    }
}

// Валидация поля в реальном времени
function validateField(input) {
    const value = input.value.trim();
    const fieldName = input.name;
    
    hideError(input);
    
    if (!value) {
        showError(input, 'Это поле обязательно для заполнения');
        return false;
    }
    
    switch (fieldName) {
        case 'name':
            if (value.length < 2) {
                showError(input, 'Имя должно содержать минимум 2 символа');
                return false;
            }
            break;
            
        case 'email':
            if (!validateEmail(value)) {
                showError(input, 'Введите корректный email адрес');
                return false;
            }
            break;
            
        case 'phone':
            if (!validatePhone(value)) {
                showError(input, 'Введите корректный номер телефона (минимум 10 цифр)');
                return false;
            }
            break;
            
        case 'message':
            if (value.length < 10) {
                showError(input, 'Сообщение должно содержать минимум 10 символов');
                return false;
            }
            break;
    }
    
    return true;
}

// События INPUT для полей формы
if (form) {
    const inputs = form.querySelectorAll('input, textarea');
    
    inputs.forEach(input => {
        // Валидация при вводе
        input.addEventListener('input', (e) => {
            validateField(e.target);
            saveFormData(); // Сохранение при каждом изменении
        });
        
        // Валидация при потере фокуса
        input.addEventListener('blur', (e) => {
            if (e.target.value.trim()) {
                validateField(e.target);
            }
        });
    });
}

// Обработка отправки формы
if (form) {
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const nameInput = document.getElementById('name');
        const emailInput = document.getElementById('email');
        const phoneInput = document.getElementById('phone');
        const messageInput = document.getElementById('message');
        
        let isValid = true;
        
        // Валидация всех полей
        if (nameInput && !validateField(nameInput)) isValid = false;
        if (emailInput && !validateField(emailInput)) isValid = false;
        if (phoneInput && !validateField(phoneInput)) isValid = false;
        if (messageInput && !validateField(messageInput)) isValid = false;
        
        if (isValid) {
            // Показ лоадера
            showLoader();
            
            // Сохранение данных в localStorage
            const submissionData = {
                name: nameInput.value,
                email: emailInput.value,
                phone: phoneInput.value,
                message: messageInput.value,
                submittedAt: new Date().toISOString()
            };
            
            // Получение всех отправок
            let submissions = JSON.parse(localStorage.getItem('shkatelov-submissions') || '[]');
            submissions.push(submissionData);
            localStorage.setItem('shkatelov-submissions', JSON.stringify(submissions));
            
            // Имитация отправки (замените на реальную отправку)
            setTimeout(() => {
                hideLoader();
                
                // Открытие модального окна
                modalToggle.checked = true;
                
                // Очистка формы
                form.reset();
                
                // Удаление черновика
                localStorage.removeItem('shkatelov-form-draft');
                
                // Фокус на кнопке закрытия модального окна
                setTimeout(() => {
                    const modalCloseBtn = modal.querySelector('.btn-primary');
                    if (modalCloseBtn) modalCloseBtn.focus();
                }, 300);
            }, 1500);
        }
    });
}


// 6. LOADER / SPINNER

function showLoader() {
    // Создание лоадера
    let loader = document.querySelector('.form-loader');
    
    if (!loader && contactForm) {
        loader = document.createElement('div');
        loader.className = 'form-loader';
        loader.innerHTML = `
            <div class="spinner"></div>
            <p>Отправка заявки...</p>
        `;
        
        // Добавление стилей для лоадера
        const style = document.createElement('style');
        style.textContent = `
            .form-loader {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.9);
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                z-index: 9999;
                animation: fadeIn 0.3s ease;
            }
            
            .spinner {
                width: 60px;
                height: 60px;
                border: 4px solid rgba(220, 38, 38, 0.2);
                border-top-color: #dc2626;
                border-radius: 50%;
                animation: spin 1s linear infinite;
            }
            
            .form-loader p {
                color: #fff;
                font-size: 18px;
                margin-top: 20px;
            }
            
            @keyframes spin {
                to { transform: rotate(360deg); }
            }
        `;
        
        if (!document.querySelector('style[data-loader]')) {
            style.setAttribute('data-loader', 'true');
            document.head.appendChild(style);
        }
        
        document.body.appendChild(loader);
    } else if (loader) {
        loader.style.display = 'flex';
    }
}

function hideLoader() {
    const loader = document.querySelector('.form-loader');
    if (loader) {
        loader.style.display = 'none';
    }
}


// 7. РАБОТА С ДАННЫМИ - Массивы и объекты

// Массив с проектами/достижениями компании
const projects = [
    {
        id: 1,
        title: 'Фестиваль "Рок над Влтавой"',
        description: 'Установка главной сцены для 50,000 зрителей',
        image: 'cons2.jpg',
        category: 'festival',
        date: '2024-08-15'
    },
    {
        id: 2,
        title: 'Концерт в O2 Arena',
        description: 'Полное техническое оснащение арены',
        image: 'svet.jpg',
        category: 'concert',
        date: '2024-09-20'
    },
    {
        id: 3,
        title: 'Корпоративная вечеринка JS Corp',
        description: 'Создание уникальной сценической конструкции',
        image: 'jscorp1.jpg',
        category: 'corporate',
        date: '2024-10-05'
    },
    {
        id: 4,
        title: 'Новогодний фестиваль на площади',
        description: 'Масштабная установка с пиротехникой',
        image: 'jscons1.jpg',
        category: 'festival',
        date: '2024-12-31'
    },
    {
        id: 5,
        title: 'Рок-фестиваль "Огни большого города"',
        description: 'Масштабная установка с пиротехникой',
        image: 'jscons5.jpg',
        category: 'festival',
        date: '2025-10-17'
    },
    {
        id: 6,
        title: 'Рок-фестиваль "Гром в горах"',
        description: 'Масштабная установка с пиротехникой',
        image: 'jscons7.jpg',
        category: 'festival',
        date: '2025-5-04'
    },
    {
        id: 7,
        title: 'Рок-фестиваль "городские легенды"',
        description: 'Масштабная установка с пиротехникой',
        image: 'jscons8.jpg',
        category: 'festival',
        date: '2025-04-12'
    },
    {
        id: 8,
        title: 'Фестиваль "Звезды на сцене"',
        description: 'Масштабная установка с пиротехникой',
        image: 'jscons11.jpg',
        category: 'festival',
        date: '2024-10-01'
    },
    {
        id: 9,
        title: 'Концерт на крыше небоскреба',
        description: 'Полное техническое оснащение арены',
        image: 'jscons9.jpg',
        category: 'concert',
        date: '2024-08-25'
    },
    {
        id: 10,
        title: 'Концерт с участием мировых звезд',
        description: 'Полное техническое оснащение арены',
        image: 'jscons12.jpg',
        category: 'concert',
        date: '2025-07-20'
    },
    {
        id: 11,
        title: 'Концерт на открытом стадионе',
        description: 'Полное техническое оснащение арены',
        image: 'jscons2.jpg',
        category: 'concert',
        date: '2025-07-20'
    },
    {
        id: 12,
        title: 'Мировое турне известной группы',
        description: 'Полное техническое оснащение арены',
        image: 'jscons3.jpg',
        category: 'concert',
        date: '2025-11-02'
    },
    {
        id: 13,
        title: 'Концерт Адель в Праге',
        description: 'Полное техническое оснащение арены',
        image: 'jscons6.jpg',
        category: 'concert',
        date: '2024-10-08'
    },
    {
        id: 14,
        title: 'Сьемки музыкального клипа',
        description: 'Создание уникальной сценической конструкции',
        image: 'jscorp2.jpg',
        category: 'corporate',
        date: '2025-11-15'
    },
    {
        id: 15,
        title: 'Девичник для IT-компании',
        description: 'Создание уникальной сценической конструкции',
        image: 'jscorp3.jpg',
        category: 'corporate',
        date: '2025-12-01'
    }
    ,
    {
        id: 16,
        title: 'Пресс-конференция для стартапа',
        description: 'Создание уникальной сценической конструкции',
        image: 'jscorp4.jpg',
        category: 'corporate',
        date: '2025-03-23'
    }
    

   
];

// Функция создания карточки проекта
function createProjectCard(project) {
    const card = document.createElement('div');
    card.className = 'gallery-item';
    card.setAttribute('data-category', project.category);
    card.setAttribute('data-id', project.id);
    
    card.innerHTML = `
        <img src="${project.image}" alt="${project.title}" loading="lazy">
        <div class="gallery-overlay">
            <p>${project.title}</p>
            <span class="project-date">${formatDate(project.date)}</span>
        </div>
    `;
    
    // Добавление анимации при клике
    card.addEventListener('click', () => {
        card.style.transform = 'scale(0.95)';
        setTimeout(() => {
            card.style.transform = '';
        }, 200);
    });
    
    return card;
}

// Форматирование даты
function formatDate(dateString) {
    const date = new Date(dateString);
    const months = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

// Добавление проектов в галерею (если находимся на главной странице)
function initProjectGallery() {
    const gallery = document.querySelector('.gallery');
    
    if (gallery && window.location.pathname.includes('index.html') || window.location.pathname === '/') {
        // Очистка существующих элементов
        gallery.innerHTML = '';
        
        // Добавление первых 2 проектов на главной странице
        projects.slice(0, 6).forEach(project => {
            gallery.appendChild(createProjectCard(project));
        });
    }
}


// 8. ФИЛЬТРАЦИЯ ДАННЫХ 

// Создание кнопок фильтрации
function createFilterButtons() {
    const gallery = document.querySelector('.gallery');
    if (!gallery) return;
    
    const filterContainer = document.createElement('div');
    filterContainer.className = 'filter-buttons';
    filterContainer.innerHTML = `
        <button class="filter-btn active" data-filter="all">Все проекты</button>
        <button class="filter-btn" data-filter="festival">Фестивали</button>
        <button class="filter-btn" data-filter="concert">Концерты</button>
        <button class="filter-btn" data-filter="corporate">Корпоративы</button>
    `;
    
    // Добавление стилей для кнопок фильтра
    const style = document.createElement('style');
    style.textContent = `
        .filter-buttons {
            display: flex;
            gap: 15px;
            justify-content: center;
            margin-bottom: 40px;
            flex-wrap: wrap;
        }
        
        .filter-btn {
            padding: 12px 30px;
            background: linear-gradient(135deg, #111 0%, #1a1a1a 100%);
            color: #fff;
            border: 2px solid rgba(220, 38, 38, 0.3);
            border-radius: 50px;
            cursor: pointer;
            font-size: 16px;
            font-weight: 600;
            transition: all 0.3s ease;
        }
        
        .filter-btn:hover {
            border-color: #dc2626;
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(220, 38, 38, 0.3);
        }
        
        .filter-btn.active {
            background: linear-gradient(135deg, #dc2626, #991b1b);
            border-color: #dc2626;
        }
        
        .project-date {
            display: block;
            font-size: 14px;
            opacity: 0.8;
            margin-top: 5px;
        }
        
        .gallery-item.hidden {
            display: none;
        }
    `;
    
    if (!document.querySelector('style[data-filter]')) {
        style.setAttribute('data-filter', 'true');
        document.head.appendChild(style);
    }
    
    gallery.parentElement.insertBefore(filterContainer, gallery);
    
    // Обработка кликов по кнопкам фильтра
    const filterBtns = filterContainer.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter;
            
            // Обновление активной кнопки
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Фильтрация проектов
            filterProjects(filter);
        });
    });
}

// Фильтрация проектов
function filterProjects(category) {
    const gallery = document.querySelector('.gallery');
    if (!gallery) return;
    
    // Очистка галереи
    gallery.innerHTML = '';
    
    // Фильтрация массива проектов
    const filtered = category === 'all' 
        ? projects 
        : projects.filter(project => project.category === category);
    
    // Добавление отфильтрованных проектов
    filtered.forEach((project, index) => {
        const card = createProjectCard(project);
        card.style.animationDelay = `${index * 0.1}s`;
        gallery.appendChild(card);
    });
    
    // Показ сообщения, если нет проектов
    if (filtered.length === 0) {
        gallery.innerHTML = '<p style="text-align: center; padding: 40px; color: #9ca3af;">Проектов в этой категории пока нет</p>';
    }
}


// 9. ИНТЕРАКТИВНОСТЬ КАРТОЧЕК УСЛУГ

serviceCards.forEach(card => {
    // Эффект наведения с изменением контента
    card.addEventListener('mouseenter', () => {
        card.style.transform = 'translateY(-10px) scale(1.02)';
    });
    
    card.addEventListener('mouseleave', () => {
        card.style.transform = '';
    });
    
    // Клик по карточке
    card.addEventListener('click', () => {
        const serviceName = card.querySelector('h3').textContent;
        
        // Прокрутка к форме
        if (contactForm) {
            contactForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
            
            // Заполнение сообщения в форме
            setTimeout(() => {
                const messageField = document.getElementById('message');
                if (messageField) {
                    messageField.value = `Здравствуйте! Меня интересует услуга: ${serviceName}. `;
                    messageField.focus();
                    saveFormData();
                }
            }, 500);
        }
    });
});


// 10. ПЕРЕКЛЮЧЕНИЕ ТЕМЫ 

function createThemeToggle() {
    const themeToggle = document.createElement('button');
    themeToggle.className = 'theme-toggle';
    themeToggle.innerHTML = `
        <span class="theme-icon">🌙</span>
    `;
    themeToggle.setAttribute('aria-label', 'Переключить тему');
    themeToggle.title = 'Переключить тему';
    
    // Добавление стилей
    const style = document.createElement('style');
    style.textContent = `
        .theme-toggle {
            position: fixed;
            bottom: 30px;
            right: 30px;
            width: 60px;
            height: 60px;
            background: linear-gradient(135deg, #dc2626, #991b1b);
            border: none;
            border-radius: 50%;
            cursor: pointer;
            font-size: 24px;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 4px 20px rgba(220, 38, 38, 0.4);
            transition: all 0.3s ease;
            z-index: 999;
        }
        
        .theme-toggle:hover {
            transform: scale(1.1) rotate(15deg);
            box-shadow: 0 6px 30px rgba(220, 38, 38, 0.6);
        }
        
        .theme-icon {
            transition: transform 0.3s ease;
            
        }
        
        body.light-theme {
            background: #f9fafb;
            color: #111;
        }
        
        body.light-theme .navbar.scrolled {
            background: rgba(255, 255, 255, 0.98);
        }
        
        body.light-theme .nav-link {
            color: #111;
            
        }
        
        body.light-theme .hero-overlay {
            background: linear-gradient(to bottom, rgba(255, 255, 255, 0.7), rgba(255, 255, 255, 0.5), rgba(255, 255, 255, 0.9));
        }
        
        body.light-theme .feature-card,
        body.light-theme .service-card,
        body.light-theme .contact-form,
        body.light-theme .modal-content {
            background: linear-gradient(135deg, #fff 0%, #f3f4f6 100%);
            color: #111;
        }
        
        body.light-theme .feature-card h3,
        body.light-theme .service-content h3,
        body.light-theme .contact-form h2,
        body.light-theme .modal-content h3 {
            color: #111;
        }
        
        body.light-theme .form-group input,
        body.light-theme .form-group textarea {
            background: #fbf9f9ff;
            color: #111;
        }
        
        @media (max-width: 768px) {
            .theme-toggle {
                width: 50px;
                height: 50px;
                bottom: 20px;
                right: 20px;
                font-size: 20px;
            }
            .theme-toggle:hover {
                transform: scale(1.1) rotate(15deg);
                box-shadow: 0 6px 30px rgba(220, 38, 38, 0.6);
            }
        }
    `;
    
    if (!document.querySelector('style[data-theme]')) {
        style.setAttribute('data-theme', 'true');
        document.head.appendChild(style);
    }
    
    document.body.appendChild(themeToggle);
    
    // Обработчик переключения темы
    themeToggle.addEventListener('click', () => {
        body.classList.toggle('light-theme');
        const isLight = body.classList.contains('light-theme');
        
        themeToggle.querySelector('.theme-icon').textContent = isLight ? '☀️' : '🌙';
        themeToggle.querySelector('.theme-icon').style.transform = 'rotate(360deg)';
        
        setTimeout(() => {
            themeToggle.querySelector('.theme-icon').style.transform = '';
        }, 300);
        
        // Сохранение в localStorage
        localStorage.setItem('shkatelov-theme', isLight ? 'light' : 'dark');
    });
    
    // Установка правильной иконки при загрузке
    const savedTheme = localStorage.getItem('shkatelov-theme');
    if (savedTheme === 'light') {
        themeToggle.querySelector('.theme-icon').textContent = '☀️';
    }
}





// 12. ИНИЦИАЛИЗАЦИЯ ПРИ ЗАГРУЗКЕ СТРАНИЦЫ

document.addEventListener('DOMContentLoaded', () => {
    // Инициализация темы
    initTheme();
    
    // Загрузка данных формы
    loadFormData();
    
    // Инициализация галереи проектов
    initProjectGallery();
    
    // Создание кнопок фильтрации (только на главной)
    if (window.location.pathname.includes('index.html') || window.location.pathname === '/') {
        createFilterButtons();
    }
    
    // Создание переключателя темы
    createThemeToggle();
    
    // Показ статистики в консоли
    showSubmissionStats();
    
    // Анимация появления элементов при прокрутке
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Наблюдение за элементами
    document.querySelectorAll('.feature-card, .service-card, .gallery-item').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
    
    console.log('🎸 SHKATELOV CREW - Сайт загружен и готов к работе!');
});




