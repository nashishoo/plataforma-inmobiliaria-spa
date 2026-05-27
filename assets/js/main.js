import { properties } from './properties.js';

/* =============== SHOW MENU =============== */
const navMenu = document.getElementById('nav-menu'),
    navToggle = document.getElementById('nav-toggle'),
    navClose = document.getElementById('nav-close'),
    header = document.getElementById('header');

if (navToggle) {
    navToggle.addEventListener('click', () => {
        navMenu.classList.add('show-menu');
        header.classList.add('menu-open');
    });
}

if (navClose) {
    navClose.addEventListener('click', () => {
        navMenu.classList.remove('show-menu');
        header.classList.remove('menu-open');
    });
}

/* =============== REMOVE MENU MOBILE =============== */
const navLink = document.querySelectorAll('.nav__link');

const linkAction = () => {
    navMenu.classList.remove('show-menu');
    header.classList.remove('menu-open');
};
navLink.forEach(n => n.addEventListener('click', linkAction));

/* =============== DOM ELEMENTS =============== */
const propertyGrid = document.getElementById('property-grid');
const modal = document.getElementById('property-modal');
const closeModalBtn = document.getElementById('close-modal');
const modalTitle = document.getElementById('modal-title');
const modalPrice = document.getElementById('modal-price');
const modalDesc = document.getElementById('modal-desc');
const modalFeatures = document.getElementById('modal-features');
const modalSwiperWrapper = document.getElementById('modal-swiper-wrapper');
const modalWhatsapp = document.getElementById('modal-whatsapp');
const modalBlueprint = document.getElementById('modal-blueprint');
const modalMap = document.getElementById('modal-map');

// Video elements
const modalVideoContainer = document.getElementById('modal-video-container');
const modalVideo = document.getElementById('modal-video');

// Search & Filter elements
const searchInput = document.getElementById('search-input');
const searchClear = document.getElementById('search-clear');
const filterDropdown = document.getElementById('filter-dropdown');
const resultsCount = document.getElementById('results-count');

let modalSwiperInstance = null;
let currentFilter = 'all';
let currentSearch = '';

/* =============== NORMALIZE TEXT FOR SEARCH =============== */
const normalize = (str) => {
    return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
};

/* =============== RENDER PROPERTIES =============== */
const renderProperties = () => {
    let filteredProps = [...properties];

    // Filter by type
    if (currentFilter !== 'all') {
        filteredProps = filteredProps.filter(prop => prop.type === currentFilter);
    }

    // Filter by search text (searches title, location, description)
    if (currentSearch.trim() !== '') {
        const query = normalize(currentSearch.trim());
        filteredProps = filteredProps.filter(prop => {
            return normalize(prop.title).includes(query) ||
                   normalize(prop.locationShort).includes(query) ||
                   normalize(prop.description).includes(query) ||
                   normalize(prop.price).includes(query);
        });
    }

    // Sort: available first, sold last
    filteredProps.sort((a, b) => {
        if (a.status === 'sold' && b.status !== 'sold') return 1;
        if (a.status !== 'sold' && b.status === 'sold') return -1;
        return 0;
    });

    // Update results counter
    const total = filteredProps.length;
    if (currentSearch.trim() || currentFilter !== 'all') {
        const typeLabel = currentFilter === 'all' ? '' : ` en "${filterDropdown.options[filterDropdown.selectedIndex].text}"`;
        resultsCount.textContent = `${total} propiedad${total !== 1 ? 'es' : ''} encontrada${total !== 1 ? 's' : ''}${typeLabel}`;
    } else {
        resultsCount.textContent = `${total} propiedades disponibles`;
    }

    if (filteredProps.length === 0) {
        propertyGrid.innerHTML = `
            <div style="text-align: center; grid-column: 1/-1; padding: 4rem 2rem;">
                <i class='bx bx-search-alt' style="font-size: 3rem; color: var(--text-color-light); margin-bottom: 1rem; display: block;"></i>
                <p style="color: var(--text-color-light); font-weight: 500; font-size: 1.05rem; margin-bottom: 0.5rem;">
                    No se encontraron propiedades
                </p>
                <p style="color: var(--text-color-light); font-size: 0.9rem;">
                    Intenta con otra búsqueda o cambia el filtro.
                </p>
            </div>
        `;
        return;
    }

    propertyGrid.innerHTML = filteredProps.map(prop => {
        const isSold = prop.status === 'sold';
        const typeLabel = prop.type === 'casa' ? 'Casa' : (prop.type === 'terreno' ? 'Terreno' : 'Parcela');

        return `
            <article class="popular__card ${isSold ? 'sold-card' : ''}" data-id="${prop.id}">
                <div class="popular__img-wrapper">
                    <img src="${prop.images[0]}" alt="${prop.title}" class="popular__img" loading="lazy">
                    <span class="card-type-badge">${typeLabel}</span>
                    ${isSold
                        ? '<span class="card-badge badge-sold">Vendido</span>'
                        : '<span class="card-badge">En Venta</span>'}
                </div>

                <div class="popular__data">
                    <h3 class="popular__title">${prop.title}</h3>
                    <h2 class="popular__price">${prop.price}</h2>
                    <p class="popular__location" style="font-size: 0.85rem; color: var(--text-color-light); margin-bottom: 0.75rem; display: flex; align-items: center; gap: 0.25rem;">
                        <i class='bx bx-map' style="color: var(--first-color);"></i> ${prop.locationShort}
                    </p>
                    
                    <!-- Quick Rich Specs -->
                    <div class="card-specs" style="display: flex; flex-wrap: wrap; gap: 0.4rem; margin-bottom: 1.25rem; margin-top: 0.25rem;">
                        ${prop.features.slice(0, 3).map(feat => {
                            let icon = "";
                            const fLower = feat.toLowerCase();
                            if (fLower.includes('area') || fLower.includes('mt2') || fLower.includes('m2') || fLower.includes('metros')) {
                                icon = "<i class='bx bx-area' style='color: var(--first-color); font-size: 0.85rem;'></i>";
                            } else if (fLower.includes('rol')) {
                                icon = "<i class='bx bx-file' style='color: var(--first-color); font-size: 0.85rem;'></i>";
                            } else if (fLower.includes('agua') || fLower.includes('luz') || fLower.includes('urb')) {
                                icon = "<i class='bx bx-plug' style='color: var(--first-color); font-size: 0.85rem;'></i>";
                            } else {
                                icon = "<i class='bx bx-check-circle' style='color: var(--first-color); font-size: 0.85rem;'></i>";
                            }
                            return `
                                <span style="font-size: 0.7rem; background-color: #f8fafc; color: var(--text-color); padding: 0.2rem 0.5rem; border-radius: 0.25rem; font-weight: 500; border: 1px solid #e2e8f0; display: inline-flex; align-items: center; gap: 0.25rem; letter-spacing: 0.2px;">
                                    ${icon} ${feat}
                                </span>
                            `;
                        }).join('')}
                    </div>

                    <div style="margin-top: auto; padding-top: 0.5rem;">
                        <button class="button" style="width: 100%; padding: 0.75rem;">
                            ${isSold ? 'Ver Ficha' : 'Ver Detalles'}
                        </button>
                    </div>
                </div>
            </article>
        `;
    }).join('');
};

/* =============== SEARCH & FILTER LOGIC =============== */

// Debounce helper for live search
let searchTimeout;
searchInput.addEventListener('input', () => {
    clearTimeout(searchTimeout);
    const val = searchInput.value;

    // Toggle clear button visibility
    searchClear.style.display = val.length > 0 ? 'flex' : 'none';

    searchTimeout = setTimeout(() => {
        currentSearch = val;
        renderProperties();
    }, 250); // 250ms debounce for snappy feel
});

searchClear.addEventListener('click', () => {
    searchInput.value = '';
    searchClear.style.display = 'none';
    currentSearch = '';
    searchInput.focus();
    renderProperties();
});

// Dropdown filter
filterDropdown.addEventListener('change', () => {
    currentFilter = filterDropdown.value;
    renderProperties();
});

/* =============== MODAL LOGIC =============== */
const openModal = (id) => {
    const prop = properties.find(p => p.id === id);
    if (!prop) return;

    modalTitle.textContent = prop.title;
    modalPrice.textContent = prop.price;
    modalDesc.textContent = prop.description;

    modalFeatures.innerHTML = prop.features.map(feat => `
        <span class="feature-tag">${feat}</span>
    `).join('');

    modalWhatsapp.href = `https://wa.me/56932446513?text=Hola,%20me%20interesa%20la%20propiedad%20"${encodeURIComponent(prop.title)}"%20que%20vi%20en%20su%20sitio%20web.`;

    if (prop.brochureLink && prop.brochureLink !== '#' && prop.brochureLink !== '') {
        modalBlueprint.style.display = 'inline-flex';
        modalBlueprint.href = prop.brochureLink;
    } else {
        modalBlueprint.style.display = 'none';
    }

    if (prop.mapLink && prop.mapLink !== '#' && prop.mapLink !== '') {
        modalMap.style.display = 'inline-flex';
        modalMap.href = prop.mapLink;
    } else {
        modalMap.style.display = 'none';
    }

    if (prop.videoLink && prop.videoLink !== '#' && prop.videoLink !== '') {
        modalVideoContainer.style.display = 'block';
        modalVideo.src = prop.videoLink;
    } else {
        modalVideoContainer.style.display = 'none';
        modalVideo.src = '';
    }

    modalSwiperWrapper.innerHTML = prop.images.map(img => `
        <div class="swiper-slide">
             <img src="${img}" alt="Imagen de ${prop.title}" class="modal-img">
        </div>
    `).join('');

    modal.classList.add('modal-active');
    document.body.style.overflow = 'hidden';

    if (modalSwiperInstance) {
        modalSwiperInstance.destroy(true, true);
    }

    modalSwiperInstance = new Swiper(".mySwiperModal", {
        spaceBetween: 10,
        observer: true,
        observeParents: true,
        navigation: {
            nextEl: ".swiper-button-next",
            prevEl: ".swiper-button-prev",
        },
        pagination: {
            el: ".swiper-pagination",
            clickable: true,
        },
    });
};

const closeModal = () => {
    modal.classList.remove('modal-active');
    document.body.style.overflow = 'auto';
    modalVideo.src = '';
};

// Event delegation for card clicks
propertyGrid.addEventListener('click', (e) => {
    const card = e.target.closest('.popular__card');
    if (card) {
        const id = card.getAttribute('data-id');
        openModal(id);
    }
});

closeModalBtn.addEventListener('click', closeModal);
modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('modal-active')) {
        closeModal();
    }
});

/* =============== HEADER SCROLL, SCROLL-UP & SCROLL-ACTIVE =============== */
const scrollHeader = () => {
    const header = document.getElementById('header');
    if (window.scrollY >= 50) {
        header.classList.add('header-scroll');
    } else {
        header.classList.remove('header-scroll');
    }
};
window.addEventListener('scroll', scrollHeader);

const scrollUp = () => {
    const scrollUpBtn = document.getElementById('scroll-up');
    if (window.scrollY >= 350) {
        scrollUpBtn.classList.add('show-scroll');
    } else {
        scrollUpBtn.classList.remove('show-scroll');
    }
};
window.addEventListener('scroll', scrollUp);

// Scrollspy
const sections = document.querySelectorAll('section[id]');
const scrollActive = () => {
    const scrollY = window.pageYOffset;

    sections.forEach(current => {
        const sectionHeight = current.offsetHeight,
            sectionTop = current.offsetTop - 100,
            sectionId = current.getAttribute('id'),
            sectionsClass = document.querySelector(`.nav__menu a[href*='${sectionId}']`);

        if (sectionsClass) {
            if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                sectionsClass.classList.add('active-link');
            } else {
                sectionsClass.classList.remove('active-link');
            }
        }
    });
};
window.addEventListener('scroll', scrollActive);

/* =============== SMOOTH SCROLL WITH OFFSET (for floating nav) =============== */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;

        const target = document.querySelector(targetId);
        if (target) {
            e.preventDefault();
            const offsetTop = target.getBoundingClientRect().top + window.scrollY - 100;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

/* =============== CONTACT FORM TO WHATSAPP =============== */
const contactForm = document.getElementById('contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('contact-name').value;
        const email = document.getElementById('contact-email').value;
        const message = document.getElementById('contact-message').value;

        const phoneNumber = '56932446513';
        const textMessage = `Hola Olguin Propiedades,\n\nMi nombre es: ${name}\nCorreo de contacto: ${email}\n\nConsulta:\n${message}`;
        const encodedText = encodeURIComponent(textMessage);

        const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedText}`;
        window.open(whatsappUrl, '_blank');

        contactForm.reset();
    });
}

/* =============== SCROLL REVEAL ANIMATIONS =============== */
const sr = ScrollReveal({
    origin: 'top',
    distance: '60px',
    duration: 2200,
    delay: 300,
});

sr.reveal(`.home__title, .section__subtitle, .section__title, .footer__grid`);
sr.reveal(`.home__description`, { delay: 400 });
sr.reveal(`.button`, { delay: 500 });
sr.reveal(`.search-toolbar`, { delay: 350 });
sr.reveal(`.popular__card`, { interval: 80 });
sr.reveal(`.about__img`, { origin: 'left' });
sr.reveal(`.about__data`, { origin: 'right' });
sr.reveal(`.contact__form`, { origin: 'left' });
sr.reveal(`.contact__item`, { interval: 100, origin: 'right' });

/* =============== INITIALIZE =============== */
document.addEventListener('DOMContentLoaded', () => {
    renderProperties();
    scrollActive();
});
