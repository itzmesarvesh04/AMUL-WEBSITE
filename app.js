// Configuration & Setup
const TOTAL_FRAMES = 270;
const images = [];
const canvas = document.getElementById('scroll-canvas');
const ctx = canvas.getContext('2d');

// Scroll Animation State
const state = {
  currentFrame: 1,
  targetFrame: 1,
};

// Preloader and Hero Overlay Elements
const preloader = document.getElementById('preloader');
const loadProgress = document.getElementById('load-progress');
const loadText = document.getElementById('load-text');
const heroOverlay = document.getElementById('hero-overlay');
const header = document.querySelector('header');

// Generate File Path for Frame
function getFramePath(index) {
  const paddedIndex = String(index).padStart(3, '0');
  return `ezgif-frame-${paddedIndex}.jpg`;
}

// Preload Images
let loadedImagesCount = 0;
function preloadImages() {
  return new Promise((resolve) => {
    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const img = new Image();
      img.onload = () => {
        loadedImagesCount++;
        const progress = Math.round((loadedImagesCount / TOTAL_FRAMES) * 100);
        loadProgress.style.width = `${progress}%`;
        loadText.textContent = `${progress}%`;
        
        if (loadedImagesCount === TOTAL_FRAMES) {
          resolve();
        }
      };
      
      img.onerror = () => {
        loadedImagesCount++;
        if (loadedImagesCount === TOTAL_FRAMES) {
          resolve();
        }
      };
      
      img.src = getFramePath(i);
      images.push(img);
    }
  });
}

// Aspect Ratio Fit (Object Cover logic for Canvas)
function drawImageOnCanvas(img) {
  if (!img) return;
  
  const canvasWidth = canvas.width;
  const canvasHeight = canvas.height;
  const imgWidth = img.naturalWidth || img.width;
  const imgHeight = img.naturalHeight || img.height;
  
  // Get aspect ratios
  const canvasRatio = canvasWidth / canvasHeight;
  const imgRatio = imgWidth / imgHeight;
  
  let drawWidth, drawHeight, offsetX, offsetY;
  
  if (canvasRatio > imgRatio) {
    // Canvas is wider than image (crop top/bottom)
    drawWidth = canvasWidth;
    drawHeight = canvasWidth / imgRatio;
    offsetX = 0;
    offsetY = (canvasHeight - drawHeight) / 2;
  } else {
    // Canvas is taller than image (crop sides)
    drawWidth = canvasHeight * imgRatio;
    drawHeight = canvasHeight;
    offsetX = (canvasWidth - drawWidth) / 2;
    offsetY = 0;
  }
  
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
  ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
}

// Resize Canvas
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  
  const activeImgIndex = Math.min(TOTAL_FRAMES - 1, Math.max(0, Math.round(state.currentFrame) - 1));
  if (images[activeImgIndex]) {
    drawImageOnCanvas(images[activeImgIndex]);
  }
}

// Update Scroll Progress
function updateScrollProgress() {
  const scrollY = window.scrollY;
  
  // Transition top header transparency and blur
  if (header) {
    if (scrollY > 50) {
      header.style.backgroundColor = 'rgba(252, 249, 248, 0.75)';
      header.style.backdropFilter = 'blur(12px)';
      header.style.webkitBackdropFilter = 'blur(12px)';
      header.style.boxShadow = '0 1px 3px 0 rgba(0, 0, 0, 0.05)';
    } else {
      header.style.backgroundColor = 'transparent';
      header.style.backdropFilter = 'none';
      header.style.webkitBackdropFilter = 'none';
      header.style.boxShadow = 'none';
    }
  }
  
  // Fade out hero overlay dynamically (fully invisible by 1.2 times viewport height)
  if (heroOverlay) {
    const fadeLimit = window.innerHeight * 1.2;
    const opacity = Math.max(0, 1 - (scrollY / fadeLimit));
    heroOverlay.style.opacity = opacity;
    heroOverlay.style.display = opacity === 0 ? 'none' : 'flex';
  }
  
  // The scroll animation plays over the first 400vh (4 times viewport height)
  // This allows the animation to play fully before the Tailwind content sections scroll up.
  const animationRange = window.innerHeight * 4; 
  
  const scrollFraction = Math.min(1, Math.max(0, scrollY / animationRange));
  
  // Calculate Target Frame (1 to 270)
  state.targetFrame = Math.min(TOTAL_FRAMES, Math.max(1, Math.floor(scrollFraction * TOTAL_FRAMES) + 1));
}

// Core Animation Loop (Linear Interpolation - Lerp)
function animate() {
  const diff = state.targetFrame - state.currentFrame;
  
  if (Math.abs(diff) > 0.05) {
    state.currentFrame += diff * 0.08;
    
    const frameToDraw = Math.min(TOTAL_FRAMES - 1, Math.max(0, Math.round(state.currentFrame) - 1));
    const img = images[frameToDraw];
    if (img) {
      drawImageOnCanvas(img);
    }
  }
  
  requestAnimationFrame(animate);
}

// Initialize Application
window.addEventListener('DOMContentLoaded', async () => {
  // 1. Initial Resize Setup
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  
  // 2. Preload all frame images
  await preloadImages();
  
  // 3. Hide Preloader smoothly
  preloader.classList.add('fade-out');
  
  // 4. Initial draw of the first frame
  drawImageOnCanvas(images[0]);
  
  // 5. Enable scrolling and interactions
  window.addEventListener('scroll', updateScrollProgress);
  
  // 6. Set initial trigger state
  updateScrollProgress();
  
  // 7. Start the Lerp animation loop
  animate();
});
