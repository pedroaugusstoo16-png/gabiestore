const mobileMenuButton = document.querySelector(
    "#mobile-menu-button"
);

const mainNavigation = document.querySelector(
    "#main-navigation"
);

const navigationLinks = document.querySelectorAll(
    ".navigation-link"
);

const sections = document.querySelectorAll(
    "main section[id]"
);

const currentYear = document.querySelector(
    "#current-year"
);


/* =========================================
   MENU MOBILE
========================================= */

function toggleMobileMenu() {
    const menuIsOpen = mainNavigation.classList.toggle("open");

    mobileMenuButton.classList.toggle("open", menuIsOpen);

    document.body.classList.toggle(
        "menu-open",
        menuIsOpen
    );

    mobileMenuButton.setAttribute(
        "aria-expanded",
        String(menuIsOpen)
    );

    mobileMenuButton.setAttribute(
        "aria-label",
        menuIsOpen ? "Fechar menu" : "Abrir menu"
    );
}


function closeMobileMenu() {
    mainNavigation.classList.remove("open");
    mobileMenuButton.classList.remove("open");

    document.body.classList.remove("menu-open");

    mobileMenuButton.setAttribute(
        "aria-expanded",
        "false"
    );

    mobileMenuButton.setAttribute(
        "aria-label",
        "Abrir menu"
    );
}


mobileMenuButton.addEventListener(
    "click",
    toggleMobileMenu
);


navigationLinks.forEach((link) => {
    link.addEventListener("click", closeMobileMenu);
});


window.addEventListener("resize", () => {
    if (window.innerWidth > 980) {
        closeMobileMenu();
    }
});


/* =========================================
   LINK ATIVO CONFORME A ROLAGEM
========================================= */

function updateActiveNavigation() {
    let currentSectionId = "inicio";

    sections.forEach((section) => {
        const sectionTop = section.offsetTop - 150;

        if (window.scrollY >= sectionTop) {
            currentSectionId = section.id;
        }
    });

    navigationLinks.forEach((link) => {
        link.classList.remove("active");

        if (
            link.getAttribute("href") ===
            `#${currentSectionId}`
        ) {
            link.classList.add("active");
        }
    });
}


window.addEventListener(
    "scroll",
    updateActiveNavigation,
    { passive: true }
);


/* =========================================
   ANIMAÇÃO AO ROLAR A PÁGINA
========================================= */

const animatedElements = document.querySelectorAll(
    ".service-card, .product-card, .contact-banner"
);

animatedElements.forEach((element) => {
    element.classList.add("reveal");
});


const revealObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");

                revealObserver.unobserve(entry.target);
            }
        });
    },
    {
        threshold: 0.15
    }
);


animatedElements.forEach((element) => {
    revealObserver.observe(element);
});


/* =========================================
   ANO AUTOMÁTICO DO RODAPÉ
========================================= */

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}