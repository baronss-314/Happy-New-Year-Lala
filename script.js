
"use strict";

// ==========================================
// DECEMBER 31 — FOR LALA
// ==========================================

// ELEMENTS

const canvas = document.getElementById("sky");
const ctx = canvas.getContext("2d");

const opening = document.getElementById("opening");
const openingContent = document.getElementById("openingContent");

const shootingStar = document.getElementById("shootingStar");
const fireworksContainer = document.getElementById("fireworks");

const envelopeSection = document.getElementById("envelopeSection");
const envelope = document.getElementById("envelope");
const waxSeal = document.getElementById("waxSeal");

const letter = document.getElementById("letter");

const finalScene = document.getElementById("finalScene");

const continueButton = document.getElementById("continueButton");
const restartButton = document.getElementById("restartButton");


// ==========================================
// STATE
// ==========================================

let width = window.innerWidth;
let height = window.innerHeight;

let stars = [];
let shootingStars = [];

let timers = [];

let experienceStarted = false;
let letterOpened = false;

let animationFrame = null;
let lastFrame = 0;
let nextShootingStar = 0;


// ==========================================
// CANVAS SETUP
// ==========================================

function resizeCanvas() {

    width = window.innerWidth;
    height = window.innerHeight;

    const ratio = Math.min(
        window.devicePixelRatio || 1,
        2
    );

    canvas.width = width * ratio;
    canvas.height = height * ratio;

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    createStars();

}

window.addEventListener("resize", resizeCanvas);


// ==========================================
// STAR CREATION
// ==========================================

function createStars() {

    stars = [];

    const count = Math.min(
        Math.floor(width * height / 650),
        1100
    );

    const colors = [
        [255, 255, 255],
        [235, 225, 205],
        [201, 170, 117],
        [170, 195, 235]
    ];

    for (let i = 0; i < count; i++) {

        const color =
            colors[Math.floor(Math.random() * colors.length)];

        stars.push({

            x: Math.random() * width,
            y: Math.random() * height,

            radius: Math.random() * 1.5 + 0.45,

            base: Math.random() * 0.35 + 0.35,

            amplitude: Math.random() * 0.35 + 0.12,

            speed: Math.random() * 0.8 + 0.35,

            phase: Math.random() * Math.PI * 2,

            drift: Math.random() * 0.12 + 0.025,

            color: color,

            trail: Math.random() > 0.94

        });

    }

}


// ==========================================
// DRAW THE SKY
// ==========================================

function drawStars(timestamp = 0) {

    const delta = lastFrame
        ? Math.min((timestamp - lastFrame) / 16.67, 2)
        : 1;

    lastFrame = timestamp;

    ctx.clearRect(0, 0, width, height);

    const time = timestamp * 0.001;

    stars.forEach(star => {

        // Slow movement across the sky.

        star.x -= star.drift * delta;

        star.y += Math.sin(
            time * 0.3 + star.phase
        ) * 0.035 * delta;

        // Wrap around the screen.

        if (star.x < -10) {
            star.x = width + 10;
            star.y = Math.random() * height;
        }

        // Continuous, gentle twinkling.

        const glow =
            (Math.sin(time * star.speed + star.phase) + 1) / 2;

        const opacity = Math.min(
            1,
            Math.max(
                0.15,
                star.base + glow * star.amplitude
            )
        );

        const color = star.color;

        // A few stars have a soft light trail.

        if (star.trail) {

            const gradient = ctx.createLinearGradient(
                star.x - 13,
                star.y,
                star.x + 2,
                star.y
            );

            gradient.addColorStop(
                0,
                `rgba(${color.join(",")},0)`
            );

            gradient.addColorStop(
                1,
                `rgba(${color.join(",")},${opacity * 0.5})`
            );

            ctx.beginPath();

            ctx.moveTo(star.x - 13, star.y);

            ctx.lineTo(star.x + 2, star.y);

            ctx.strokeStyle = gradient;

            ctx.lineWidth = 1;

            ctx.stroke();

        }

        // Main star.

        ctx.beginPath();

        ctx.arc(
            star.x,
            star.y,
            star.radius,
            0,
            Math.PI * 2
        );

        ctx.fillStyle =
            `rgba(${color.join(",")},${opacity})`;

        ctx.shadowBlur = 5 + glow * 9;

        ctx.shadowColor =
            `rgba(${color.join(",")},${opacity})`;

        ctx.fill();

        // Larger stars get a subtle cross-shaped glow.

        if (star.radius > 1.45 && opacity > 0.65) {

            ctx.globalAlpha = opacity * 0.4;

            ctx.fillRect(
                star.x - 5,
                star.y - 0.5,
                10,
                1
            );

            ctx.fillRect(
                star.x - 0.5,
                star.y - 5,
                1,
                10
            );

            ctx.globalAlpha = 1;

        }

    });

    ctx.shadowBlur = 0;

    // Draw naturally occurring shooting stars.

    drawNaturalShootingStars(timestamp);

    animationFrame = requestAnimationFrame(drawStars);

}


// ==========================================
// NATURAL SHOOTING STARS
// ==========================================

function createNaturalShootingStar() {

    const startX = Math.random() * width * 0.9;

    const startY = Math.random() * height * 0.55;

    shootingStars.push({

        x: startX,
        y: startY,

        startX: startX,
        startY: startY,

        distance: 100 + Math.random() * 180,

        progress: 0,

        speed: 0.0025 + Math.random() * 0.002,

        angle: Math.PI / 5 + Math.random() * 0.25,

        opacity: 1

    });

}


function drawNaturalShootingStars(timestamp) {

    if (timestamp > nextShootingStar) {

        if (Math.random() > 0.15) {
            createNaturalShootingStar();
        }

        nextShootingStar =
            timestamp + 3500 + Math.random() * 4500;

    }

    shootingStars.forEach((star, index) => {

        star.progress += star.speed * 16.67;

        const distance =
            star.distance * star.progress;

        const dx = Math.cos(star.angle) * distance;

        const dy = Math.sin(star.angle) * distance;

        star.x = star.startX + dx;

        star.y = star.startY + dy;

        star.opacity = Math.max(
            0,
            1 - star.progress
        );

        const tail = 65;

        const gradient = ctx.createLinearGradient(
            star.x - Math.cos(star.angle) * tail,
            star.y - Math.sin(star.angle) * tail,
            star.x,
            star.y
        );

        gradient.addColorStop(
            0,
            "rgba(255,255,255,0)"
        );

        gradient.addColorStop(
            1,
            `rgba(255,240,210,${star.opacity})`
        );

        ctx.beginPath();

        ctx.moveTo(
            star.x - Math.cos(star.angle) * tail,
            star.y - Math.sin(star.angle) * tail
        );

        ctx.lineTo(star.x, star.y);

        ctx.strokeStyle = gradient;

        ctx.lineWidth = 2;

        ctx.shadowBlur = 15;

        ctx.shadowColor = "#ead8b3";

        ctx.stroke();

        ctx.beginPath();

        ctx.arc(star.x, star.y, 2, 0, Math.PI * 2);

        ctx.fillStyle =
            `rgba(255,255,255,${star.opacity})`;

        ctx.fill();

        if (star.progress >= 1) {

            shootingStars.splice(index, 1);

        }

    });

    ctx.shadowBlur = 0;

}


// ==========================================
// TIMERS
// ==========================================

function wait(callback, milliseconds) {

    const timer = setTimeout(() => {

        timers = timers.filter(item => item !== timer);

        callback();

    }, milliseconds);

    timers.push(timer);

}


function clearTimers() {

    timers.forEach(timer => clearTimeout(timer));

    timers = [];

}


// ==========================================
// LARGE SHOOTING STAR
// ==========================================

function launchShootingStar() {

    shootingStar.classList.remove("fly");

    void shootingStar.offsetWidth;

    shootingStar.classList.add("fly");

}


// ==========================================
// FIREWORKS
// ==========================================

function createFirework(x, y) {

    const burst = document.createElement("div");

    burst.className = "firework-burst";

    burst.style.left = `${x}px`;

    burst.style.top = `${y}px`;

    fireworksContainer.appendChild(burst);

    const colors = [
        "#f4dfb4",
        "#ffffff",
        "#d9b878",
        "#d7b7a4",
        "#e8d5a8"
    ];

    const count = 45;

    for (let i = 0; i < count; i++) {

        const particle = document.createElement("span");

        particle.className = "firework-particle";

        const angle = Math.PI * 2 * i / count;

        const distance = 45 + Math.random() * 95;

        const dx = Math.cos(angle) * distance;

        const dy = Math.sin(angle) * distance;

        const color =
            colors[Math.floor(Math.random() * colors.length)];

        particle.style.setProperty("--dx", `${dx}px`);

        particle.style.setProperty("--dy", `${dy}px`);

        particle.style.background = color;

        particle.style.color = color;

        burst.appendChild(particle);

    }

    wait(() => burst.remove(), 2100);

}


function launchFireworks() {

    const positions = [

        { x: 0.18, y: 0.28 },

        { x: 0.78, y: 0.25 },

        { x: 0.50, y: 0.38 },

        { x: 0.85, y: 0.55 },

        { x: 0.25, y: 0.58 }

    ];

    positions.forEach((position, index) => {

        wait(() => {

            createFirework(
                width * position.x,
                height * position.y
            );

        }, index * 220);

    });

}


// ==========================================
// GOLDEN PARTICLES
// ==========================================

function createSparkles(x, y, amount = 60) {

    const colors = [
        "#ead8b3",
        "#ffffff",
        "#c9aa75",
        "#e8c5b8"
    ];

    for (let i = 0; i < amount; i++) {

        const particle = document.createElement("div");

        particle.style.position = "fixed";

        particle.style.left = `${x}px`;

        particle.style.top = `${y}px`;

        particle.style.width = `${Math.random() * 5 + 2}px`;

        particle.style.height = particle.style.width;

        particle.style.borderRadius = "50%";

        particle.style.background =
            colors[Math.floor(Math.random() * colors.length)];

        particle.style.boxShadow =
            "0 0 10px rgba(234,216,179,.8)";

        particle.style.pointerEvents = "none";

        particle.style.zIndex = "100";

        document.body.appendChild(particle);

        const angle = Math.random() * Math.PI * 2;

        const distance = 50 + Math.random() * 190;

        const dx = Math.cos(angle) * distance;

        const dy = Math.sin(angle) * distance;

        const animation = particle.animate(

            [
                {
                    transform: "translate(0,0) scale(1)",
                    opacity: 1
                },

                {
                    transform: `translate(${dx}px,${dy}px) scale(0)`,
                    opacity: 0
                }

            ],

            {
                duration: 1300 + Math.random() * 900,
                easing: "cubic-bezier(.15,.7,.3,1)"
            }

        );

        animation.onfinish = () => particle.remove();

    }

}


// ==========================================
// OPENING SEQUENCE
// ==========================================

function startExperience() {

    if (experienceStarted) return;

    experienceStarted = true;

    canvas.classList.add("visible");

    // First large shooting star.

    wait(() => {
        launchShootingStar();
    }, 1800);

    // First fireworks.

    wait(() => {
        launchFireworks();
    }, 3200);

    // Second fireworks.

    wait(() => {
        launchFireworks();
    }, 4600);

    // Final fireworks.

    wait(() => {
        launchFireworks();
    }, 5700);

    // Fade away opening text.

    wait(() => {
        openingContent.classList.add("disappear");
    }, 6200);

    // Reveal envelope.

    wait(() => {

        openingContent.classList.add("hidden");

        envelopeSection.classList.remove("hidden");

        requestAnimationFrame(() => {
            envelopeSection.classList.add("reveal");
        });

    }, 7600);

}


// ==========================================
// OPEN THE ENVELOPE
// ==========================================

waxSeal.addEventListener("click", () => {

    if (letterOpened) return;

    letterOpened = true;

    envelope.classList.add("opened");

    createSparkles(
        width / 2,
        height / 2,
        90
    );

    // Fade out envelope.

    wait(() => {

        envelopeSection.style.opacity = "0";

        envelopeSection.style.transform =
            "translateY(-30px) scale(.96)";

    }, 850);

    // Reveal original letter.

    wait(() => {

        envelopeSection.classList.add("hidden");

        openingContent.classList.add("hidden");

        letter.classList.remove("hidden");

        opening.classList.add("reading");

        opening.scrollTo({
            top: 0,
            behavior: "smooth"
        });

        createSparkles(
            width / 2,
            height / 2,
            45
        );

    }, 1600);

});


// ==========================================
// FINAL SCENE
// ==========================================

continueButton.addEventListener("click", () => {

    opening.classList.remove("active");

    finalScene.classList.add("active");

    launchFireworks();

    wait(() => {
        launchFireworks();
    }, 1500);

    createSparkles(
        width / 2,
        height / 2,
        100
    );

});


// ==========================================
// RESTART
// ==========================================

function restart() {

    clearTimers();

    experienceStarted = false;

    letterOpened = false;

    envelope.classList.remove("opened");

    envelopeSection.classList.add("hidden");

    envelopeSection.classList.remove("reveal");

    envelopeSection.style.opacity = "";

    envelopeSection.style.transform = "";

    letter.classList.add("hidden");

    openingContent.classList.remove("hidden");

    openingContent.classList.remove("disappear");

    shootingStar.classList.remove("fly");

    opening.classList.remove("reading");

    opening.classList.add("active");

    finalScene.classList.remove("active");

    canvas.classList.remove("visible");

    fireworksContainer.innerHTML = "";

    opening.scrollTo({
        top: 0,
        behavior: "instant"
    });

    startExperience();

}

restartButton.addEventListener("click", restart);


// ==========================================
// INITIALIZE
// ==========================================

resizeCanvas();

drawStars();

startExperience();
