// ================= 1. Homepage Logic (index.html) =================
const menu = document.querySelector('#menu-icon');
const navbar = document.querySelector('.navbar');

if (menu && navbar) {
    menu.onclick = () => {
        menu.classList.toggle('bx-x');
        navbar.classList.toggle('active');
    };

    window.onscroll = () => {
        menu.classList.remove('bx-x');
        navbar.classList.remove('active');
    };
}

// Typing / Rotating Hero Text Effect
const words = ['Bodybuilding', 'Strength Training', 'Fat Loss', 'Weightlifting', 'Cardio Fitness'];
let wordIndex = 0;
let charIndex = 0;
let isDeleting = false;
const textElement = document.querySelector('.multiple-text');

function typeEffect() {
    if (!textElement) return;
    const currentWord = words[wordIndex];
    
    if (isDeleting) {
        textElement.textContent = currentWord.substring(0, charIndex - 1);
        charIndex--;
    } else {
        textElement.textContent = currentWord.substring(0, charIndex + 1);
        charIndex++;
    }

    let speed = isDeleting ? 60 : 110;

    if (!isDeleting && charIndex === currentWord.length) {
        speed = 1500;
        isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        speed = 400;
    }

    setTimeout(typeEffect, speed);
}

if (textElement) {
    typeEffect();
}

// Modal Functionality for Join Buttons
const modal = document.getElementById('joinModal');
const closeModal = document.getElementById('closeModal');
const openModalBtns = document.querySelectorAll('.open-modal');
const selectedPlanText = document.getElementById('selectedPlanText');
const joinForm = document.getElementById('joinForm');
const successMsg = document.getElementById('successMsg');

if (modal && joinForm) {
    openModalBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const plan = btn.getAttribute('data-plan') || 'Membership';
            selectedPlanText.textContent = `Selected Option: ${plan}`;
            successMsg.style.display = 'none';
            joinForm.reset();
            modal.classList.add('show');
        });
    });

    if (closeModal) {
        closeModal.addEventListener('click', () => {
            modal.classList.remove('show');
        });
    }

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('show');
        }
    });

    joinForm.addEventListener('submit', (e) => {
        e.preventDefault();
        successMsg.style.display = 'block';
        setTimeout(() => {
            modal.classList.remove('show');
        }, 2000);
    });
}


// ================= 2. Login & Verified Sign Up Logic (login.html) =================
const authCard = document.getElementById("authCard");
const loginTab = document.getElementById("loginTab");
const signupTab = document.getElementById("signupTab");
const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");
const verifyForm = document.getElementById("verifyForm");

if (authCard && loginTab && signupTab && loginForm && signupForm) {
    const loginEmail = document.getElementById("loginEmail");
    const loginPassword = document.getElementById("loginPassword");
    const loginBtn = document.getElementById("loginBtn");
    const resetBtn = document.getElementById("resetBtn");
    const errorBox = document.getElementById("errorBox");
    const successBox = document.getElementById("successBox");

    const signupName = document.getElementById("signupName");
    const signupDob = document.getElementById("signupDob");
    const signupEmail = document.getElementById("signupEmail");
    const signupPassword = document.getElementById("signupPassword");
    const confirmPassword = document.getElementById("confirmPassword");
    const signupError = document.getElementById("signupError");
    const signupMsg = document.getElementById("signupMsg");
    const signupSubmitBtn = document.getElementById("signupSubmitBtn");

    const verificationCode = document.getElementById("verificationCode");
    const verifySubtitle = document.getElementById("verifySubtitle");
    const verifyError = document.getElementById("verifyError");
    const verifySuccess = document.getElementById("verifySuccess");
    const backToSignupBtn = document.getElementById("backToSignupBtn");

    let pendingEmail = "";
    let wrongAttempts = 0;

    const errorMessages = [
        "say nothing",
        "say mums you forgot",
        "yeah ggs"
    ];

    function triggerShake() {
        authCard.classList.remove("shake");
        void authCard.offsetWidth;
        authCard.classList.add("shake");
    }

    // Tab switching
    loginTab.addEventListener("click", () => {
        loginTab.classList.add("active");
        signupTab.classList.remove("active");
        loginForm.classList.remove("hidden");
        signupForm.classList.add("hidden");
        if (verifyForm) verifyForm.classList.add("hidden");
        if (signupMsg) signupMsg.classList.add("hidden");
        if (signupError) signupError.classList.add("hidden");
    });

    signupTab.addEventListener("click", () => {
        signupTab.classList.add("active");
        loginTab.classList.remove("active");
        signupForm.classList.remove("hidden");
        loginForm.classList.add("hidden");
        if (verifyForm) verifyForm.classList.add("hidden");
        errorBox.classList.add("hidden");
        successBox.classList.add("hidden");
    });

    // Step 1: Sign Up & Send Verification Code via Python server.py
    signupForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        signupError.classList.add("hidden");
        signupMsg.classList.add("hidden");

        if (signupPassword.value !== confirmPassword.value) {
            signupError.textContent = "Passwords do not match!";
            signupError.classList.remove("hidden");
            triggerShake();
            return;
        }

        signupSubmitBtn.disabled = true;
        signupSubmitBtn.textContent = "Sending Code...";

        try {
            const response = await fetch("/api/signup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: signupName.value.trim(),
                    birthDate: signupDob.value,
                    email: signupEmail.value.trim().toLowerCase(),
                    password: signupPassword.value,
                    confirmPassword: confirmPassword.value
                })
            });

            const data = await response.json();

            if (!response.ok) {
                signupError.textContent = data.error || "Sign up failed.";
                signupError.classList.remove("hidden");
                triggerShake();
            } else {
                pendingEmail = signupEmail.value.trim().toLowerCase();
                verifySubtitle.textContent = data.message;
                signupForm.classList.add("hidden");
                verifyForm.classList.remove("hidden");
            }
        } catch (err) {
            signupError.textContent = "Cannot connect to server. Open http://127.0.0.1:3000/login.html";
            signupError.classList.remove("hidden");
        } finally {
            signupSubmitBtn.disabled = false;
            signupSubmitBtn.textContent = "Send Verification Code";
        }
    });

    // Step 2: Verify 6-digit Code & Save to SQLite Database
    if (verifyForm) {
        verifyForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            verifyError.classList.add("hidden");
            verifySuccess.classList.add("hidden");

            try {
                const response = await fetch("/api/verify-signup", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        email: pendingEmail,
                        code: verificationCode.value.trim()
                    })
                });

                const data = await response.json();

                if (!response.ok) {
                    verifyError.textContent = data.error || "Invalid code.";
                    verifyError.classList.remove("hidden");
                    triggerShake();
                } else {
                    verifySuccess.textContent = data.message;
                    verifySuccess.classList.remove("hidden");
                    signupForm.reset();
                    verifyForm.reset();

                    setTimeout(() => {
                        verifySuccess.classList.add("hidden");
                        loginTab.click();
                        loginEmail.value = pendingEmail;
                    }, 1500);
                }
            } catch (err) {
                verifyError.textContent = "Server connection error.";
                verifyError.classList.remove("hidden");
            }
        });

        backToSignupBtn.addEventListener("click", () => {
            verifyForm.classList.add("hidden");
            signupForm.classList.remove("hidden");
        });
    }

    // Log In against SQLite Database via Python server.py
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (wrongAttempts >= 3) return;

        errorBox.classList.add("hidden");
        successBox.classList.add("hidden");

        try {
            const response = await fetch("/api/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: loginEmail.value.trim().toLowerCase(),
                    password: loginPassword.value
                })
            });

            const data = await response.json();

            if (response.ok) {
                wrongAttempts = 0;
                localStorage.setItem("toka_token", data.token);
                localStorage.setItem("toka_user", JSON.stringify(data.user));
                successBox.textContent = `Logged in successfully! Welcome, ${data.user.name}!`;
                successBox.classList.remove("hidden");

                setTimeout(() => {
                    window.location.href = "index.html";
                }, 1500);
                return;
            }

            // Wrong password or unknown account
            const message = errorMessages[wrongAttempts] || data.error;
            wrongAttempts++;

            errorBox.textContent = message;
            errorBox.classList.remove("hidden");
            triggerShake();

            if (wrongAttempts === 3 && resetBtn) {
                loginEmail.disabled = true;
                loginPassword.disabled = true;
                loginBtn.disabled = true;
                resetBtn.classList.remove("hidden");
            }
        } catch (err) {
            errorBox.textContent = "Cannot connect to server. Open http://127.0.0.1:3000/login.html";
            errorBox.classList.remove("hidden");
        }
    });

    // Reset lockout for testing
    if (resetBtn) {
        resetBtn.addEventListener("click", () => {
            wrongAttempts = 0;
            loginEmail.disabled = false;
            loginPassword.disabled = false;
            loginBtn.disabled = false;
            loginPassword.value = "";
            errorBox.classList.add("hidden");
            successBox.classList.add("hidden");
            resetBtn.classList.add("hidden");
        });
    }
}
