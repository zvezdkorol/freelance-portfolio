/**
 * ORBIT-01® 3D Brand Showcase — Interactive 3D Stage, Render Switcher & Shader Tokens
 */

const RENDERS = {
  hero: {
    src: './assets/render-hero.jpg',
    tag: 'SCENE 01 · CYCLES X · 4096 SAMPLES',
    title: 'Obsidian Ceramic & Brushed Titanium Enclosure',
  },
  exploded: {
    src: './assets/render-exploded.jpg',
    tag: 'SCENE 02 · EXPLODED ASSEMBLY · 18 COMPONENTS',
    title: 'Precision-Machined Acoustic Driver & Ring Architecture',
  },
  material: {
    src: './assets/render-material.jpg',
    tag: 'SCENE 03 · LOOKDEV · PRINCIPLED BSDF',
    title: 'Anodized Metal, Raw Titanium & Smoked Glass Study',
  },
};

const FINISHES = {
  obsidian: {
    accent: '#e87a3d',
    glow: 'rgba(232, 122, 61, 0.28)',
    metallic: '0.82',
    roughness: '0.26',
    ior: '1.52',
  },
  titanium: {
    accent: '#d9b382',
    glow: 'rgba(217, 179, 130, 0.28)',
    metallic: '0.96',
    roughness: '0.22',
    ior: '2.50',
  },
  amber: {
    accent: '#f2c98a',
    glow: 'rgba(242, 201, 138, 0.24)',
    metallic: '0.45',
    roughness: '0.38',
    ior: '1.48',
  },
};

const toastEl = document.getElementById('toast');
let toastTimer;
function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2000);
}

// 1. 3D Perspective Tilt & Specular Rim Reflection
const stageCard = document.getElementById('stage-card');
if (stageCard && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  stageCard.addEventListener('pointermove', (e) => {
    const rect = stageCard.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    const rotateY = (x - 0.5) * 9;
    const rotateX = (0.5 - y) * 7;

    stageCard.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    stageCard.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
    stageCard.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
  });

  stageCard.addEventListener('pointerleave', () => {
    stageCard.style.transform = 'rotateX(0deg) rotateY(0deg)';
  });
}

// 2. Render Angle Switcher
const stageImg = document.getElementById('stage-img');
const captionTag = document.getElementById('render-caption-tag');
const captionTitle = document.getElementById('render-caption-title');

document.querySelectorAll('[data-render]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const data = RENDERS[btn.dataset.render];
    if (!data || !stageImg) return;

    document.querySelectorAll('[data-render]').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');

    stageImg.style.opacity = '0.25';
    setTimeout(() => {
      stageImg.src = data.src;
      captionTag.textContent = data.tag;
      captionTitle.textContent = data.title;
      stageImg.style.opacity = '1';
    }, 160);
  });
});

// 3. Blender Viewport Grid & Clay Toggle
const gridOverlay = document.getElementById('blender-grid');
const gridBtn = document.getElementById('toggle-grid-btn');
gridBtn?.addEventListener('click', () => {
  const active = gridOverlay?.classList.toggle('is-visible');
  gridBtn.classList.toggle('is-active', active);
  gridBtn.textContent = `Viewport Grid: ${active ? 'On' : 'Off'}`;
});

const shaderBtn = document.getElementById('toggle-shader-btn');
shaderBtn?.addEventListener('click', () => {
  const active = stageImg?.classList.toggle('is-wireframe');
  shaderBtn.classList.toggle('is-active', active);
  shaderBtn.textContent = active ? 'Final Render' : 'Clay / Monochrome';
});

// 4. Material / Finish Switcher
document.querySelectorAll('[data-finish]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const f = FINISHES[btn.dataset.finish];
    if (!f) return;

    document.querySelectorAll('[data-finish]').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');

    document.documentElement.style.setProperty('--accent', f.accent);
    document.documentElement.style.setProperty('--accent-glow', f.glow);

    document.getElementById('shader-metallic').textContent = f.metallic;
    document.getElementById('shader-roughness').textContent = f.roughness;
    document.getElementById('shader-ior').textContent = f.ior;
    showToast(`Applied ${btn.textContent} shader preset`);
  });
});

// 5. Swatch Copy HEX
document.querySelectorAll('.swatch-btn[data-hex]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const hex = btn.dataset.hex;
    try {
      await navigator.clipboard.writeText(hex);
    } catch {}
    showToast(`Copied ${hex} to clipboard`);
  });
});
