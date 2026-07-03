/* =========================================
   SELECT FORM
========================================= */

const contactForm =
    document.getElementById("contact-form");

/* =========================================
   CREATE MESSAGE ELEMENT
========================================= */

const formMessage =
    document.createElement("div");

formMessage.classList.add("form-message");

contactForm.appendChild(formMessage);

/* =========================================
   FORM SUBMIT
========================================= */

contactForm.addEventListener("submit", (e) => {

    e.preventDefault();

    /* =========================================
       GET FORM VALUES
    ========================================= */

    const name =
        document.getElementById("name").value.trim();

    const email =
        document.getElementById("email").value.trim();

    const phone =
        document.getElementById("phone").value.trim();

    const subject =
        document.getElementById("subject").value.trim();

    const message =
        document.getElementById("message").value.trim();

    /* =========================================
       VALIDATION
    ========================================= */

    if(
        name === "" ||
        email === "" ||
        phone === "" ||
        subject === "" ||
        message === ""
    ){

        showMessage(
            "Please fill in all fields.",
            "error"
        );

        return;
    }

    /* =========================================
       EMAIL VALIDATION
    ========================================= */

    const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if(!emailPattern.test(email)){

        showMessage(
            "Please enter a valid email address.",
            "error"
        );

        return;
    }

    /* =========================================
       PHONE VALIDATION
    ========================================= */

    const phonePattern =
        /^[0-9+\s()-]{7,20}$/;

    if(!phonePattern.test(phone)){

        showMessage(
            "Please enter a valid phone number.",
            "error"
        );

        return;
    }

    /* =========================================
       SUCCESS MESSAGE
    ========================================= */

    showMessage(
        "Message prepared successfully! Redirecting to WhatsApp...",
        "success"
    );

    /* =========================================
       WHATSAPP MESSAGE
    ========================================= */

    const whatsappMessage =

`Hello Invictus Steel & Fabrication,

My name is ${name}.

Email: ${email}
Phone: ${phone}

Subject:
${subject}

Project Details:
${message}`;

    /* =========================================
       ENCODE MESSAGE
    ========================================= */

    const encodedMessage =
        encodeURIComponent(whatsappMessage);

    /* =========================================
       WHATSAPP URL
    ========================================= */

    const whatsappURL =
        `https://wa.me/27712345678?text=${encodedMessage}`;

    /* =========================================
       REDIRECT
    ========================================= */

    setTimeout(() => {

        window.open(
            whatsappURL,
            "_blank"
        );

        contactForm.reset();

    }, 1500);

});

/* =========================================
   SHOW MESSAGE FUNCTION
========================================= */

function showMessage(message, type){

    formMessage.textContent = message;

    formMessage.className =
        `form-message ${type}`;

    formMessage.style.display = "block";

    /* AUTO HIDE */

    setTimeout(() => {

        formMessage.style.opacity = "0";

    }, 4000);

    setTimeout(() => {

        formMessage.style.display = "none";

        formMessage.style.opacity = "1";

    }, 4500);

}

/* =========================================
   INPUT ANIMATION
========================================= */

const inputs =
    document.querySelectorAll(
        ".form-group input, .form-group textarea"
    );

inputs.forEach(input => {

    input.addEventListener("focus", () => {

        input.parentElement.classList.add("focused");

    });

    input.addEventListener("blur", () => {

        if(input.value === ""){

            input.parentElement.classList.remove("focused");

        }

    });

});

/* =========================================
   LIVE CHARACTER COUNTER
========================================= */

const textarea =
    document.getElementById("message");

/* CREATE COUNTER */

const counter =
    document.createElement("small");

counter.classList.add("character-counter");

textarea.parentElement.appendChild(counter);

/* UPDATE COUNTER */

textarea.addEventListener("input", () => {

    const length = textarea.value.length;

    counter.textContent =
        `${length} characters`;

});

/* =========================================
   BUTTON LOADING EFFECT
========================================= */

const submitButton =
    document.querySelector(".submit-btn");

contactForm.addEventListener("submit", () => {

    submitButton.innerHTML =
        `<i class="fa-solid fa-spinner fa-spin"></i> Sending...`;

    setTimeout(() => {

        submitButton.innerHTML =
            `Send Message`;

    }, 2000);

});