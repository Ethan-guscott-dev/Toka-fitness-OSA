const API_BASE = "http://127.0.0.1:3000";

// ================= 1. Auth State & Log Out (Runs on all pages) =================
const headerAuthBtn = document.getElementById("headerAuthBtn");
const savedUser = JSON.parse(localStorage.getItem("toka_user") || "null");
const savedToken = localStorage.getItem("toka_token");

if (headerAuthBtn) {
    if (savedUser && savedToken) {
        headerAuthBtn.textContent = `Log Out (${savedUser.name})`;
        headerAuthBtn.href = "#";
        headerAuthBtn.addEventListener("click", (e) => {
            e.preventDefault();
            localStorage.removeItem("toka_token");
            localStorage.removeItem("toka_user");
            window.location.href = "login.html";
        });
    } else {
        headerAuthBtn.textContent = "Log In";
        headerAuthBtn.href = "login.html";
    }
}

// ================= 2. Homepage Logic (index.html) =================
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


// ================= 3. Login & Sign Up Logic (login.html) =================
const authCard = document.getElementById("authCard");
const loginTab = document.getElementById("loginTab");
const signupTab = document.getElementById("signupTab");
const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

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

    // Clear error message automatically as soon as the user types again (no reload needed)
    loginPassword.addEventListener("input", () => {
        if (wrongAttempts < 3) {
            errorBox.classList.add("hidden");
        }
    });

    loginEmail.addEventListener("input", () => {
        if (wrongAttempts < 3) {
            errorBox.classList.add("hidden");
        }
    });

    // Tab switching
    loginTab.addEventListener("click", () => {
        loginTab.classList.add("active");
        signupTab.classList.remove("active");
        loginForm.classList.remove("hidden");
        signupForm.classList.add("hidden");
        if (signupMsg) signupMsg.classList.add("hidden");
        if (signupError) signupError.classList.add("hidden");
    });

    signupTab.addEventListener("click", () => {
        signupTab.classList.add("active");
        loginTab.classList.remove("active");
        signupForm.classList.remove("hidden");
        loginForm.classList.add("hidden");
        errorBox.classList.add("hidden");
        successBox.classList.add("hidden");
    });

    // Sign Up -> Saves to SQLite and redirects directly to index.html
    signupForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        signupError.classList.add("hidden");
        signupMsg.classList.add("hidden");

        if (signupPassword.value !== confirmPassword.value) {
            signupError.textContent = "Passwords do not match!";
            signupError.classList.remove("hidden");
            confirmPassword.value = "";
            confirmPassword.focus();
            triggerShake();
            return;
        }

        signupSubmitBtn.disabled = true;
        signupSubmitBtn.textContent = "Creating Account...";

        try {
            const response = await fetch(`${API_BASE}/api/signup`, {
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
                localStorage.setItem("toka_token", data.token);
                localStorage.setItem("toka_user", JSON.stringify(data.user));
                signupMsg.textContent = data.message;
                signupMsg.classList.remove("hidden");

                setTimeout(() => {
                    window.location.href = "index.html";
                }, 1000);
            }
        } catch (err) {
            signupError.textContent = "Server is not running! Run 'python server.py' in VS Code terminal.";
            signupError.classList.remove("hidden");
        } finally {
            signupSubmitBtn.disabled = false;
            signupSubmitBtn.textContent = "Sign Up";
        }
    });

    // Log In -> Allows immediate retry without reloading
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (wrongAttempts >= 3) return;

        errorBox.classList.add("hidden");
        successBox.classList.add("hidden");
        loginBtn.disabled = true;

        try {
            const response = await fetch(`${API_BASE}/api/login`, {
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
                }, 1000);
                return;
            }

            // Wrong password: keep fields enabled, clear password, and focus so user can retype right away
            const message = errorMessages[wrongAttempts] || data.error;
            wrongAttempts++;

            errorBox.textContent = message;
            errorBox.classList.remove("hidden");
            triggerShake();

            if (wrongAttempts < 3) {
                loginBtn.disabled = false;
                loginPassword.value = "";
                loginPassword.focus();
            } else {
                loginEmail.disabled = true;
                loginPassword.disabled = true;
                loginBtn.disabled = true;
                if (resetBtn) resetBtn.classList.remove("hidden");
            }
        } catch (err) {
            loginBtn.disabled = false;
            errorBox.textContent = "Server is not running! Run 'python server.py' in VS Code terminal.";
            errorBox.classList.remove("hidden");
        }
    });

    // Reset lockout without needing a page reload
    if (resetBtn) {
        resetBtn.addEventListener("click", () => {
            wrongAttempts = 0;
            loginEmail.disabled = false;
            loginPassword.disabled = false;
            loginBtn.disabled = false;
            loginPassword.value = "";
            loginPassword.focus();
            errorBox.classList.add("hidden");
            successBox.classList.add("hidden");
            resetBtn.classList.add("hidden");
        });
    }
}

// ================= 4. BMI Calculator & Service Matcher (index.html) =================
const bmiMarker = document.getElementById("bmiMarker");
const bmiMarkerLabel = document.getElementById("bmiMarkerLabel");

function updateBmiGraph(bmiNum) {
    if (!bmiMarker || !bmiMarkerLabel) return;

    // Map BMI from a 12–40 range onto 0%–100% of the bar
    const minBmi = 12;
    const maxBmi = 40;
    const clamped = Math.min(Math.max(bmiNum, minBmi), maxBmi);
    const percent = ((clamped - minBmi) / (maxBmi - minBmi)) * 100;

    bmiMarker.style.left = `${percent}%`;
    bmiMarkerLabel.textContent = bmiNum.toFixed(1);

    // Color-code the category badge to match the graph segment
    if (bmiNum < 18.5) {
        bmiCategory.style.color = "#38bdf8";
        bmiCategory.style.borderColor = "#38bdf8";
        bmiCategory.style.background = "rgba(56, 189, 248, 0.15)";
    } else if (bmiNum < 25) {
        bmiCategory.style.color = "#45ffca";
        bmiCategory.style.borderColor = "#45ffca";
        bmiCategory.style.background = "rgba(69, 255, 202, 0.15)";
    } else if (bmiNum < 30) {
        bmiCategory.style.color = "#facc15";
        bmiCategory.style.borderColor = "#facc15";
        bmiCategory.style.background = "rgba(250, 204, 21, 0.15)";
    } else {
        bmiCategory.style.color = "#f87171";
        bmiCategory.style.borderColor = "#f87171";
        bmiCategory.style.background = "rgba(248, 113, 113, 0.15)";
    }
}
