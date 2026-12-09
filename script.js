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

// ================= 4. BMI Calculator & Visual Graph =================
const serviceBmiForm = document.getElementById("serviceBmiForm");
const bmiHeightInput = document.getElementById("bmiHeight");
const bmiWeightInput = document.getElementById("bmiWeight");
const bmiResultBox = document.getElementById("bmiResultBox");
const bmiValue = document.getElementById("bmiValue");
const bmiCategory = document.getElementById("bmiCategory");
const bmiAdvice = document.getElementById("bmiAdvice");
const bmiMarker = document.getElementById("bmiMarker");
const bmiMarkerLabel = document.getElementById("bmiMarkerLabel");

let currentCalculatedBmi = null;
let currentActiveGoal = null;

function updateBmiGraph(bmiNum) {
    if (!bmiMarker || !bmiMarkerLabel || !bmiCategory) return;

    const minBmi = 12;
    const maxBmi = 40;
    const clamped = Math.min(Math.max(bmiNum, minBmi), maxBmi);
    const percent = ((clamped - minBmi) / (maxBmi - minBmi)) * 100;

    bmiMarker.style.left = `${percent}%`;
    bmiMarkerLabel.textContent = bmiNum.toFixed(1);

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
// Altura y Peso //
if (serviceBmiForm && bmiHeightInput && bmiWeightInput) {
    serviceBmiForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const heightCm = parseFloat(bmiHeightInput.value);
        const weightKg = parseFloat(bmiWeightInput.value);

        if (!heightCm || !weightKg || heightCm <= 0 || weightKg <= 0) return;

        const heightM = heightCm / 100;
        const bmi = weightKg / (heightM * heightM);
        currentCalculatedBmi = bmi;

        let category = "";
        let advice = "";

        if (bmi < 18.5) {
            category = "Underweight";
            advice = "You are Underweight (BMI < 18.5). Consider selecting 'Gain Weight' in Step 2 to focus on strength and healthy muscle building.";
        } else if (bmi < 25) {
            category = "Healthy Weight";
            advice = "You are at a Healthy Weight (BMI 18.5 – 24.9). Choose either goal in Step 2 depending on whether you want to lean out or build extra muscle.";
        } else if (bmi < 30) {
            category = "Overweight";
            advice = "You are Overweight (BMI 25.0 – 29.9). Selecting 'Lose Weight' in Step 2 will tailor your workouts for fat loss and conditioning.";
        } else {
            category = "Overweight (Obese Range)";
            advice = "You are Overweight (BMI 30.0+). Selecting 'Lose Weight' in Step 2 will give you a structured, steady conditioning plan to build stamina safely.";
        }

        bmiValue.textContent = bmi.toFixed(1);
        bmiCategory.textContent = category;
        bmiAdvice.textContent = advice;

        updateBmiGraph(bmi);
        bmiResultBox.classList.remove("hidden");

        // Refresh the active plan's dietary notes if a goal is already selected
        if (currentActiveGoal) {
            renderTrainingPlan(currentActiveGoal);
        }
    });
}

// ================= 5. Dynamic Training Plans & Dietary Advice =================
const goalButtons = document.querySelectorAll(".goal-btn");
const planReadyBanner = document.getElementById("planReadyBanner");
const activeGoalText = document.getElementById("activeGoalText");
const trainingPlanWrapper = document.getElementById("trainingPlanWrapper");
const planTitle = document.getElementById("planTitle");
const planStrategyText = document.getElementById("planStrategyText");
const planMetrics = document.getElementById("planMetrics");
const dietaryTitle = document.getElementById("dietaryTitle");
const dietarySummary = document.getElementById("dietarySummary");
const dietaryTipsList = document.getElementById("dietaryTipsList");
const workoutDaysGrid = document.getElementById("workoutDaysGrid");

// Research-backed 4-day splits & nutrition protocols tailored per goal
const fitnessPlansData = {
    "Lose Weight": {
        title: "4-Day Fat Loss & Hybrid Conditioning Plan",
        strategy: "Combines compound resistance training with metabolic conditioning and active recovery. Keeping rest periods shorter maintains an elevated heart rate to burn calories while preserving lean muscle mass.",
        metrics: [
            { label: "Schedule", value: "Mon / Tue / Thu / Fri" },
            { label: "Session Length", value: "45–50 Mins" },
            { label: "Rest Periods", value: "45–60 Secs" },
            { label: "Cardio Target", value: "2x HIIT + 8k Daily Steps" }
        ],
        dietary: {
            title: "Fat-Loss Dietary Protocol (Moderate Calorie Deficit)",
            summary: "Aim for a sustainable daily deficit of 300–500 kcal below maintenance so you lose body fat steadily without losing energy during workouts.",
            tips: [
                "Prioritize Lean Protein (1.6–2.0g per kg of bodyweight): Chicken breast, fish, eggs, tofu, and Greek yogurt keep you full and protect muscle while dieting.",
                "High-Volume Fiber Foods: Fill half your plate with leafy greens, broccoli, berries, and vegetables to stay satisfied on fewer calories.",
                "Smart Carb Timing: Focus complex carbs (oats, brown rice, sweet potatoes) around your training sessions for energy, and reduce sugary drinks or ultra-processed snacks.",
                "Hydration Target: Drink 2.5–3 liters of water daily—thirst is frequently mistaken for hunger."
            ]
        },
        days: [
            {
                day: "Day 1 • Monday",
                focus: "Full-Body Metabolic Strength",
                exercises: [
                    { name: "Goblet or Back Squats", sets: "4 × 10–12 reps" },
                    { name: "Push-Ups or Dumbbell Bench Press", sets: "4 × 10–12 reps" },
                    { name: "Bent-Over Dumbbell Rows", sets: "3 × 12 reps" },
                    { name: "Walking Lunges", sets: "3 × 10/leg" },
                    { name: "Kettlebell Swings (Finisher)", sets: "3 × 20 reps" }
                ]
            },
            {
                day: "Day 2 • Tuesday",
                focus: "HIIT Conditioning & Core Circuit",
                exercises: [
                    { name: "Rowing Machine or Bike Sprints", sets: "8 × 30s fast / 90s easy" },
                    { name: "Plank Hold", sets: "3 × 45 secs" },
                    { name: "Dead Bugs", sets: "3 × 10/side" },
                    { name: "Mountain Climbers", sets: "3 × 30 secs" }
                ]
            },
            {
                day: "Day 3 • Thursday",
                focus: "Upper/Lower Hybrid Circuit",
                exercises: [
                    { name: "Romanian Deadlifts", sets: "4 × 10 reps" },
                    { name: "Overhead Dumbbell Press", sets: "3 × 10–12 reps" },
                    { name: "Lat Pulldowns or Assisted Pull-Ups", sets: "3 × 10–12 reps" },
                    { name: "Step-Ups", sets: "3 × 12/leg" },
                    { name: "Battle Ropes or Jumping Jacks", sets: "3 × 40 secs" }
                ]
            },
            {
                day: "Day 4 • Friday",
                focus: "Low-Impact Conditioning & Mobility",
                exercises: [
                    { name: "Incline Treadmill Brisk Walk", sets: "25–30 mins steady" },
                    { name: "Cossack Squats", sets: "3 × 10/side" },
                    { name: "Face Pulls", sets: "3 × 15 reps" },
                    { name: "World's Greatest Stretch & Foam Roll", sets: "10 mins" }
                ]
            }
        ]
    },
    "Gain Weight": {
        title: "4-Day Upper/Lower Hypertrophy & Mass Plan",
        strategy: "Built around progressive overload across an Upper/Lower split, hitting every major muscle group twice per week with longer rest periods so you can lift heavier and stimulate maximum muscle growth.",
        metrics: [
            { label: "Schedule", value: "Mon / Tue / Thu / Fri" },
            { label: "Session Length", value: "60–75 Mins" },
            { label: "Rest Periods", value: "2–3 Mins (Compounds)" },
            { label: "Progression", value: "Double Progression (Add Reps, Then Weight)" }
        ],
        dietary: {
            title: "Muscle-Gain Dietary Protocol (Clean Calorie Surplus)",
            summary: "Eat in a controlled surplus of +300 to +500 kcal above maintenance daily to fuel heavy compound lifts and build lean muscle without excessive fat gain.",
            tips: [
                "Consistent Protein Intake (1.8–2.2g per kg of bodyweight): Spread 30–40g of protein across 4–5 meals daily (eggs, lean beef, chicken, salmon, whey, cottage cheese).",
                "Calorie-Dense Complex Carbs: Fuel intense sessions with rice, pasta, oats, potatoes, whole-grain bread, and bananas.",
                "Healthy Fats for Easy Calories: Add olive oil, avocado, peanut butter, nuts, and whole eggs to boost daily calories without feeling overly stuffed.",
                "Post-Workout Recovery & Sleep: Pair fast-digesting carbs and protein within 1–2 hours after lifting, and aim for 7.5–9 hours of sleep for muscle repair."
            ]
        },
        days: [
            {
                day: "Day 1 • Monday",
                focus: "Upper Body A (Strength & Push Focus)",
                exercises: [
                    { name: "Barbell or Dumbbell Bench Press", sets: "4 × 6–8 reps" },
                    { name: "One-Arm Dumbbell or Barbell Row", sets: "4 × 8–10 reps" },
                    { name: "Incline Dumbbell Press", sets: "3 × 8–12 reps" },
                    { name: "Lat Pulldowns or Pull-Ups", sets: "3 × 8–12 reps" },
                    { name: "Dumbbell Lateral Raises", sets: "3 × 12–15 reps" },
                    { name: "Barbell or Dumbbell Bicep Curls", sets: "3 × 10–12 reps" }
                ]
            },
            {
                day: "Day 2 • Tuesday",
                focus: "Lower Body A (Quad & Squat Focus)",
                exercises: [
                    { name: "Barbell Back Squat or Hack Squat", sets: "4 × 6–8 reps" },
                    { name: "Romanian Deadlift", sets: "3 × 8–10 reps" },
                    { name: "Bulgarian Split Squats", sets: "3 × 8–12/leg" },
                    { name: "Lying or Seated Leg Curls", sets: "3 × 10–12 reps" },
                    { name: "Standing Calf Raises", sets: "4 × 10–15 reps" },
                    { name: "Cable Crunches", sets: "3 × 12–15 reps" }
                ]
            },
            {
                day: "Day 3 • Thursday",
                focus: "Upper Body B (Vertical & Hypertrophy)",
                exercises: [
                    { name: "Overhead Barbell or Dumbbell Press", sets: "4 × 6–8 reps" },
                    { name: "Seated Cable Row", sets: "4 × 8–12 reps" },
                    { name: "Weighted Dips or Machine Chest Press", sets: "3 × 8–12 reps" },
                    { name: "Face Pulls", sets: "3 × 12–15 reps" },
                    { name: "Cable Triceps Rope Pushdowns", sets: "3 × 10–15 reps" },
                    { name: "Hammer Curls", sets: "3 × 10–12 reps" }
                ]
            },
            {
                day: "Day 4 • Friday",
                focus: "Lower Body B (Posterior Chain & Glutes)",
                exercises: [
                    { name: "Conventional or Trap-Bar Deadlift", sets: "3 × 5–8 reps" },
                    { name: "Leg Press", sets: "4 × 10–12 reps" },
                    { name: "Barbell Hip Thrusts", sets: "3 × 8–12 reps" },
                    { name: "Leg Extensions", sets: "3 × 12–15 reps" },
                    { name: "Seated Calf Raises", sets: "4 × 12–15 reps" },
                    { name: "Hanging Leg Raises", sets: "3 × 10–15 reps" }
                ]
            }
        ]
    }
};

function renderTrainingPlan(goal) {
    const plan = fitnessPlansData[goal];
    if (!plan || !trainingPlanWrapper) return;

    currentActiveGoal = goal;

    // Update top banner
    if (activeGoalText && planReadyBanner) {
        activeGoalText.textContent = goal;
        planReadyBanner.classList.remove("hidden");
    }

    // Update plan header & strategy
    planTitle.textContent = plan.title;
    planStrategyText.textContent = plan.strategy;

    // Render metric pills
    planMetrics.innerHTML = plan.metrics
        .map(m => `<div class="metric-pill">${m.label}: <span>${m.value}</span></div>`)
        .join("");

    // Render dietary advice (and customize summary slightly if BMI was calculated)
    dietaryTitle.textContent = plan.dietary.title;
    let customSummary = plan.dietary.summary;
    if (currentCalculatedBmi !== null) {
        customSummary += ` (Tailored alongside your calculated BMI of ${currentCalculatedBmi.toFixed(1)}).`;
    }
    dietarySummary.textContent = customSummary;

    dietaryTipsList.innerHTML = plan.dietary.tips
        .map(tip => `<li><i class='bx bx-check'></i> <span>${tip}</span></li>`)
        .join("");

    // Render 4-day workout grid
    workoutDaysGrid.innerHTML = plan.days
        .map(dayObj => `
            <div class="day-card">
                <span class="day-badge">${dayObj.day}</span>
                <h4>${dayObj.focus}</h4>
                <ul class="exercise-list">
                    ${dayObj.exercises.map(ex => `
                        <li>
                            <span>${ex.name}</span>
                            <span class="exercise-sets">${ex.sets}</span>
                        </li>
                    `).join("")}
                </ul>
            </div>
        `)
        .join("");

    // Show wrapper and smoothly scroll to it
    trainingPlanWrapper.classList.remove("hidden");
    trainingPlanWrapper.scrollIntoView({ behavior: "smooth", block: "start" });
}

if (goalButtons.length > 0) {
    goalButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            goalButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");

            const selectedGoal = btn.getAttribute("data-goal");
            renderTrainingPlan(selectedGoal);
        });
    });
}

// ================= Weight Gain Page Logic =================
const bulkTierBtns = document.querySelectorAll(".bulk-tier-btn");
if (bulkTierBtns.length > 0) {
    bulkTierBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            const weightInput = document.getElementById("bulkWeight").value || document.getElementById("bmiWeight").value;
            const weight = parseFloat(weightInput);
            if (!weight || weight <= 0) {
                alert("Please enter your current bodyweight in kg first.");
                return;
            }

            bulkTierBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");

            const surplus = parseInt(btn.getAttribute("data-surplus"), 10);
            const maintenance = Math.round(weight * 33);
            const targetCalories = maintenance + surplus;
            const proteinGrams = Math.round(weight * 2.0);
            const fatGrams = Math.round((targetCalories * 0.25) / 9);
            const carbGrams = Math.round((targetCalories - (proteinGrams * 4) - (fatGrams * 9)) / 4);

            document.getElementById("bulkCaloriesText").textContent = targetCalories;
            document.getElementById("bulkProteinText").textContent = proteinGrams;
            document.getElementById("bulkMacroBanner").classList.remove("hidden");

            displayCustomServicePlan({
                title: surplus === 300 ? "4-Day Lean Hypertrophy & Mass Plan" : "4-Day Hardgainer High-Volume Mass Plan",
                strategy: `Designed for a +${surplus} kcal daily surplus. Focuses on mechanical tension, controlled eccentric reps (3 seconds down), and progressive overload to convert extra calories into dense muscle tissue.`,
                metrics: [
                    { label: "Daily Calories", value: `${targetCalories} kcal` },
                    { label: "Protein / Carbs / Fat", value: `${proteinGrams}g / ${carbGrams}g / ${fatGrams}g` },
                    { label: "Rest Periods", value: "2–3 Mins" },
                    { label: "Expected Gain", value: surplus === 300 ? "0.25–0.4 kg/wk" : "0.5–0.7 kg/wk" }
                ],
                dietary: {
                    title: "High-Calorie Clean Bulking Protocol",
                    summary: `Hit ${targetCalories} kcal daily across 4–5 meals so your muscles stay in a constant anabolic state.`,
                    tips: [
                        `Daily Protein Anchor: Aim for ${proteinGrams}g of protein (eggs, chicken thighs, lean beef, salmon, Greek yogurt, whey).`,
                        `High-Energy Carb Fuel: Eat ${carbGrams}g of carbs daily from jasmine rice, oats, pasta, potatoes, and bananas.`,
                        "Liquid Calories Trick: Blend oats, peanut butter, banana, milk, and whey for an easy 700-kcal post-workout shake.",
                        "Minimize Junk Cardio: Keep cardio to 2 short 15-minute walks per week so you don't burn away your calorie surplus."
                    ]
                },
                days: [
                    {
                        day: "Day 1 • Monday",
                        focus: "Chest & Triceps Hypertrophy",
                        exercises: [
                            { name: "Incline Dumbbell Bench Press", sets: "4 × 8–10 reps" },
                            { name: "Flat Barbell Bench Press", sets: "3 × 6–8 reps" },
                            { name: "Cable Chest Flyes", sets: "3 × 12–15 reps" },
                            { name: "Overhead Dumbbell Triceps Extension", sets: "3 × 10–12 reps" },
                            { name: "Cable Rope Pushdowns", sets: "3 × 12–15 reps" }
                        ]
                    },
                    {
                        day: "Day 2 • Tuesday",
                        focus: "Back & Biceps Thickness",
                        exercises: [
                            { name: "Weighted Pull-Ups or Lat Pulldowns", sets: "4 × 8–10 reps" },
                            { name: "Chest-Supported T-Bar or Dumbbell Row", sets: "4 × 8–10 reps" },
                            { name: "Seated Cable Row (Close Grip)", sets: "3 × 10–12 reps" },
                            { name: "EZ-Bar Bicep Curls", sets: "3 × 8–12 reps" },
                            { name: "Incline Dumbbell Curls", sets: "3 × 10–12 reps" }
                        ]
                    },
                    {
                        day: "Day 3 • Thursday",
                        focus: "Quad & Hamstring Mass",
                        exercises: [
                            { name: "Barbell Back Squat", sets: "4 × 6–8 reps" },
                            { name: "Leg Press (Controlled Tempo)", sets: "4 × 10–12 reps" },
                            { name: "Romanian Deadlift", sets: "3 × 8–10 reps" },
                            { name: "Seated Leg Curls", sets: "3 × 10–12 reps" },
                            { name: "Standing Calf Raises", sets: "4 × 12–15 reps" }
                        ]
                    },
                    {
                        day: "Day 4 • Friday",
                        focus: "Shoulders, Traps & Core",
                        exercises: [
                            { name: "Seated Dumbbell Overhead Press", sets: "4 × 8–10 reps" },
                            { name: "Dumbbell Lateral Raises", sets: "4 × 12–15 reps" },
                            { name: "Rear Delt Machine Flyes", sets: "3 × 12–15 reps" },
                            { name: "Dumbbell Shrugs", sets: "3 × 10–12 reps" },
                            { name: "Hanging Leg Raises", sets: "3 × 12–15 reps" }
                        ]
                    }
                ]
            });
        });
    });
}
