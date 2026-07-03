/* =========================================
   LIGHTBOX FUNCTIONALITY
========================================= */

const lightbox = document.getElementById("lightbox");

const lightboxImage = document.getElementById("lightbox-image");

const lightboxClose = document.getElementById("lightbox-close");

const projectViews = document.querySelectorAll(".project-view");

/* =========================================
   OPEN LIGHTBOX
========================================= */

projectViews.forEach(view => {

    view.addEventListener("click", (e) => {

        e.preventDefault();

        // FIND IMAGE

        const projectCard =
            view.closest(".project-card");

        const image =
            projectCard.querySelector("img");

        // SET IMAGE

        lightboxImage.src = image.src;

        // SHOW LIGHTBOX

        lightbox.classList.add("active");

        // DISABLE SCROLL

        document.body.style.overflow = "hidden";

    });

});

/* =========================================
   CLOSE LIGHTBOX
========================================= */

function closeLightbox(){

    lightbox.classList.remove("active");

    document.body.style.overflow = "auto";

}

/* CLOSE BUTTON */

lightboxClose.addEventListener("click", closeLightbox);

/* CLOSE WHEN CLICKING OUTSIDE IMAGE */

lightbox.addEventListener("click", (e) => {

    if(e.target === lightbox){

        closeLightbox();

    }

});

/* CLOSE WITH ESC KEY */

document.addEventListener("keydown", (e) => {

    if(e.key === "Escape"){

        closeLightbox();

    }

});

/* =========================================
   PROJECT FILTERING
========================================= */

const filterButtons =
    document.querySelectorAll(".filter-btn");

const projectCards =
    document.querySelectorAll(".project-card");

/* =========================================
   FILTER LOGIC
========================================= */

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        /* REMOVE ACTIVE */

        filterButtons.forEach(btn => {

            btn.classList.remove("active");

        });

        /* ADD ACTIVE */

        button.classList.add("active");

        /* FILTER VALUE */

        const filterValue =
            button.innerText.toLowerCase();

        /* LOOP PROJECTS */

        projectCards.forEach(card => {

            const category =
                card.querySelector("span")
                .innerText
                .toLowerCase();

            /* SHOW ALL */

            if(filterValue === "all"){

                card.style.display = "block";

                setTimeout(() => {

                    card.style.opacity = "1";

                    card.style.transform =
                        "scale(1)";

                }, 100);

            }

            /* MATCH CATEGORY */

            else if(category.includes(filterValue)){

                card.style.display = "block";

                setTimeout(() => {

                    card.style.opacity = "1";

                    card.style.transform =
                        "scale(1)";

                }, 100);

            }

            /* HIDE */

            else{

                card.style.opacity = "0";

                card.style.transform =
                    "scale(0.8)";

                setTimeout(() => {

                    card.style.display = "none";

                }, 300);

            }

        });

    });

});

/* =========================================
   PROJECT CARD HOVER EFFECT
========================================= */

projectCards.forEach(card => {

    card.addEventListener("mouseenter", () => {

        card.style.transition =
            "transform 0.4s ease";

    });

});

/* =========================================
   PRELOAD LIGHTBOX IMAGES
========================================= */

const images = document.querySelectorAll(
    ".project-image img"
);

images.forEach(image => {

    const preload = new Image();

    preload.src = image.src;

});

/* =========================================
   AUTO FADE-IN PROJECTS
========================================= */

window.addEventListener("load", () => {

    projectCards.forEach((card, index) => {

        setTimeout(() => {

            card.style.opacity = "1";

            card.style.transform =
                "translateY(0)";

        }, index * 120);

    });

});