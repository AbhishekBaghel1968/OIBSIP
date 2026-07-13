/* ==========================================================================
   THE LEGACY OF RATAN TATA — BEHAVIOR ENGINE (script.js)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // 1. SPLASH PRELOADER FADE OUT
    // ==========================================
    const preloader = document.getElementById('preloader');
    
    window.addEventListener('load', () => {
        if (preloader) {
            preloader.classList.add('fade-out');
            
            // Start hero typing animation once loaded
            setTimeout(startTypingAnimation, 500);
        }
    });

    // Fallback if load event takes too long
    setTimeout(() => {
        if (preloader && !preloader.classList.contains('fade-out')) {
            preloader.classList.add('fade-out');
            startTypingAnimation();
        }
    }, 3000);


    // ==========================================
    // 2. THEME STORAGE & TOGGLE SWITCHER
    // ==========================================
    const themeToggle = document.getElementById('themeToggle');
    const savedTheme = localStorage.getItem('theme') || 'dark';
    
    // Set initial theme
    document.documentElement.setAttribute('data-theme', savedTheme);

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const targetTheme = currentTheme === 'dark' ? 'light' : 'dark';
            
            document.documentElement.setAttribute('data-theme', targetTheme);
            localStorage.setItem('theme', targetTheme);
        });
    }


    // ==========================================
    // 3. CUSTOM CURSOR FOLLOWER (Fine Pointers)
    // ==========================================
    const cursorDot = document.getElementById('customCursor');
    const cursorGlow = document.getElementById('customCursorGlow');

    if (cursorDot && cursorGlow) {
        // Track mouse movement
        document.addEventListener('mousemove', (e) => {
            const posX = e.clientX;
            const posY = e.clientY;

            // Immediate position for inner dot
            cursorDot.style.left = `${posX}px`;
            cursorDot.style.top = `${posY}px`;

            // Smooth trailing effect for glow circle
            cursorGlow.animate({
                left: `${posX}px`,
                top: `${posY}px`
            }, { duration: 220, fill: 'forwards' });
        });

        // Interactive hover states binder
        function bindCursorHover(elements) {
            elements.forEach(el => {
                el.addEventListener('mouseenter', () => {
                    cursorDot.classList.add('hover');
                    cursorGlow.classList.add('hover');
                });
                el.addEventListener('mouseleave', () => {
                    cursorDot.classList.remove('hover');
                    cursorGlow.classList.remove('hover');
                });
            });
        }
        
        // Bind to elements
        bindCursorHover(document.querySelectorAll('a, button, [role="button"], .epoch-btn, .gallery-slide-item, .dot, .slider-dot-item, .lightbox-close'));
    }


    // ==========================================
    // 4. STICKY HEADER & NAV HIGHLIGHTING
    // ==========================================
    const mainNav = document.getElementById('mainNav');
    const sections = document.querySelectorAll('section, header');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        // Sticky transition
        if (window.scrollY > 50) {
            mainNav.classList.add('sticky');
        } else {
            mainNav.classList.remove('sticky');
        }

        // Active link highlighting based on scroll position
        let currentSectionId = 'hero';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= (sectionTop - 150)) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    }, { passive: true });


    // ==========================================
    // 5. TEXT TYPING ANIMATION (Hero Title)
    // ==========================================
    const typingTextEl = document.getElementById('typingText');
    const textToType = "A Tribute to Integrity & Legacy";
    let typingIndex = 0;

    function startTypingAnimation() {
        if (!typingTextEl) return;
        typingTextEl.textContent = "";
        typeCharacter();
    }

    function typeCharacter() {
        if (typingIndex < textToType.length) {
            typingTextEl.textContent += textToType.charAt(typingIndex);
            typingIndex++;
            setTimeout(typeCharacter, 75);
        }
    }


    // ==========================================
    // 6. BACKGROUND PARTICLE CANVAS ANIMATION
    // ==========================================
    const canvas = document.getElementById('particleCanvas');
    
    if (canvas && window.innerWidth > 768) {
        const ctx = canvas.getContext('2d');
        let particles = [];
        const maxParticles = 45;

        // Resize Canvas
        function resizeCanvas() {
            canvas.width = canvas.parentElement.clientWidth;
            canvas.height = canvas.parentElement.clientHeight;
        }

        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();

        // Particle Blueprint
        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.radius = Math.random() * 1.5 + 0.5;
                this.vx = (Math.random() - 0.5) * 0.25;
                this.vy = (Math.random() - 0.5) * 0.25;
                this.opacity = Math.random() * 0.5 + 0.1;
            }

            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(212, 175, 55, ${this.opacity})`;
                ctx.fill();
            }

            update() {
                this.x += this.vx;
                this.y += this.vy;

                // Wraparound boundary checks
                if (this.x < 0) this.x = canvas.width;
                if (this.x > canvas.width) this.x = 0;
                if (this.y < 0) this.y = canvas.height;
                if (this.y > canvas.height) this.y = 0;
            }
        }

        // Initialize Particles
        for (let i = 0; i < maxParticles; i++) {
            particles.push(new Particle());
        }

        // Animating loop
        function animateParticles() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(p => {
                p.update();
                p.draw();
            });
            requestAnimationFrame(animateParticles);
        }

        animateParticles();
    }


    // ==========================================
    // 7. BUTTON RIPPLE CLICK TRIGGERS
    // ==========================================
    const rippleButtons = document.querySelectorAll('.btn-primary, .btn-secondary');

    rippleButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            // Remove previous ripples if any
            const existingRipples = this.querySelectorAll('.ripple-span');
            existingRipples.forEach(r => r.remove());

            const ripple = document.createElement('span');
            ripple.classList.add('ripple-span');

            // Find absolute coordinates of the click relative to button bounds
            const rect = this.getBoundingClientRect();
            const posX = e.clientX - rect.left;
            const posY = e.clientY - rect.top;

            // Size matching standard diagonal radius
            const size = Math.max(rect.width, rect.height);
            ripple.style.width = ripple.style.height = `${size}px`;
            ripple.style.left = `${posX - size / 2}px`;
            ripple.style.top = `${posY - size / 2}px`;

            this.appendChild(ripple);

            // Cleanup after animation completes
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });


    // ==========================================
    // 8. READING PROGRESS SCROLL BAR
    // ==========================================
    const readingProgress = document.getElementById('readingProgressBar');

    if (readingProgress) {
        window.addEventListener('scroll', () => {
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const scrollPercent = (window.scrollY / docHeight) * 100;
            readingProgress.style.width = `${scrollPercent}%`;
        }, { passive: true });
    }


    // ==========================================
    // 9. INTERACTIVE TIMELINE SYSTEM
    // ==========================================
    const epochButtons = document.querySelectorAll('.epoch-btn');
    const timelineCards = document.querySelectorAll('.timeline-content-card');
    const progressLine = document.getElementById('timelineProgress');

    function updateTimeline(index) {
        epochButtons.forEach((btn, idx) => {
            btn.classList.remove('active');
            btn.setAttribute('aria-selected', idx === index ? 'true' : 'false');
        });
        epochButtons[index].classList.add('active');

        timelineCards.forEach(card => {
            card.classList.remove('active');
            card.setAttribute('aria-hidden', 'true');
        });
        const targetCard = document.getElementById(`epoch-card-${index}`);
        if (targetCard) {
            targetCard.classList.add('active');
            targetCard.setAttribute('aria-hidden', 'false');
        }

        const progressPercent = (index / (epochButtons.length - 1)) * 100;
        if (progressLine) {
            progressLine.style.height = `${progressPercent}%`;
        }
    }

    epochButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const index = parseInt(e.currentTarget.getAttribute('data-index'), 10);
            updateTimeline(index);
        });
    });

    // Keyboard Nav inside Timeline Epochs
    const epochsContainer = document.querySelector('.timeline-epochs');
    if (epochsContainer) {
        epochsContainer.addEventListener('keydown', (e) => {
            let activeIdx = -1;
            epochButtons.forEach((btn, idx) => {
                if (btn === document.activeElement) activeIdx = idx;
            });

            if (activeIdx !== -1) {
                if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                    e.preventDefault();
                    let nextIdx = (activeIdx + 1) % epochButtons.length;
                    epochButtons[nextIdx].focus();
                    updateTimeline(nextIdx);
                } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                    e.preventDefault();
                    let prevIdx = (activeIdx - 1 + epochButtons.length) % epochButtons.length;
                    epochButtons[prevIdx].focus();
                    updateTimeline(prevIdx);
                }
            }
        });
    }


    // ==========================================
    // 10. GALLERY IMAGE SLIDER
    // ==========================================
    const sliderTrack = document.getElementById('sliderTrack');
    const slides = document.querySelectorAll('.gallery-slide-item');
    const prevBtn = document.getElementById('sliderPrevBtn');
    const nextBtn = document.getElementById('sliderNextBtn');
    const dotsContainer = document.getElementById('sliderDots');
    
    let currentSlide = 0;
    const slideCount = slides.length;

    if (sliderTrack && slides.length > 0) {
        // Create indicators
        for (let i = 0; i < slideCount; i++) {
            const dot = document.createElement('span');
            dot.classList.add('slider-dot-item');
            if (i === 0) dot.classList.add('active');
            dot.setAttribute('data-slide', i);
            dot.setAttribute('role', 'tab');
            dot.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
            dot.setAttribute('aria-label', `Go to Slide image ${i+1}`);
            dot.setAttribute('tabindex', '0');
            dotsContainer.appendChild(dot);
        }

        const sliderDots = document.querySelectorAll('.slider-dot-item');

        function updateSlider(index) {
            if (index < 0) {
                currentSlide = slideCount - 1;
            } else if (index >= slideCount) {
                currentSlide = 0;
            } else {
                currentSlide = index;
            }
            
            sliderTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
            
            sliderDots.forEach((dot, idx) => {
                dot.classList.remove('active');
                dot.setAttribute('aria-selected', idx === currentSlide ? 'true' : 'false');
            });
            sliderDots[currentSlide].classList.add('active');
        }

        prevBtn.addEventListener('click', () => updateSlider(currentSlide - 1));
        nextBtn.addEventListener('click', () => updateSlider(currentSlide + 1));

        sliderDots.forEach(dot => {
            dot.addEventListener('click', (e) => {
                const targetIdx = parseInt(e.currentTarget.getAttribute('data-slide'), 10);
                updateSlider(targetIdx);
            });
            dot.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    const targetIdx = parseInt(e.currentTarget.getAttribute('data-slide'), 10);
                    updateSlider(targetIdx);
                }
            });
        });

        // Global Keydown Slider Nav when focusing slider zone
        const sliderArea = document.querySelector('.gallery-slider-wrapper');
        if (sliderArea) {
            sliderArea.addEventListener('keydown', (e) => {
                if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    updateSlider(currentSlide + 1);
                } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    updateSlider(currentSlide - 1);
                }
            });
        }
    }


    // ==========================================
    // 11. GALLERY LIGHTBOX MODAL
    // ==========================================
    const lightboxModal = document.getElementById('lightboxModal');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxClose = document.getElementById('lightboxClose');
    let triggerElement = null; // Store item clicked to restore focus

    slides.forEach(item => {
        function openLightbox() {
            const src = item.getAttribute('data-src');
            const caption = item.getAttribute('data-caption');
            triggerElement = item;

            if (lightboxModal && lightboxImg && lightboxCaption) {
                lightboxImg.src = src;
                lightboxCaption.textContent = caption;
                lightboxModal.classList.add('active');
                lightboxModal.setAttribute('aria-hidden', 'false');
                document.body.style.overflow = 'hidden';
                
                // Set keyboard focus inside modal close
                setTimeout(() => lightboxClose.focus(), 100);
            }
        }

        item.addEventListener('click', openLightbox);
        item.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openLightbox();
            }
        });
    });

    function closeLightbox() {
        if (lightboxModal) {
            lightboxModal.classList.remove('active');
            lightboxModal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
            
            // Restore focus
            if (triggerElement) {
                triggerElement.focus();
            }

            setTimeout(() => {
                if (lightboxImg) lightboxImg.src = '';
            }, 300);
        }
    }

    if (lightboxClose) {
        lightboxClose.addEventListener('click', closeLightbox);
        lightboxClose.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                closeLightbox();
            }
        });
    }

    if (lightboxModal) {
        lightboxModal.addEventListener('click', (e) => {
            if (e.target === lightboxModal) {
                closeLightbox();
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeLightbox();
        }
    });


    // ==========================================
    // 12. QUOTE SLIDER (CAROUSEL)
    // ==========================================
    const quoteSlides = document.querySelectorAll('.quote-slide');
    const quoteDots = document.querySelectorAll('.dot');
    let currentQuoteIndex = 0;
    let quoteInterval;

    function showQuote(index) {
        quoteSlides.forEach(slide => slide.classList.remove('active'));
        quoteDots.forEach((dot, idx) => {
            dot.classList.remove('active');
            dot.setAttribute('aria-selected', idx === index ? 'true' : 'false');
        });

        quoteSlides[index].classList.add('active');
        quoteDots[index].classList.add('active');
        currentQuoteIndex = index;
    }

    function nextQuote() {
        let index = currentQuoteIndex + 1;
        if (index >= quoteSlides.length) {
            index = 0;
        }
        showQuote(index);
    }

    function startQuoteSlider() {
        quoteInterval = setInterval(nextQuote, 8000);
    }

    function resetQuoteSlider() {
        clearInterval(quoteInterval);
        startQuoteSlider();
    }

    quoteDots.forEach(dot => {
        dot.addEventListener('click', (e) => {
            const index = parseInt(e.currentTarget.getAttribute('data-quote'), 10);
            showQuote(index);
            resetQuoteSlider();
        });
        dot.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                const index = parseInt(e.currentTarget.getAttribute('data-quote'), 10);
                showQuote(index);
                resetQuoteSlider();
            }
        });
    });

    startQuoteSlider();


    // ==========================================
    // 13. INTERSECTION OBSERVER STATS COUNT-UP
    // ==========================================
    const statsGrid = document.querySelector('.stats-counter-grid');
    const counterValues = document.querySelectorAll('.counter-val');
    let statsAnimated = false;

    function animateCounters() {
        counterValues.forEach(counter => {
            const targetVal = parseInt(counter.parentElement.getAttribute('data-target'), 10);
            const duration = 2000;
            const startTime = performance.now();

            function updateCounter(currentTime) {
                const elapsedTime = currentTime - startTime;
                const progress = Math.min(elapsedTime / duration, 1);
                
                // Ease out cubic
                const easeProgress = 1 - Math.pow(1 - progress, 3);
                const currentVal = Math.floor(easeProgress * targetVal);
                
                counter.textContent = currentVal;

                if (progress < 1) {
                    requestAnimationFrame(updateCounter);
                } else {
                    counter.textContent = targetVal;
                }
            }

            requestAnimationFrame(updateCounter);
        });
    }

    if (statsGrid) {
        const statsObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !statsAnimated) {
                    animateCounters();
                    statsAnimated = true;
                    statsObserver.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.15
        });

        statsObserver.observe(statsGrid);
    }


    // ==========================================
    // 14. FLOATING BACK TO TOP BUTTON
    // ==========================================
    const backToTopBtn = document.getElementById('backToTop');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 400) {
            backToTopBtn.classList.add('visible');
        } else {
            backToTopBtn.classList.remove('visible');
        }
    }, { passive: true });

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }


    // ==========================================
    // 15. RESPONSIVE MOBILE NAVIGATION MENU
    // ==========================================
    const menuToggle = document.getElementById('menuToggle');
    const menuLinksContainer = document.getElementById('navLinks');
    const menuLinks = document.querySelectorAll('.nav-link');

    if (menuToggle && menuLinksContainer) {
        menuToggle.addEventListener('click', () => {
            menuLinksContainer.classList.toggle('active');
            const isOpen = menuLinksContainer.classList.contains('active');
            menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            menuToggle.innerHTML = isOpen ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
        });

        menuLinks.forEach(link => {
            link.addEventListener('click', () => {
                menuLinksContainer.classList.remove('active');
                menuToggle.setAttribute('aria-expanded', 'false');
                menuToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
            });
        });
    }

    // ==========================================
    // 16. SCROLL REVEAL ENGINE (IntersectionObserver)
    // ==========================================
    const revealElements = document.querySelectorAll('.scroll-reveal');
    if (revealElements.length > 0) {
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    revealObserver.unobserve(entry.target); // Reveal only once
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px' // Trigger slightly before entering viewport
        });

        revealElements.forEach(el => {
            revealObserver.observe(el);
        });
    }

});
