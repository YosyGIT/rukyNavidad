/* ==========================================================================
   Configuración inicial
   ========================================================================== */
const canvas = document.getElementById("canvas-fx");
const ctx = canvas.getContext("2d");
const fallingLayer = document.getElementById("falling-layer");
const counterValueEl = document.getElementById("counter-value");

const sideLeft = document.getElementById("side-left");
const sideRight = document.getElementById("side-right");
const sideImgLeft = document.getElementById("side-img-left");
const sideImgRight = document.getElementById("side-img-right");

// Nombres de las imágenes en la misma carpeta que index.html
let imageSources = ["ruk1.jpg", "ruk2.jpeg", "ruk3.jpeg"];
let fallingImagesEnabled = true;
let burstCount = 0;
let sideUnlocked = false;

let width = (canvas.width = window.innerWidth);
let height = (canvas.height = window.innerHeight);

// Colecciones de elementos animados
const stars = [];
let snowflakes = [];
const particles = [];
const activePhotos = [];

const BURST_COLORS = ["#f5c96b", "#7fd4ff", "#ff5c72", "#ffffff"];

window.addEventListener("resize", () => {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
  initStars();
});

/* ==========================================================================
   Estrellas de fondo y copos de nieve
   ========================================================================== */
function initStars() {
  stars.length = 0;
  for (let i = 0; i < 65; i++) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height * 0.75,
      r: Math.random() * 1.6 + 0.4,
      alpha: Math.random(),
      speed: Math.random() * 0.015 + 0.005,
    });
  }
}

function setSnowCount(count) {
  snowflakes = [];
  for (let i = 0; i < count; i++) {
    snowflakes.push({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2.8 + 1,
      speedY: Math.random() * 1.2 + 0.45,
      speedX: Math.random() * 0.6 - 0.3,
      wobble: Math.random() * Math.PI * 2,
    });
  }
}

/* ==========================================================================
   Partículas de explosión y desbloqueo de imágenes laterales
   ========================================================================== */
function spawnExplosion(x, y) {
  const total = Math.floor(Math.random() * 16) + 25;
  for (let i = 0; i < total; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 5.2 + 1.8;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.2,
      r: Math.random() * 3.8 + 1.8,
      color: BURST_COLORS[Math.floor(Math.random() * BURST_COLORS.length)],
      alpha: 1,
      decay: Math.random() * 0.02 + 0.016,
      gravity: 0.11,
    });
  }
}

function unlockSideImages() {
  if (sideUnlocked) return;
  sideUnlocked = true;

  // Asignar dos imágenes distintas (o la primera si solo subieron una)
  sideImgLeft.src = imageSources[0] || "ruk1.jpeg";
  sideImgRight.src = imageSources[1] || imageSources[0] || "ruk2.jpeg";

  sideLeft.classList.remove("hidden");
  sideRight.classList.remove("hidden");
  sideLeft.classList.add("reveal-left");
  sideRight.classList.add("reveal-right");

  // Pequeña celebración de partículas en los laterales
  setTimeout(() => {
    spawnExplosion(90, height / 2);
    spawnExplosion(width - 90, height / 2);
  }, 200);
}

/* ==========================================================================
   Imágenes espontáneas que caen (3 toques para explotar)
   ========================================================================== */
function spawnFallingPhoto() {
  if (!fallingImagesEnabled || imageSources.length === 0) return;

  const src = imageSources[Math.floor(Math.random() * imageSources.length)];
  const size = Math.floor(Math.random() * 20) + 48; // Tamaño discreto: 48px a 68px
  const startX = Math.random() * Math.max(width - size - 24, 20) + 12;

  const img = document.createElement("img");
  img.src = src;
  img.alt = "Imagen navideña interactiva";
  img.className = "falling-photo";
  img.style.width = `${size}px`;
  img.style.height = `${size}px`;
  img.style.left = `${startX}px`;

  const photoObj = {
    el: img,
    x: startX,
    y: -size - 10,
    speedY: Math.random() * 0.9 + 0.65,
    swayAmp: Math.random() * 28 + 14,
    swaySpeed: Math.random() * 0.02 + 0.012,
    phase: Math.random() * Math.PI * 2,
    rotation: Math.random() * 16 - 8,
    hits: 0,
    scale: 1,
    exploded: false,
  };

  img.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    if (photoObj.exploded) return;

    photoObj.hits += 1;

    // Toque 1 y 2: se amplía progresivamente con brillo
    if (photoObj.hits < 3) {
      photoObj.scale = photoObj.hits === 1 ? 1.35 : 1.75;
      img.style.borderColor = photoObj.hits === 1 ? "#7fd4ff" : "#ff5c72";
      img.style.boxShadow =
        photoObj.hits === 1
          ? "0 0 18px rgba(127, 212, 255, 0.7)"
          : "0 0 24px rgba(255, 92, 114, 0.85)";
      return;
    }

    // Toque 3: ¡Explosión!
    photoObj.exploded = true;
    const rect = img.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    burstCount += 1;
    counterValueEl.textContent = burstCount;

    if (burstCount >= 10) {
      unlockSideImages();
    }

    // 30% de probabilidad de explosión gigante difuminada
    const isGiant = Math.random() < 0.3;

    if (isGiant) {
      img.classList.add("giant-explode");
      spawnExplosion(centerX, centerY);
      setTimeout(() => spawnExplosion(centerX, centerY), 180);
      setTimeout(() => img.remove(), 650);
    } else {
      spawnExplosion(centerX, centerY);
      img.remove();
    }
  });

  fallingLayer.appendChild(img);
  activePhotos.push(photoObj);
}

// Lanza muchas más imágenes (una cada 0.85s, hasta 18 simultáneas)
setInterval(() => {
  if (document.visibilityState === "visible" && activePhotos.length < 18) {
    spawnFallingPhoto();
  }
}, 850);

/* ==========================================================================
   Bucle principal de animación
   ========================================================================== */
function animate() {
  ctx.clearRect(0, 0, width, height);

  // 1. Estrellas parpadeantes
  for (const s of stars) {
    s.alpha += s.speed;
    if (s.alpha > 1 || s.alpha < 0.2) s.speed *= -1;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${s.alpha.toFixed(2)})`;
    ctx.fill();
  }

  // 2. Copos de nieve
  ctx.fillStyle = "rgba(255, 255, 255, 0.82)";
  for (const f of snowflakes) {
    f.wobble += 0.02;
    f.y += f.speedY;
    f.x += f.speedX + Math.sin(f.wobble) * 0.35;

    if (f.y > height + 6) {
      f.y = -6;
      f.x = Math.random() * width;
    }
    if (f.x > width + 6) f.x = -6;
    if (f.x < -6) f.x = width + 6;

    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Partículas de explosión
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.gravity;
    p.alpha -= p.decay;

    if (p.alpha <= 0) {
      particles.splice(i, 1);
      continue;
    }

    ctx.globalAlpha = p.alpha;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // 4. Actualización de posición y escala de las imágenes que caen
  for (let i = activePhotos.length - 1; i >= 0; i--) {
    const p = activePhotos[i];
    if (p.exploded) {
      activePhotos.splice(i, 1);
      continue;
    }

    p.phase += p.swaySpeed;
    p.y += p.speedY;
    const offsetX = Math.sin(p.phase) * p.swayAmp;
    const angle = p.rotation + Math.sin(p.phase) * 8;

    p.el.style.top = `${p.y}px`;
    p.el.style.transform = `translateX(${offsetX}px) rotate(${angle}deg) scale(${p.scale})`;

    if (p.y > height + 90) {
      p.el.remove();
      activePhotos.splice(i, 1);
    }
  }

  requestAnimationFrame(animate);
}

/* ==========================================================================
   Modales, personalización y generador de código QR
   ========================================================================== */
const modalCustomize = document.getElementById("modal-customize");
const modalQr = document.getElementById("modal-qr");

function openModal(modal) {
  modal.classList.remove("hidden");
}

function closeModal(modal) {
  modal.classList.add("hidden");
}

document.getElementById("btn-customize").addEventListener("click", () => openModal(modalCustomize));
document.getElementById("btn-qr").addEventListener("click", () => {
  openModal(modalQr);
  generateQR();
});

document.querySelectorAll(".btn-close").forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetId = btn.getAttribute("data-close");
    closeModal(document.getElementById(targetId));
  });
});

[modalCustomize, modalQr].forEach((modal) => {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal(modal);
  });
});

const inputSnow = document.getElementById("input-snow");
const snowLabel = document.getElementById("snow-label");

inputSnow.addEventListener("input", () => {
  const val = Number(inputSnow.value);
  snowLabel.textContent = val < 50 ? "Suave" : val < 100 ? "Media" : "Intensa";
  setSnowCount(val);
});

document.getElementById("toggle-images").addEventListener("change", (e) => {
  fallingImagesEnabled = e.target.checked;
  if (!fallingImagesEnabled) {
    fallingLayer.innerHTML = "";
    activePhotos.length = 0;
  }
});

document.getElementById("input-upload").addEventListener("change", (e) => {
  const files = Array.from(e.target.files || []);
  if (files.length === 0) return;
  imageSources = files.map((file) => URL.createObjectURL(file));
  if (sideUnlocked) {
    sideImgLeft.src = imageSources[0];
    sideImgRight.src = imageSources[1] || imageSources[0];
  }
});

document.getElementById("btn-apply").addEventListener("click", () => {
  document.getElementById("card-title").textContent = document.getElementById("input-title").value;
  document.getElementById("card-message").textContent = document.getElementById("input-message").value;
  document.getElementById("card-signature").textContent = document.getElementById("input-signature").value;
  closeModal(modalCustomize);
});

const qrBox = document.getElementById("qr-box");
const inputUrl = document.getElementById("input-url");
inputUrl.value = window.location.href;

let qrInstance = null;

function generateQR() {
  const url = inputUrl.value.trim() || window.location.href;
  qrBox.innerHTML = "";
  if (typeof QRCode === "undefined") {
    qrBox.textContent = "Necesitas conexión para cargar la librería de QR.";
    return;
  }
  qrInstance = new QRCode(qrBox, {
    text: url,
    width: 190,
    height: 190,
    colorDark: "#071326",
    colorLight: "#ffffff",
    correctLevel: QRCode.CorrectLevel.H,
  });
}

document.getElementById("btn-refresh-qr").addEventListener("click", generateQR);

document.getElementById("btn-download-qr").addEventListener("click", () => {
  const img = qrBox.querySelector("img");
  const cv = qrBox.querySelector("canvas");
  const dataUrl = img ? img.src : cv ? cv.toDataURL("image/png") : null;
  if (!dataUrl) return;

  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = "postal-navidad-qr.png";
  link.click();
});

// Arranque inicial con varias imágenes ya en caída
initStars();
setSnowCount(75);
for (let i = 0; i < 4; i++) {
  setTimeout(spawnFallingPhoto, i * 250);
}
animate();
