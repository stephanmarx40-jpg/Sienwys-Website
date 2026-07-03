/* =========================================
   SCROLL PROGRESS BAR
========================================= */

/* CREATE ELEMENT */

const progressBar =
    document.createElement("div");

progressBar.classList.add("scroll-progress");

document.body.appendChild(progressBar);

/* UPDATE WIDTH */

window.addEventListener("scroll", () => {

    const scrollTop =
        window.scrollY;

    const documentHeight =
        document.documentElement.scrollHeight -
        window.innerHeight;

    const progress =
        (scrollTop / documentHeight) * 100;

    progressBar.style.width =
        `${progress}%`;

});

/* =========================================
   FLOATING ELEMENT ANIMATION
========================================= */

const floatingElements =
    document.querySelectorAll(
        ".service-card, .project-card, .why-card"
    );

floatingElements.forEach(element => {

    element.addEventListener("mouseenter", () => {

        element.style.transform =
            "translateY(-12px)";

    });

    element.addEventListener("mouseleave", () => {

        element.style.transform =
            "translateY(0px)";

    });

});

/* =========================================
   HERO PARALLAX EFFECT
========================================= */

const heroSection =
    document.querySelector(".hero");

window.addEventListener("scroll", () => {

    const offset =
        window.scrollY;

    if(heroSection){

        heroSection.style.backgroundPositionY =
            `${offset * 0.5}px`;

    }

});

/* =========================================
   MOUSE PARALLAX EFFECT
========================================= */

document.addEventListener("mousemove", (e) => {

    const moveX =
        (e.clientX / window.innerWidth - 0.5) * 20;

    const moveY =
        (e.clientY / window.innerHeight - 0.5) * 20;

    const heroContent =
        document.querySelector(".hero-content");

    if(heroContent){

        heroContent.style.transform =
            `translate(${moveX}px, ${moveY}px)`;

    }

});

/* =========================================
   SECTION STAGGER ANIMATION
========================================= */

const staggerItems =
    document.querySelectorAll(
        ".service-card, .project-card, .why-card, .mission-card"
    );

const staggerObserver =
    new IntersectionObserver(

        (entries) => {

            entries.forEach(entry => {

                if(entry.isIntersecting){

                    const items =
                        entry.target.parentElement.children;

                    [...items].forEach((item, index) => {

                        setTimeout(() => {

                            item.classList.add("stagger-show");

                        }, index * 120);

                    });

                }

            });

        },

        {
            threshold:0.2
        }

    );

staggerItems.forEach(item => {

    staggerObserver.observe(item);

});

/* =========================================
   BUTTON RIPPLE EFFECT
========================================= */

const rippleButtons =
    document.querySelectorAll(".btn");

rippleButtons.forEach(button => {

    button.addEventListener("click", function(e){

        const ripple =
            document.createElement("span");

        ripple.classList.add("ripple");

        const rect =
            button.getBoundingClientRect();

        const size =
            Math.max(rect.width, rect.height);

        ripple.style.width =
            ripple.style.height =
            `${size}px`;

        ripple.style.left =
            `${e.clientX - rect.left - size / 2}px`;

        ripple.style.top =
            `${e.clientY - rect.top - size / 2}px`;

        button.appendChild(ripple);

        setTimeout(() => {

            ripple.remove();

        }, 600);

    });

});

/* =========================================
   NAVBAR HIDE / SHOW ON SCROLL
========================================= */

let lastScroll = 0;

const siteHeader =
    document.querySelector(".header");

window.addEventListener("scroll", () => {

    const currentScroll =
        window.pageYOffset;

    if(currentScroll <= 0){

        siteHeader.style.transform =
            "translateY(0)";

        return;
    }

    if(
        currentScroll > lastScroll &&
        currentScroll > 100
    ){

        /* SCROLL DOWN */

        siteHeader.style.transform =
            "translateY(-100%)";

    }else{

        /* SCROLL UP */

        siteHeader.style.transform =
            "translateY(0)";
    }

    lastScroll = currentScroll;

});

/* =========================================
   IMAGE HOVER ZOOM
========================================= */

const images =
    document.querySelectorAll(
        ".project-image img, .service-image img"
    );

images.forEach(image => {

    image.addEventListener("mouseenter", () => {

        image.style.transform =
            "scale(1.08)";

    });

    image.addEventListener("mouseleave", () => {

        image.style.transform =
            "scale(1)";

    });

});

/* =========================================
   SMOOTH SCROLL FOR ANCHORS
========================================= */

const anchorLinks =
    document.querySelectorAll(
        'a[href^="#"]'
    );

anchorLinks.forEach(anchor => {

    anchor.addEventListener("click", function(e){

        const targetId =
            this.getAttribute("href");

        if(targetId !== "#"){

            const target =
                document.querySelector(targetId);

            if(target){

                e.preventDefault();

                target.scrollIntoView({

                    behavior:"smooth"

                });

            }

        }

    });

});

/* =========================================
   PAGE LOADER FADE
========================================= */

window.addEventListener("load", () => {

    document.body.classList.add("loaded");

});