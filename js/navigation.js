/* =========================================
   SELECTORS
========================================= */

const menuToggle = document.getElementById("menu-toggle");

const navbar = document.getElementById("navbar");

const header = document.querySelector(".header");

const navLinks = document.querySelectorAll(".navbar a");

/* =========================================
   MOBILE MENU TOGGLE
========================================= */

menuToggle.addEventListener("click", () => {

    navbar.classList.toggle("active");

    // CHANGE ICON

    const icon = menuToggle.querySelector("i");

    if(navbar.classList.contains("active")){

        icon.classList.remove("fa-bars");

        icon.classList.add("fa-xmark");

    }else{

        icon.classList.remove("fa-xmark");

        icon.classList.add("fa-bars");
    }

});

/* =========================================
   CLOSE MENU WHEN LINK CLICKED
========================================= */

navLinks.forEach(link => {

    link.addEventListener("click", () => {

        navbar.classList.remove("active");

        const icon = menuToggle.querySelector("i");

        icon.classList.remove("fa-xmark");

        icon.classList.add("fa-bars");

    });

});

/* =========================================
   STICKY HEADER EFFECT
========================================= */

window.addEventListener("scroll", () => {

    if(window.scrollY > 50){

        header.classList.add("scrolled");

    }else{

        header.classList.remove("scrolled");

    }

});

/* =========================================
   ACTIVE NAV LINK
========================================= */

const currentPage = window.location.pathname.split("/").pop();

navLinks.forEach(link => {

    const linkPage = link.getAttribute("href");

    if(linkPage === currentPage){

        link.classList.add("active");

    }

});