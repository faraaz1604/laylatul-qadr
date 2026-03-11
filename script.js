/* ============================================
   LAYLATUL QADR WEBSITE - JAVASCRIPT
   Developed by Mohamed Faraaz
   Interactive Features, Audio & Animations
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    
    // ============ GENERATE STARS ============
    const starsContainer = document.getElementById('starsContainer');
    const starCount = 150;
    
    for (let i = 0; i < starCount; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        
        const x = Math.random() * 100;
        const y = Math.random() * 100;
        const size = Math.random() * 2.5 + 0.5;
        const duration = Math.random() * 4 + 2;
        const delay = Math.random() * 5;
        const opacity = Math.random() * 0.7 + 0.3;
        
        star.style.cssText = `
            left: ${x}%;
            top: ${y}%;
            width: ${size}px;
            height: ${size}px;
            opacity: ${opacity};
            animation-duration: ${duration}s;
            animation-delay: ${delay}s;
            box-shadow: 0 0 ${size * 2}px rgba(255, 255, 255, ${opacity * 0.5});
        `;
        
        starsContainer.appendChild(star);
    }
    
    // ============ NAVBAR SCROLL EFFECT ============
    const navbar = document.getElementById('navbar');
    const backToTop = document.getElementById('backToTop');
    
    function handleScroll() {
        const scrollY = window.scrollY;
        
        if (scrollY > 80) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        
        if (scrollY > 500) {
            backToTop.classList.add('visible');
        } else {
            backToTop.classList.remove('visible');
        }
    }
    
    window.addEventListener('scroll', handleScroll);
    handleScroll();
    
    // ============ BACK TO TOP ============
    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    
    // ============ MOBILE NAVIGATION ============
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    
    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
        document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
    });
    
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            navToggle.classList.remove('active');
            navMenu.classList.remove('active');
            document.body.style.overflow = '';
        });
    });
    
    document.addEventListener('click', (e) => {
        if (navMenu.classList.contains('active') && 
            !navMenu.contains(e.target) && 
            !navToggle.contains(e.target)) {
            navToggle.classList.remove('active');
            navMenu.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
    
    // ============ SMOOTH SCROLL ============
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                const navHeight = navbar.offsetHeight;
                const targetPosition = targetElement.offsetTop - navHeight - 10;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // ============ SCROLL ANIMATIONS ============
    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -80px 0px',
        threshold: 0.1
    };
    
    const scrollObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);
    
    document.querySelectorAll('.animate-on-scroll').forEach(el => {
        scrollObserver.observe(el);
    });
    
    // ============================================
    //  SURAH AL-QADR AUDIO PLAYER
    //  Direct CDN URL — No CORS, No API
    //  Reciter: Mishary Rashid Alafasy
    // ============================================
    
    const SURAH_QADR_URL = 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/97.mp3';
    
    const playBtn = document.getElementById('playRecitation');
    const playIcon = document.getElementById('playIcon');
    const playText = document.getElementById('playText');
    const audioProgressContainer = document.getElementById('audioProgressContainer');
    const audioProgressBar = document.getElementById('audioProgressBar');
    const audioProgress = document.getElementById('audioProgress');
    const audioCurrentTime = document.getElementById('audioCurrentTime');
    const audioDurationEl = document.getElementById('audioDuration');
    const audioLoading = document.getElementById('audioLoading');
    
    // Create audio element — NO crossOrigin to avoid CORS issues
    const surahAudio = new Audio();
    surahAudio.preload = 'none';
    
    let isPlaying = false;
    let isLoaded = false;
    
    /**
     * Format seconds into M:SS
     */
    function formatTime(seconds) {
        if (isNaN(seconds) || seconds === Infinity) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
    
    /**
     * Play / Pause button click handler
     */
    playBtn.addEventListener('click', async () => {
        
        // ---- PAUSE ----
        if (isPlaying) {
            surahAudio.pause();
            isPlaying = false;
            playIcon.textContent = '▶';
            playText.textContent = 'Resume';
            playBtn.classList.remove('playing');
            return;
        }
        
        // ---- RESUME (paused but already loaded) ----
        if (isLoaded && surahAudio.paused && surahAudio.currentTime > 0) {
            try {
                await surahAudio.play();
                isPlaying = true;
                playIcon.textContent = '⏸';
                playText.textContent = 'Pause';
                playBtn.classList.add('playing');
            } catch (err) {
                console.error('Resume error:', err);
                showToast('Could not resume. Please try again.');
            }
            return;
        }
        
        // ---- FIRST TIME PLAY ----
        audioLoading.style.display = 'flex';
        playBtn.disabled = true;
        playIcon.textContent = '⏳';
        playText.textContent = 'Loading...';
        
        try {
            surahAudio.src = SURAH_QADR_URL;
            
            // Wait for enough audio data to start playing
            await new Promise((resolve, reject) => {
                
                const onCanPlay = () => {
                    cleanup();
                    resolve();
                };
                
                const onError = () => {
                    cleanup();
                    reject(new Error('Failed to load audio'));
                };
                
                const cleanup = () => {
                    surahAudio.removeEventListener('canplaythrough', onCanPlay);
                    surahAudio.removeEventListener('canplay', onCanPlay);
                    surahAudio.removeEventListener('error', onError);
                };
                
                surahAudio.addEventListener('canplaythrough', onCanPlay, { once: true });
                surahAudio.addEventListener('canplay', onCanPlay, { once: true });
                surahAudio.addEventListener('error', onError, { once: true });
                
                surahAudio.load();
                
                // Timeout after 15 seconds
                setTimeout(() => {
                    cleanup();
                    reject(new Error('Audio loading timed out'));
                }, 15000);
            });
            
            // Play the audio
            await surahAudio.play();
            
            isPlaying = true;
            isLoaded = true;
            playIcon.textContent = '⏸';
            playText.textContent = 'Pause';
            playBtn.classList.add('playing');
            audioProgressContainer.style.display = 'flex';
            audioLoading.style.display = 'none';
            playBtn.disabled = false;
            
            showToast('Now playing: Surah Al-Qadr — Mishary Alafasy 🎧');
            
        } catch (error) {
            console.error('Playback error:', error);
            audioLoading.style.display = 'none';
            playBtn.disabled = false;
            playIcon.textContent = '▶';
            playText.textContent = 'Play Recitation';
            isLoaded = false;
            
            showToast('Unable to load audio. Please check your internet connection.');
        }
    });
    
    // Update progress bar
    surahAudio.addEventListener('timeupdate', () => {
        if (surahAudio.duration && !isNaN(surahAudio.duration)) {
            const percent = (surahAudio.currentTime / surahAudio.duration) * 100;
            audioProgress.style.width = percent + '%';
            audioCurrentTime.textContent = formatTime(surahAudio.currentTime);
            audioDurationEl.textContent = formatTime(surahAudio.duration);
        }
    });
    
    // Seek when clicking progress bar
    audioProgressBar.addEventListener('click', (e) => {
        if (surahAudio.duration && !isNaN(surahAudio.duration)) {
            const rect = audioProgressBar.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const percent = clickX / rect.width;
            surahAudio.currentTime = percent * surahAudio.duration;
        }
    });
    
    // When audio finishes
    surahAudio.addEventListener('ended', () => {
        isPlaying = false;
        playIcon.textContent = '▶';
        playText.textContent = 'Play Again';
        playBtn.classList.remove('playing');
        audioProgress.style.width = '100%';
        
        showToast('Recitation complete. MashaAllah! 🤲');
    });
    
    // Handle audio errors
    surahAudio.addEventListener('error', () => {
        if (isPlaying || audioLoading.style.display === 'flex') {
            isPlaying = false;
            isLoaded = false;
            playIcon.textContent = '▶';
            playText.textContent = 'Play Recitation';
            playBtn.classList.remove('playing');
            audioLoading.style.display = 'none';
            playBtn.disabled = false;
        }
    });
    
    // ============================================
    //  MINI SURAH PLAYERS (Ikhlas, Falaq, Nas)
    // ============================================
    
    const MINI_AUDIO_URLS = {
        '112': 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/112.mp3',
        '113': 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/113.mp3',
        '114': 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/114.mp3'
    };
    
    const SURAH_NAMES = {
        '112': 'Al-Ikhlas',
        '113': 'Al-Falaq',
        '114': 'An-Nas'
    };
    
    let miniAudio = new Audio();
    let currentMiniSurah = null;
    
    document.querySelectorAll('.btn-mini-play').forEach(btn => {
        btn.addEventListener('click', async function() {
            const surahNumber = this.getAttribute('data-surah');
            
            // If same surah playing, pause it
            if (currentMiniSurah === surahNumber && !miniAudio.paused) {
                miniAudio.pause();
                this.classList.remove('playing-mini');
                this.innerHTML = '<span class="mini-play-icon">▶</span> Listen';
                currentMiniSurah = null;
                return;
            }
            
            // Reset all mini buttons
            document.querySelectorAll('.btn-mini-play').forEach(b => {
                b.classList.remove('playing-mini');
                b.innerHTML = '<span class="mini-play-icon">▶</span> Listen';
            });
            
            this.innerHTML = '<span class="mini-play-icon">⏳</span> Loading...';
            
            try {
                // Pause main player if playing
                if (isPlaying) {
                    surahAudio.pause();
                    isPlaying = false;
                    playIcon.textContent = '▶';
                    playText.textContent = 'Resume';
                    playBtn.classList.remove('playing');
                }
                
                miniAudio.src = MINI_AUDIO_URLS[surahNumber];
                currentMiniSurah = surahNumber;
                
                await miniAudio.play();
                
                this.classList.add('playing-mini');
                this.innerHTML = '<span class="mini-play-icon">⏸</span> Pause';
                
                showToast(`Playing Surah ${SURAH_NAMES[surahNumber]} 🎧`);
                
            } catch (error) {
                console.error('Mini player error:', error);
                this.innerHTML = '<span class="mini-play-icon">▶</span> Listen';
                showToast('Could not load audio. Please check your connection.');
                currentMiniSurah = null;
            }
        });
    });
    
    miniAudio.addEventListener('ended', () => {
        document.querySelectorAll('.btn-mini-play').forEach(b => {
            b.classList.remove('playing-mini');
            b.innerHTML = '<span class="mini-play-icon">▶</span> Listen';
        });
        currentMiniSurah = null;
    });
    
    miniAudio.addEventListener('error', () => {
        document.querySelectorAll('.btn-mini-play').forEach(b => {
            b.classList.remove('playing-mini');
            b.innerHTML = '<span class="mini-play-icon">▶</span> Listen';
        });
        currentMiniSurah = null;
    });
    
    // ============ COPY DUA BUTTON ============
    const copyBtn = document.getElementById('copyDua');
    const copyTextEl = document.getElementById('copyText');
    
    copyBtn.addEventListener('click', () => {
        const duaText = copyBtn.getAttribute('data-text');
        
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(duaText).then(() => {
                showCopySuccess();
            }).catch(() => {
                fallbackCopy(duaText);
            });
        } else {
            fallbackCopy(duaText);
        }
    });
    
    function fallbackCopy(text) {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        
        try {
            document.execCommand('copy');
            showCopySuccess();
        } catch (err) {
            showToast('Could not copy. Please copy manually.');
        }
        
        document.body.removeChild(textarea);
    }
    
    function showCopySuccess() {
        copyTextEl.textContent = 'Copied! ✓';
        copyBtn.style.background = 'linear-gradient(135deg, #4CAF50, #388E3C)';
        showToast('Dua copied to clipboard! 📋');
        
        setTimeout(() => {
            copyTextEl.textContent = 'Copy Dua';
            copyBtn.style.background = '';
        }, 2500);
    }
    
    // ============ TASBIH COUNTER ============
    const tasbihTotal = document.getElementById('tasbihTotal');
    const tasbihProgress = document.getElementById('tasbihProgress');
    const countSubhan = document.getElementById('countSubhan');
    const countAlhamd = document.getElementById('countAlhamd');
    const countAkbar = document.getElementById('countAkbar');
    const resetBtn = document.getElementById('resetTasbih');
    
    let counts = { subhan: 0, alhamd: 0, akbar: 0, total: 0 };
    const GOAL = 33;
    
    function loadCounts() {
        const saved = localStorage.getItem('tasbihCounts');
        if (saved) {
            counts = JSON.parse(saved);
            updateDisplay();
        }
    }
    
    function saveCounts() {
        localStorage.setItem('tasbihCounts', JSON.stringify(counts));
    }
    
    function updateDisplay() {
        tasbihTotal.textContent = counts.total;
        countSubhan.textContent = counts.subhan;
        countAlhamd.textContent = counts.alhamd;
        countAkbar.textContent = counts.akbar;
        
        const totalGoal = GOAL * 3;
        const progress = Math.min((counts.total / totalGoal) * 100, 100);
        tasbihProgress.style.width = progress + '%';
        
        tasbihTotal.classList.add('bump');
        setTimeout(() => tasbihTotal.classList.remove('bump'), 200);
    }
    
    document.getElementById('btnSubhan').addEventListener('click', () => {
        counts.subhan++;
        counts.total++;
        updateDisplay();
        saveCounts();
        if (counts.subhan === GOAL) showToast('MashaAllah! SubhanAllah x33 complete! ✨');
    });
    
    document.getElementById('btnAlhamd').addEventListener('click', () => {
        counts.alhamd++;
        counts.total++;
        updateDisplay();
        saveCounts();
        if (counts.alhamd === GOAL) showToast('MashaAllah! Alhamdulillah x33 complete! ✨');
    });
    
    document.getElementById('btnAkbar').addEventListener('click', () => {
        counts.akbar++;
        counts.total++;
        updateDisplay();
        saveCounts();
        if (counts.akbar === GOAL) showToast('MashaAllah! Allahu Akbar x33 complete! ✨');
        
        if (counts.subhan >= GOAL && counts.alhamd >= GOAL && counts.akbar >= GOAL && counts.total === GOAL * 3) {
            setTimeout(() => {
                showToast('SubhanAllah! All 99 dhikr complete! May Allah accept it. 🤲');
            }, 1000);
        }
    });
    
    resetBtn.addEventListener('click', () => {
        counts = { subhan: 0, alhamd: 0, akbar: 0, total: 0 };
        updateDisplay();
        saveCounts();
        showToast('Counter reset. Bismillah! 🔄');
    });
    
    loadCounts();
    
    // ============ THEME TOGGLE ============
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = themeToggle.querySelector('.theme-icon');
    
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    themeIcon.textContent = savedTheme === 'dark' ? '🌙' : '☀️';
    
    themeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        themeIcon.textContent = newTheme === 'dark' ? '🌙' : '☀️';
        
        showToast(newTheme === 'dark' ? 'Dark theme enabled 🌙' : 'Light theme enabled ☀️');
    });
    
    // ============ NIGHT CARDS INTERACTION ============
    document.querySelectorAll('.night-card').forEach(card => {
        card.addEventListener('click', () => {
            const night = card.getAttribute('data-night');
            const ordinal = night === '21' ? 'st' : night === '23' ? 'rd' : 'th';
            showToast(`May you witness Laylatul Qadr on the ${night}${ordinal} night! 🤲`);
        });
    });
    
    // ============ REWARD COUNTER ANIMATION ============
    const monthCounter = document.getElementById('monthCounter');
    let counterAnimated = false;
    
    const rewardObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !counterAnimated) {
                counterAnimated = true;
                animateCounter(monthCounter, 0, 1000, 2000);
            }
        });
    }, { threshold: 0.5 });
    
    if (monthCounter) rewardObserver.observe(monthCounter);
    
    function animateCounter(element, start, end, duration) {
        const startTime = performance.now();
        
        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(start + (end - start) * eased);
            
            element.textContent = current.toLocaleString();
            
            if (progress < 1) requestAnimationFrame(update);
        }
        
        requestAnimationFrame(update);
    }
    
    // ============ TOAST NOTIFICATION ============
    let toastTimeout;
    
    function showToast(message) {
        const existingToast = document.querySelector('.toast');
        if (existingToast) {
            existingToast.remove();
            clearTimeout(toastTimeout);
        }
        
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        document.body.appendChild(toast);
        
        requestAnimationFrame(() => {
            toast.classList.add('show');
        });
        
        toastTimeout = setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 400);
        }, 3000);
    }
    
    // ============ CHECKBOX PERSISTENCE ============
    document.querySelectorAll('.action-checkbox').forEach(checkbox => {
        const saved = localStorage.getItem(checkbox.id);
        if (saved === 'true') checkbox.checked = true;
        
        checkbox.addEventListener('change', () => {
            localStorage.setItem(checkbox.id, checkbox.checked);
            if (checkbox.checked) showToast('May Allah make it easy for you! ✨');
        });
    });
    
    // ============ ESCAPE KEY ============
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            navToggle.classList.remove('active');
            navMenu.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
    
    // ============ PARALLAX MOON ============
    const moon = document.querySelector('.moon');
    
    window.addEventListener('mousemove', (e) => {
        if (window.innerWidth > 768 && moon) {
            const x = (e.clientX / window.innerWidth - 0.5) * 20;
            const y = (e.clientY / window.innerHeight - 0.5) * 20;
            moon.style.transform = `translate(${x}px, ${y}px)`;
        }
    });
    
    // ============ ACTIVE NAV HIGHLIGHTING ============
    const sections = document.querySelectorAll('.section, .hero');
    const navLinks = document.querySelectorAll('.nav-link');
    
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const sectionId = entry.target.id;
                
                navLinks.forEach(link => {
                    link.style.color = '';
                    link.style.background = '';
                    
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.style.color = '#D4AF37';
                        link.style.background = 'rgba(212, 175, 55, 0.1)';
                    }
                });
            }
        });
    }, {
        rootMargin: '-30% 0px -70% 0px',
        threshold: 0
    });
    
    sections.forEach(section => sectionObserver.observe(section));
    
    // ============ PAGE LOAD FADE IN ============
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';
    
    window.addEventListener('load', () => {
        document.body.style.opacity = '1';
    });
    
    if (document.readyState === 'complete') {
        document.body.style.opacity = '1';
    }
    
    // ============ CONSOLE CREDIT ============
    console.log('%c☪ Laylatul Qadr Website', 'color: #D4AF37; font-size: 20px; font-weight: bold;');
    console.log('%cDeveloped by Mohamed Faraaz', 'color: #3A86FF; font-size: 14px;');
    console.log('%cMay Allah grant us all the blessings of this sacred night. Ameen.', 'color: #EAEAEA; font-size: 12px;');
});