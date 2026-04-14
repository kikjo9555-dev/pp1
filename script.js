// GSAP Registration
gsap.registerPlugin(ScrollTrigger);

// ============================================================
// 1. Lenis Smooth Scroll (synced with GSAP)
// ============================================================
const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true
});

lenis.on('scroll', ScrollTrigger.update);

gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

// ============================================================
// 2. Three.js Background Particles
// ============================================================
const canvas = document.querySelector('#bg-canvas');
const scene = new THREE.Scene();
const camera3 = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const particlesCount = 300;
const positions = new Float32Array(particlesCount * 3);
const particleGeometry = new THREE.BufferGeometry();

for (let i = 0; i < particlesCount * 3; i++) {
    positions[i] = (Math.random() - 0.5) * 15;
}
particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

const particleMaterial = new THREE.PointsMaterial({
    size: 0.06,
    color: 0xff0055,
    transparent: true,
    opacity: 0.7,
    blending: THREE.AdditiveBlending
});

scene.add(new THREE.Points(particleGeometry, particleMaterial));
camera3.position.z = 5;

let mouseX = 0, mouseY = 0;
window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
});

function animateThree() {
    scene.children.forEach(c => { c.rotation.y += 0.001; c.rotation.x += 0.0005; });
    camera3.position.x += (mouseX * 0.5 - camera3.position.x) * 0.05;
    camera3.position.y += (-mouseY * 0.5 - camera3.position.y) * 0.05;
    camera3.lookAt(scene.position);
    renderer.render(scene, camera3);
    requestAnimationFrame(animateThree);
}
animateThree();

// ============================================================
// 3. 3D Tunnel â€” Starts at the TOP of the page
// ============================================================
const tunnelContainer = document.getElementById('photo-tunnel');
const tunnelWorld = document.createElement('div');
tunnelWorld.className = 'tunnel-world';
tunnelContainer.appendChild(tunnelWorld);

const tunnelImages = [
    'whatsapp/1.jpeg',  'whatsapp/2.jpeg',  'whatsapp/3.jpeg',
    'whatsapp/6.jpeg',  'whatsapp/15.jpeg', 'whatsapp/16.jpeg',
    'whatsapp/4.jpeg',  'whatsapp/5.jpeg',  'whatsapp/10.jpeg',
    'whatsapp/11.jpeg', 'whatsapp/12.jpeg', 'whatsapp/13.jpeg'
];

const zSpacing = 1200;
const isMobile = window.innerWidth <= 768;

tunnelImages.forEach((src, i) => {
    const frame = document.createElement('div');
    frame.className = 'tunnel-frame';
    frame.style.transform = `translate(-50%, -50%) translateZ(${-i * zSpacing}px)`;

    const img = document.createElement('img');
    img.src = src;
    img.className = 'tunnel-photo';

    const spreadX = isMobile ? 20 : 45;
    const spreadY = isMobile ? 20 : 35;
    const offX = (Math.random() - 0.5) * spreadX;
    const offY = (Math.random() - 0.5) * spreadY;
    const rotZ = (Math.random() - 0.5) * 20;

    img.style.transform = `translate(${offX}vw, ${offY}vh) rotateZ(${rotZ}deg)`;

    frame.appendChild(img);
    tunnelWorld.appendChild(frame);
});

// Drive the tunnel from page top â€” no blank section needed
const totalZ = (tunnelImages.length - 1) * zSpacing;
const tunnelSection = document.querySelector('.tunnel-section-first');

gsap.to(tunnelWorld, {
    z: totalZ + 1000,
    ease: "none",
    scrollTrigger: {
        trigger: tunnelSection,
        start: "top top",
        end: "bottom bottom",
        scrub: 1,
        onUpdate: (self) => {
            // Depth of field effect
            const currentWorldZ = gsap.getProperty(tunnelWorld, "z");
            document.querySelectorAll('.tunnel-photo').forEach((img, i) => {
                const imgZ = -i * zSpacing + currentWorldZ;
                const dist = Math.abs(imgZ);
                const blurVal = Math.min(Math.max((dist - 400) / 300, 0), 8);
                img.style.filter = `blur(${blurVal}px)`;
                img.style.opacity = dist < 2200 ? 1 : 0;
            });

            // Fade out the hero text as you scroll into the tunnel
            const heroBox = document.querySelector('.hero-on-tunnel');
            if (heroBox) {
                const fadeOpacity = Math.max(0, 1 - self.progress * 3);
                heroBox.style.opacity = fadeOpacity;
                heroBox.style.transform = `translateY(calc(-50% + ${self.progress * 80}px))`;
            }

            // Hide scroll indicator after first photo
            const indicator = document.querySelector('.scroll-indicator-v2');
            if (indicator) {
                indicator.style.opacity = Math.max(0, 1 - self.progress * 8);
            }
        }
    }
});

// ============================================================
// 4. Bento Grid Parallax (staggered reveal)
// ============================================================
gsap.utils.toArray('.bento-item').forEach(item => {
    gsap.from(item, {
        y: 80,
        opacity: 0,
        duration: 1,
        scrollTrigger: {
            trigger: item,
            start: "top bottom-=100",
            end: "top center",
            scrub: true
        }
    });
});

// ============================================================
// 5. Reveal-Up Animations (AI dream cards etc.)
// ============================================================
gsap.utils.toArray('.reveal-up').forEach(el => {
    gsap.from(el, {
        y: 80,
        opacity: 0,
        duration: 1,
        scrollTrigger: {
            trigger: el,
            start: "top 88%",
            toggleActions: "play none none reverse"
        }
    });
});

// ============================================================
// 6. Audio Controller
// ============================================================
const playBtn = document.getElementById('play-btn');
const audio = document.getElementById('bg-music');

if (playBtn) {
    playBtn.addEventListener('click', () => {
        if (audio.paused) {
            audio.play().catch(err => console.log("Audio blocked:", err));
            playBtn.innerHTML = "Our Magic is Playing â¤ï¸";
        } else {
            audio.pause();
            playBtn.innerHTML = "Activate Our Magic ðŸŽ¶";
        }
    });
}

// ============================================================
// 7. Hard-Refresh Fix â€” force layout recalculation on load
// ============================================================
window.addEventListener('load', () => {
    // Scroll to top on every load to prevent stuck scroll state
    window.scrollTo(0, 0);
    lenis.scrollTo(0, { immediate: true });
    
    // Force ScrollTrigger to re-measure all pinned elements
    setTimeout(() => {
        ScrollTrigger.refresh();
    }, 300);
});

// ============================================================
// 8. Window Resize Handler
// ============================================================
window.addEventListener('resize', () => {
    camera3.aspect = window.innerWidth / window.innerHeight;
    camera3.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    ScrollTrigger.refresh();
});
