/* static/script.js */

// Form Validation for Login/Signup
function validateAuth(form) {
    // Basic validation handled by 'required' attribute naturally
    const btn = form.querySelector('button');
    btn.innerHTML = '<span>Processing...</span><div class="hover-effect"></div>';
    btn.style.opacity = '0.8';
    btn.style.pointerEvents = 'none';
    return true;
}

// Predictor Form Submission with Loader
function validateAndShowLoading() {
    const btn = document.getElementById('predict-btn');
    const loader = document.getElementById('loader');
    
    // Hide button and show loader
    btn.style.display = 'none';
    loader.style.display = 'block';
    
    // Allow form to submit
    return true;
}

// Intersection Observer for Scroll Animations on Result Page
document.addEventListener("DOMContentLoaded", () => {
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const animatedElements = document.querySelectorAll('.scroll-animate');
    animatedElements.forEach((el, index) => {
        // Add dynamic delay class if not present
        if(!el.className.includes("delay")) {
            el.style.animationDelay = `${index * 0.1}s`;
        }
        observer.observe(el);
    });
    
    // Auto-trigger if elements start within viewport
    setTimeout(() => {
        animatedElements.forEach(el => {
            if(el.getBoundingClientRect().top < window.innerHeight) {
                el.classList.add('visible');
            }
        });
    }, 100);
});

// Spotlight Hover Effect on Glow Cards & Spotlight Cards
document.addEventListener('mousemove', (e) => {
    const cards = document.querySelectorAll('.glow-card, .glass-card');
    cards.forEach(card => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);
    });
});

// React Setup Pointer Sync explicitly mapped for Spotlight Cards
document.addEventListener('pointermove', (e) => {
    const x = e.clientX;
    const y = e.clientY;
    
    document.querySelectorAll('.spotlight-card').forEach(card => {
        card.style.setProperty('--x', x.toFixed(2));
        card.style.setProperty('--xp', (x / window.innerWidth).toFixed(2));
        card.style.setProperty('--y', y.toFixed(2));
        card.style.setProperty('--yp', (y / window.innerHeight).toFixed(2));
    });
});

// Interactive Liquid Background Mouse Tracker
document.addEventListener("DOMContentLoaded", () => {
    const interBubble = document.querySelector('.interactive-layer');
    if (!interBubble) return;

    const glowItem = document.createElement('div');
    glowItem.classList.add('mouse-glow');
    interBubble.appendChild(glowItem);

    let curX = window.innerWidth / 2;
    let curY = window.innerHeight / 2;
    let tgX = window.innerWidth / 2;
    let tgY = window.innerHeight / 2;

    function move() {
        curX += (tgX - curX) / 20;
        curY += (tgY - curY) / 20;
        glowItem.style.transform = `translate(${Math.round(curX)}px, ${Math.round(curY)}px)`;
        requestAnimationFrame(move);
    }

    window.addEventListener('mousemove', (e) => {
        tgX = e.clientX;
        tgY = e.clientY;
    });

    move();
});

// Realistic Interactive Environment Logic
const envCanvas = document.getElementById('treeCanvas');
if (envCanvas) {
    const ctx = envCanvas.getContext('2d', { alpha: true });
    const dpi = window.devicePixelRatio || 1;
    let cssWidth, cssHeight;

    function resize() {
        cssWidth = window.innerWidth;
        cssHeight = window.innerHeight;
        envCanvas.width = cssWidth * dpi;
        envCanvas.height = cssHeight * dpi;
    }
    window.addEventListener('resize', resize);
    resize();
    
    let targetMouseX = cssWidth / 2;
    document.addEventListener('mousemove', (e) => {
        targetMouseX = e.clientX;
    });

    let currentSway = 0;

    // Pre-generate grass blades array spanning full width
    const grassBlades = [];
    for(let i=0; i<350; i++) {
        grassBlades.push({
            baseX: i / 350,
            height: 12 + Math.random() * 20,
            baseAngle: (Math.random() - 0.5) * 0.3,
            g: 100 + Math.random() * 60, // Shading color variation
            offset: Math.random() * Math.PI * 2 // Offset for wind phase
        });
    }

    function drawLeaf(x, y, angle, size, seed) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.beginPath();
        // Trace organic leaf contour
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(size, -size/2, size, -size);
        ctx.quadraticCurveTo(-size, -size/2, 0, 0);
        
        // Realistic varied leaf green colors based on pseudo-random deterministic math
        const g = 100 + (seed % 80);
        ctx.fillStyle = `rgba(40, ${g}, 30, 0.9)`;
        ctx.fill();
        ctx.restore();
    }

    function drawTree(x, y, length, angle, branchWidth, depth, swayTarget) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        let endX = x + length * Math.sin(angle);
        let endY = y - length * Math.cos(angle);

        ctx.lineTo(endX, endY);
        // Realistic dark wood
        ctx.strokeStyle = `rgba(50, 40, 30, ${0.5 + Math.pow(depth, 1.2)*0.02})`; 
        ctx.lineWidth = branchWidth;
        ctx.lineCap = 'round';
        ctx.stroke();

        if (depth > 0) {
            // Sway reaction math -> subdued reaction so it stays "aesthetic" and doesn't bend like rubber
            const bend = swayTarget * Math.pow(10 - depth, 1.2) * 0.003; 
            
            drawTree(endX, endY, length * 0.77, angle + 0.35 + bend, branchWidth * 0.7, depth - 1, swayTarget);
            drawTree(endX, endY, length * 0.74, angle - 0.32 + bend, branchWidth * 0.7, depth - 1, swayTarget);
            
            if (depth === 5 || depth === 3) {
                drawTree(endX, endY, length * 0.55, angle + (bend*1.5), branchWidth * 0.5, depth - 1, swayTarget);
            }
        } else {
            // Draw real leaf shapes
            drawLeaf(endX, endY, angle + 1.2, 5, x);
            drawLeaf(endX, endY, angle - 1.2, 5, y);
            drawLeaf(endX, endY, angle, 6, x+y);
        }
    }

    function animateEnv() {
        ctx.save();
        ctx.scale(dpi, dpi);
        ctx.clearRect(0, 0, cssWidth, cssHeight);
        
        // Minor reaction sway based on mouse position relative to canvas width
        let reactAmount = ((targetMouseX / cssWidth) * 2 - 1); 
        let treeSwayTarget = reactAmount * 1.5; 
        currentSway += (treeSwayTarget - currentSway) * 0.03; // Smooth minimal interpolation
        
        let windTime = Date.now() * 0.001;

        // 1. Draw Grass
        grassBlades.forEach(blade => {
            let x = blade.baseX * cssWidth;
            ctx.beginPath();
            ctx.moveTo(x, cssHeight);
            
            // Grass pointer bending: gentle incline towards mouse depending on proximity
            let pointerDist = targetMouseX - x;
            let pointerInfluence = 0;
            if(Math.abs(pointerDist) < cssWidth / 2) {
                pointerInfluence = (pointerDist / cssWidth) * 0.3; // Very slight bend
            }
            
            // Natural ambient wind
            let wind = Math.sin(windTime + blade.offset) * 0.05;
            
            let bend = blade.baseAngle + pointerInfluence + wind;
            
            ctx.quadraticCurveTo(x, cssHeight - blade.height/2, x + bend * blade.height, cssHeight - blade.height);
            ctx.strokeStyle = `rgba(40, ${blade.g}, 30, 0.7)`;
            ctx.lineWidth = 1.5;
            ctx.lineCap = 'round';
            ctx.stroke();
        });

        // 2. Draw aesthetic small tree at bottom right (100 pixels from edge)
        // Length 60 and Branch 8 generates a significantly smaller footprint
        drawTree(cssWidth - 150, cssHeight, 60, 0, 8, 8, currentSway);
        
        ctx.restore();
        requestAnimationFrame(animateEnv);
    }
    
    animateEnv();
}

// Universal Framer Motion Native Wave Text Polyfill for ALL DOM Text
document.addEventListener("DOMContentLoaded", () => {
    function wrapTextNodes(element) {
        if (!element) return;
        const nodes = Array.from(element.childNodes);
        nodes.forEach(node => {
            if (node.nodeType === 3) { 
                const text = node.textContent;
                if (!text.trim()) return; 
                
                const fragment = document.createDocumentFragment();
                text.split('').forEach((char, index) => {
                    const span = document.createElement('span');
                    span.innerText = char;
                    // Protect standard string wrapping physics natively on inline-blocks
                    if (char === ' ') {
                        span.style.whiteSpace = 'pre';
                    }
                    span.className = 'wave-char';
                    span.style.transitionDelay = `${(index % 60) * 0.03}s`;
                    fragment.appendChild(span);
                });
                element.replaceChild(fragment, node);
            } else if (node.nodeType === 1) {
                const tag = node.tagName.toLowerCase();
                // Omit UI rendering blockers
                if (['script', 'style', 'canvas', 'svg', 'br', 'hr', 'input', 'textarea', 'img'].includes(tag)) return;
                if (node.classList.contains('wave-char')) return;
                
                node.setAttribute('data-waved', 'true');
                wrapTextNodes(node);
            }
        });
        element.classList.add('wave-parent');
    }

    const allTextSelectors = document.querySelectorAll('h1, h2, h3, h4, p, label, a, button, .neon-btn, .glitch-title, .logo, .loading-text');
    allTextSelectors.forEach(el => {
        if (!el.hasAttribute('data-waved')) {
            wrapTextNodes(el);
            el.setAttribute('data-waved', 'true');
        }
    });
});

// Universal Cloud Watcher Tracking Logic
document.addEventListener("DOMContentLoaded", () => {
    const passwordInputs = document.querySelectorAll('input[type="password"]');
    const eyes = document.querySelectorAll('.eye');
    const pupils = document.querySelectorAll('.pupil');
    
    if (eyes.length > 0) {
        let isTyping = false;

        passwordInputs.forEach(input => {
            input.addEventListener('focus', () => {
                isTyping = true;
                eyes.forEach(eye => eye.classList.add('typing'));
            });
            input.addEventListener('blur', () => {
                isTyping = false;
                eyes.forEach(eye => eye.classList.remove('typing'));
            });
        });

        // Smooth Multi-Directional View Tracking
        document.addEventListener('mousemove', (e) => {
            if (isTyping) return;
            
            const offsetX = ((e.clientX / window.innerWidth) - 0.5) * 40; 
            const offsetY = ((e.clientY / window.innerHeight) - 0.5) * 20;
            
            const clampedY = Math.min(Math.max(offsetY, -15), 5);
            
            pupils.forEach(pupil => {
                pupil.style.transform = `translate(${offsetX}px, ${clampedY}px)`;
            });
        });

        setInterval(() => {
            if (isTyping) return; 
            eyes.forEach(eye => eye.classList.add('blinking'));
            setTimeout(() => {
                eyes.forEach(eye => eye.classList.remove('blinking'));
            }, 200); 
        }, 3000);
    }
});
