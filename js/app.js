/* ================================================
   APP.JS — Main application controller
   ================================================ */

(function() {
    'use strict';

    // ============ STATE ============
    const state = {
        currentExercise: null,
        isWorkoutActive: false,
        isPaused: false,
        timerInterval: null,
        timerSeconds: 0,
        poseDetector: null,
        repCounter: null,
        statsManager: null,
        currentFormScore: 0,
        formScoreHistory: [],
        audioCtx: null
    };

    // ============ DOM REFERENCES ============
    const dom = {
        // Nav
        navbar: document.getElementById('main-nav'),
        navLinks: document.querySelectorAll('.nav-link'),
        mobileToggle: document.getElementById('mobile-toggle'),
        navLinksContainer: document.getElementById('nav-links'),
        startWorkoutBtn: document.getElementById('start-workout-btn'),

        // Hero
        heroStartBtn: document.getElementById('hero-start-btn'),
        heroLearnBtn: document.getElementById('hero-learn-btn'),
        heroParticles: document.getElementById('hero-particles'),
        demoCanvas: document.getElementById('demo-canvas'),
        heroStatNumbers: document.querySelectorAll('.hero-stat-number'),

        // Exercises
        exercisesGrid: document.getElementById('exercises-grid'),

        // Workout
        workoutOverlay: document.getElementById('workout-overlay'),
        workoutBackBtn: document.getElementById('workout-back-btn'),
        workoutExerciseName: document.getElementById('workout-exercise-name'),
        webcamVideo: document.getElementById('webcam-video'),
        poseCanvas: document.getElementById('pose-canvas'),
        workoutLoading: document.getElementById('workout-loading'),
        repCount: document.getElementById('rep-count'),
        repTarget: document.getElementById('rep-target'),
        formRingFill: document.getElementById('form-ring-fill'),
        formScore: document.getElementById('form-score'),
        feedbackText: document.getElementById('feedback-text'),
        anglesList: document.getElementById('angles-list'),
        timerDisplay: document.getElementById('timer-display'),
        pauseBtn: document.getElementById('pause-btn'),
        finishBtn: document.getElementById('finish-btn'),

        // Summary
        summaryModal: document.getElementById('summary-modal'),
        summaryStats: document.getElementById('summary-stats'),
        summaryCloseBtn: document.getElementById('summary-close-btn'),

        // Stats
        totalWorkouts: document.getElementById('total-workouts'),
        totalReps: document.getElementById('total-reps'),
        totalTime: document.getElementById('total-time'),
        avgForm: document.getElementById('avg-form'),
        historyList: document.getElementById('history-list'),
        breakdownCanvas: document.getElementById('breakdown-canvas'),
        breakdownLegend: document.getElementById('breakdown-legend')
    };

    // ============ INIT ============
    function init() {
        state.statsManager = new StatsManager();
        state.repCounter = new RepCounter();
        state.poseDetector = new PoseDetector();

        setupNav();
        setupHero();
        renderExercises();
        setupWorkout();
        updateStats();
        setupScrollAnimations();
        animateHeroDemo();
    }

    // ============ NAVIGATION ============
    function setupNav() {
        // Scroll effect
        window.addEventListener('scroll', () => {
            dom.navbar.classList.toggle('scrolled', window.scrollY > 50);
            updateActiveNavLink();
        });

        // Nav links
        dom.navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                dom.navLinksContainer.classList.remove('open');
            });
        });

        // Mobile toggle
        dom.mobileToggle.addEventListener('click', () => {
            dom.navLinksContainer.classList.toggle('open');
        });

        // Start workout button in nav
        dom.startWorkoutBtn.addEventListener('click', () => {
            document.getElementById('exercises').scrollIntoView({ behavior: 'smooth' });
        });
    }

    function updateActiveNavLink() {
        const sections = ['hero', 'features', 'exercises', 'stats'];
        const scrollPos = window.scrollY + 200;

        sections.forEach(sectionId => {
            const section = document.getElementById(sectionId);
            if (section) {
                const top = section.offsetTop;
                const bottom = top + section.offsetHeight;
                const link = document.querySelector(`.nav-link[data-section="${sectionId}"]`);
                if (link) {
                    link.classList.toggle('active', scrollPos >= top && scrollPos < bottom);
                }
            }
        });
    }

    // ============ HERO ============
    function setupHero() {
        dom.heroStartBtn.addEventListener('click', () => {
            document.getElementById('exercises').scrollIntoView({ behavior: 'smooth' });
        });

        dom.heroLearnBtn.addEventListener('click', () => {
            document.getElementById('features').scrollIntoView({ behavior: 'smooth' });
        });

        // Create floating particles
        createParticles();

        // Animate stat numbers
        animateCounters();
    }

    function createParticles() {
        const container = dom.heroParticles;
        for (let i = 0; i < 30; i++) {
            const particle = document.createElement('div');
            particle.className = 'hero-particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.top = Math.random() * 100 + '%';
            particle.style.animationDelay = Math.random() * 8 + 's';
            particle.style.animationDuration = (6 + Math.random() * 6) + 's';
            particle.style.width = (2 + Math.random() * 3) + 'px';
            particle.style.height = particle.style.width;

            const colors = ['var(--accent-cyan)', 'var(--accent-purple)', 'var(--accent-pink)'];
            particle.style.background = colors[Math.floor(Math.random() * colors.length)];
            container.appendChild(particle);
        }
    }

    function animateCounters() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    dom.heroStatNumbers.forEach(el => {
                        const target = parseInt(el.dataset.count);
                        animateNumber(el, 0, target, 1500);
                    });
                    observer.disconnect();
                }
            });
        }, { threshold: 0.5 });

        const heroSection = document.getElementById('hero');
        if (heroSection) observer.observe(heroSection);
    }

    function animateNumber(el, start, end, duration) {
        const startTime = performance.now();
        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.round(start + (end - start) * eased);
            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }
        requestAnimationFrame(update);
    }

    // ============ HERO DEMO ANIMATION ============
    function animateHeroDemo() {
        const canvas = dom.demoCanvas;
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const w = canvas.width;
        const h = canvas.height;

        // Skeleton keypoints for a standing person doing a squat motion
        const standingPose = {
            head: { x: 0.5, y: 0.12 },
            neck: { x: 0.5, y: 0.18 },
            lShoulder: { x: 0.38, y: 0.22 },
            rShoulder: { x: 0.62, y: 0.22 },
            lElbow: { x: 0.28, y: 0.34 },
            rElbow: { x: 0.72, y: 0.34 },
            lWrist: { x: 0.32, y: 0.45 },
            rWrist: { x: 0.68, y: 0.45 },
            lHip: { x: 0.42, y: 0.48 },
            rHip: { x: 0.58, y: 0.48 },
            lKnee: { x: 0.40, y: 0.65 },
            rKnee: { x: 0.60, y: 0.65 },
            lAnkle: { x: 0.39, y: 0.83 },
            rAnkle: { x: 0.61, y: 0.83 }
        };

        const squatPose = {
            head: { x: 0.5, y: 0.22 },
            neck: { x: 0.5, y: 0.28 },
            lShoulder: { x: 0.36, y: 0.32 },
            rShoulder: { x: 0.64, y: 0.32 },
            lElbow: { x: 0.26, y: 0.40 },
            rElbow: { x: 0.74, y: 0.40 },
            lWrist: { x: 0.30, y: 0.50 },
            rWrist: { x: 0.70, y: 0.50 },
            lHip: { x: 0.38, y: 0.52 },
            rHip: { x: 0.62, y: 0.52 },
            lKnee: { x: 0.32, y: 0.68 },
            rKnee: { x: 0.68, y: 0.68 },
            lAnkle: { x: 0.36, y: 0.83 },
            rAnkle: { x: 0.64, y: 0.83 }
        };

        const connections = [
            ['head', 'neck'],
            ['neck', 'lShoulder'], ['neck', 'rShoulder'],
            ['lShoulder', 'lElbow'], ['lElbow', 'lWrist'],
            ['rShoulder', 'rElbow'], ['rElbow', 'rWrist'],
            ['lShoulder', 'lHip'], ['rShoulder', 'rHip'],
            ['lHip', 'rHip'],
            ['lHip', 'lKnee'], ['lKnee', 'lAnkle'],
            ['rHip', 'rKnee'], ['rKnee', 'rAnkle']
        ];

        let time = 0;

        function lerp(a, b, t) {
            return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
        }

        function draw() {
            ctx.clearRect(0, 0, w, h);

            // Background gradient
            const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
            bgGrad.addColorStop(0, '#0a0a1a');
            bgGrad.addColorStop(1, '#0f0f2a');
            ctx.fillStyle = bgGrad;
            ctx.fillRect(0, 0, w, h);

            // Animation oscillation (squat motion)
            const t = (Math.sin(time * 0.02) + 1) / 2; // 0 to 1
            
            const currentPose = {};
            for (const key in standingPose) {
                currentPose[key] = lerp(standingPose[key], squatPose[key], t);
            }

            // Draw connections
            connections.forEach(([from, to]) => {
                const a = currentPose[from];
                const b = currentPose[to];
                const gradient = ctx.createLinearGradient(
                    a.x * w, a.y * h, b.x * w, b.y * h
                );
                gradient.addColorStop(0, 'rgba(0, 229, 255, 0.7)');
                gradient.addColorStop(1, 'rgba(180, 74, 255, 0.7)');

                ctx.beginPath();
                ctx.moveTo(a.x * w, a.y * h);
                ctx.lineTo(b.x * w, b.y * h);
                ctx.strokeStyle = gradient;
                ctx.lineWidth = 2.5;
                ctx.lineCap = 'round';
                ctx.stroke();
            });

            // Draw points
            for (const key in currentPose) {
                const p = currentPose[key];
                const px = p.x * w;
                const py = p.y * h;

                // Glow
                ctx.beginPath();
                ctx.arc(px, py, 6, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(0, 229, 255, 0.12)';
                ctx.fill();

                // Point
                ctx.beginPath();
                ctx.arc(px, py, 3.5, 0, Math.PI * 2);
                ctx.fillStyle = key === 'head' ? '#b44aff' : '#00e5ff';
                ctx.fill();
                ctx.strokeStyle = 'rgba(255,255,255,0.5)';
                ctx.lineWidth = 0.8;
                ctx.stroke();
            }

            // Draw angle indicator on knee
            const knee = currentPose.lKnee;
            const hip = currentPose.lHip;
            const ankle = currentPose.lAnkle;
            
            const angle = Math.round(80 + t * 90);
            ctx.save();
            ctx.font = 'bold 11px Inter';
            ctx.fillStyle = t > 0.4 ? '#00e676' : '#00e5ff';
            ctx.textAlign = 'center';
            ctx.fillText(`${angle}°`, knee.x * w - 20, knee.y * h);
            ctx.restore();

            // Status text
            ctx.save();
            ctx.font = 'bold 13px Outfit';
            ctx.fillStyle = t > 0.4 ? '#00e676' : '#00e5ff';
            ctx.textAlign = 'center';
            ctx.fillText(t > 0.4 ? '✓ Good Form' : 'Tracking...', w / 2, h - 20);
            ctx.restore();

            // Rep counter
            ctx.save();
            ctx.font = 'bold 14px Outfit';
            ctx.fillStyle = '#fff';
            ctx.textAlign = 'left';
            ctx.fillText('REPS: ' + Math.floor(time / 160), 12, 24);
            ctx.restore();

            time++;
            requestAnimationFrame(draw);
        }

        draw();
    }

    // ============ EXERCISES GRID ============
    function renderExercises() {
        const grid = dom.exercisesGrid;
        grid.innerHTML = '';

        Object.values(EXERCISES).forEach((exercise, index) => {
            const card = document.createElement('div');
            card.className = 'exercise-card fade-in-up';
            card.style.animationDelay = `${index * 0.1}s`;
            card.id = `exercise-card-${exercise.id}`;
            card.innerHTML = `
                <div class="exercise-card-icon" style="color: ${exercise.color}; border-color: ${exercise.color}33">
                    ${exercise.icon}
                </div>
                <h3>${exercise.name}</h3>
                <p>${exercise.description}</p>
                <div class="exercise-card-meta">
                    <span class="exercise-meta-item">
                        <i class="fas fa-crosshairs"></i> ${exercise.muscles}
                    </span>
                    <span class="exercise-meta-item">
                        <i class="fas fa-signal"></i> ${exercise.difficulty}
                    </span>
                </div>
                <button class="exercise-card-btn">
                    <i class="fas fa-play"></i> Start Exercise
                </button>
            `;
            card.addEventListener('click', () => startWorkoutForExercise(exercise));
            grid.appendChild(card);
        });
    }

    // ============ WORKOUT ============
    function setupWorkout() {
        dom.workoutBackBtn.addEventListener('click', exitWorkout);
        dom.pauseBtn.addEventListener('click', togglePause);
        dom.finishBtn.addEventListener('click', finishWorkout);
        dom.summaryCloseBtn.addEventListener('click', closeSummary);
    }

    async function startWorkoutForExercise(exercise) {
        state.currentExercise = exercise;
        state.isWorkoutActive = true;
        state.isPaused = false;
        state.timerSeconds = 0;
        state.formScoreHistory = [];
        state.repCounter.reset();

        // Update UI
        dom.workoutOverlay.classList.remove('hidden');
        dom.workoutLoading.classList.remove('hidden');
        dom.workoutExerciseName.textContent = exercise.name;
        dom.repCount.textContent = '0';
        dom.formScore.textContent = '--%';
        dom.feedbackText.innerHTML = '<i class="fas fa-robot"></i> Loading AI model, please wait...';
        dom.feedbackText.className = 'feedback-text';
        dom.anglesList.innerHTML = '';
        dom.timerDisplay.textContent = '00:00';

        // Set form ring gradient
        addSVGGradient();

        // Reset pause button
        dom.pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Pause';

        // Prevent body scrolling
        document.body.style.overflow = 'hidden';

        // Start timer
        startTimer();

        // Initialize pose detector
        try {
            await state.poseDetector.init(
                dom.webcamVideo,
                dom.poseCanvas,
                (landmarks) => onPoseResults(landmarks)
            );
            await state.poseDetector.start();
            dom.workoutLoading.classList.add('hidden');
            dom.feedbackText.innerHTML = '<i class="fas fa-robot"></i> Position yourself in frame to begin';
        } catch (err) {
            console.error('Pose detection error:', err);
            dom.workoutLoading.querySelector('p').textContent = 'Camera access needed. Please allow camera permissions.';
        }
    }

    function onPoseResults(landmarks) {
        if (!state.isWorkoutActive || state.isPaused || !state.currentExercise) return;

        const exercise = state.currentExercise;
        const angles = getExerciseAngles(exercise, landmarks);

        // Update angle display
        updateAnglesDisplay(exercise, angles);

        // Check reps
        const repResult = state.repCounter.update(exercise, angles);
        if (repResult.repCounted) {
            dom.repCount.textContent = repResult.rep;
            pulseElement(dom.repCount);
            playRepSound();
        }

        // Check form
        const formResult = state.repCounter.getFormScore(exercise, angles, landmarks);
        updateFormDisplay(formResult);

        // Update feedback
        updateFeedback(formResult);
    }

    function updateAnglesDisplay(exercise, angles) {
        let html = '';
        exercise.keyAngles.forEach((angleConfig, i) => {
            const angle = angles[i];
            const inRange = angle !== null && isAngleInRange(angle, angleConfig.ideal);
            const cls = angle === null ? '' : (inRange ? '' : 'warning');
            html += `
                <div class="angle-item">
                    <span class="angle-name">${angleConfig.name}</span>
                    <span class="angle-value ${cls}">${angle !== null ? angle + angleConfig.unit : '--'}</span>
                </div>
            `;
        });
        dom.anglesList.innerHTML = html;
    }

    function updateFormDisplay(formResult) {
        const score = formResult.score;
        state.currentFormScore = score;

        dom.formScore.textContent = score + '%';
        
        // Update ring
        const circumference = 2 * Math.PI * 52; // r=52
        const offset = circumference - (score / 100) * circumference;
        dom.formRingFill.style.strokeDashoffset = offset;

        // Color based on score
        if (score >= 80) {
            dom.formScore.style.color = 'var(--accent-green)';
        } else if (score >= 50) {
            dom.formScore.style.color = 'var(--accent-orange)';
        } else {
            dom.formScore.style.color = 'var(--accent-red)';
        }

        state.formScoreHistory.push(score);
    }

    function updateFeedback(formResult) {
        const feedback = formResult.feedback;
        if (!feedback || feedback.length === 0) return;

        // Show the first non-passing feedback, or first passing one
        const failFeedback = feedback.find(f => !f.pass);
        const showFeedback = failFeedback || feedback[0];
        
        const icon = showFeedback.pass ? 'fa-circle-check' : 'fa-triangle-exclamation';
        const cls = showFeedback.pass ? 'good' : 'warning';
        
        dom.feedbackText.innerHTML = `<i class="fas ${icon}"></i> ${showFeedback.msg}`;
        dom.feedbackText.className = `feedback-text ${cls}`;
    }

    function togglePause() {
        state.isPaused = !state.isPaused;
        if (state.isPaused) {
            dom.pauseBtn.innerHTML = '<i class="fas fa-play"></i> Resume';
            clearInterval(state.timerInterval);
        } else {
            dom.pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Pause';
            startTimer();
        }
    }

    function startTimer() {
        clearInterval(state.timerInterval);
        state.timerInterval = setInterval(() => {
            state.timerSeconds++;
            const mins = String(Math.floor(state.timerSeconds / 60)).padStart(2, '0');
            const secs = String(state.timerSeconds % 60).padStart(2, '0');
            dom.timerDisplay.textContent = `${mins}:${secs}`;
        }, 1000);
    }

    function exitWorkout() {
        const shouldExit = state.repCounter.repCount === 0 || confirm('Are you sure you want to exit? Your progress will be lost.');
        if (shouldExit) {
            cleanupWorkout();
            dom.workoutOverlay.classList.add('hidden');
            document.body.style.overflow = '';
        }
    }

    function finishWorkout() {
        const reps = state.repCounter.repCount;
        const avgForm = state.repCounter.getAverageFormScore();
        const duration = state.timerSeconds;

        // Save to stats
        if (reps > 0 || duration > 10) {
            state.statsManager.addWorkout({
                exerciseId: state.currentExercise.id,
                exerciseName: state.currentExercise.name,
                reps: reps,
                duration: duration,
                formScore: avgForm,
                icon: state.currentExercise.icon
            });
        }

        // Show summary
        showSummary(reps, avgForm, duration);

        cleanupWorkout();
        dom.workoutOverlay.classList.add('hidden');
        document.body.style.overflow = '';
    }

    function cleanupWorkout() {
        state.isWorkoutActive = false;
        clearInterval(state.timerInterval);
        state.poseDetector.stop();
        
        // Stop webcam tracks
        if (dom.webcamVideo.srcObject) {
            dom.webcamVideo.srcObject.getTracks().forEach(track => track.stop());
            dom.webcamVideo.srcObject = null;
        }
    }

    function showSummary(reps, formScore, duration) {
        const mins = Math.floor(duration / 60);
        const secs = duration % 60;
        const timeStr = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;

        dom.summaryStats.innerHTML = `
            <div class="summary-stat-item">
                <div class="label">Exercise</div>
                <div class="value">${state.currentExercise.icon}</div>
            </div>
            <div class="summary-stat-item">
                <div class="label">Reps</div>
                <div class="value">${reps}</div>
            </div>
            <div class="summary-stat-item">
                <div class="label">Duration</div>
                <div class="value">${timeStr}</div>
            </div>
            <div class="summary-stat-item">
                <div class="label">Form Score</div>
                <div class="value">${formScore > 0 ? formScore + '%' : 'N/A'}</div>
            </div>
        `;

        dom.summaryModal.classList.remove('hidden');
    }

    function closeSummary() {
        dom.summaryModal.classList.add('hidden');
        updateStats();
    }

    // ============ SVG GRADIENT FOR FORM RING ============
    function addSVGGradient() {
        // Remove existing if any
        const existingDef = document.getElementById('ring-gradient-defs');
        if (existingDef) existingDef.remove();

        const svg = dom.formRingFill.closest('svg');
        const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
        defs.id = 'ring-gradient-defs';
        
        const gradient = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
        gradient.id = 'ring-gradient';
        gradient.setAttribute('x1', '0%');
        gradient.setAttribute('y1', '0%');
        gradient.setAttribute('x2', '100%');
        gradient.setAttribute('y2', '100%');

        const stop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
        stop1.setAttribute('offset', '0%');
        stop1.setAttribute('stop-color', '#00e5ff');

        const stop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
        stop2.setAttribute('offset', '100%');
        stop2.setAttribute('stop-color', '#b44aff');

        gradient.appendChild(stop1);
        gradient.appendChild(stop2);
        defs.appendChild(gradient);
        svg.insertBefore(defs, svg.firstChild);
    }

    // ============ SOUND ============
    function playRepSound() {
        try {
            if (!state.audioCtx) {
                state.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            }
            const osc = state.audioCtx.createOscillator();
            const gain = state.audioCtx.createGain();
            osc.connect(gain);
            gain.connect(state.audioCtx.destination);
            osc.frequency.setValueAtTime(880, state.audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(1320, state.audioCtx.currentTime + 0.1);
            gain.gain.setValueAtTime(0.15, state.audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, state.audioCtx.currentTime + 0.2);
            osc.start(state.audioCtx.currentTime);
            osc.stop(state.audioCtx.currentTime + 0.2);
        } catch (e) {
            // Audio not available
        }
    }

    function pulseElement(el) {
        el.style.transform = 'scale(1.2)';
        el.style.transition = 'transform 0.15s ease';
        setTimeout(() => {
            el.style.transform = 'scale(1)';
        }, 150);
    }

    // ============ STATS DASHBOARD ============
    function updateStats() {
        const sm = state.statsManager;

        dom.totalWorkouts.textContent = sm.getTotalWorkouts();
        dom.totalReps.textContent = sm.getTotalReps();
        
        const mins = sm.getTotalTimeMinutes();
        dom.totalTime.textContent = mins > 60 ? `${Math.round(mins / 60)}h ${mins % 60}m` : `${mins}m`;
        
        const avgForm = sm.getAverageFormScore();
        dom.avgForm.textContent = avgForm > 0 ? avgForm + '%' : '--%';

        renderHistory();
        renderBreakdownChart();
    }

    function renderHistory() {
        const workouts = state.statsManager.getRecentWorkouts(10);
        
        if (workouts.length === 0) {
            dom.historyList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-dumbbell"></i>
                    <p>No workouts yet. Start training to see your history!</p>
                </div>
            `;
            return;
        }

        dom.historyList.innerHTML = workouts.map(w => {
            const date = new Date(w.date);
            const dateStr = date.toLocaleDateString('en-US', { 
                month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
            });
            const mins = Math.floor(w.duration / 60);
            const secs = w.duration % 60;
            const timeStr = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;

            return `
                <div class="history-item">
                    <div class="history-item-icon">${w.icon}</div>
                    <div class="history-item-info">
                        <div class="history-item-name">${w.exerciseName}</div>
                        <div class="history-item-date">${dateStr}</div>
                    </div>
                    <div class="history-item-stats">
                        <span><strong>${w.reps}</strong> reps</span>
                        <span><strong>${timeStr}</strong></span>
                        <span><strong>${w.formScore > 0 ? w.formScore + '%' : '--'}</strong> form</span>
                    </div>
                </div>
            `;
        }).join('');
    }

    function renderBreakdownChart() {
        const breakdown = state.statsManager.getExerciseBreakdown();
        const entries = Object.entries(breakdown);
        const canvas = dom.breakdownCanvas;
        const ctx = canvas.getContext('2d');

        // High DPI
        const dpr = window.devicePixelRatio || 1;
        const size = 300;
        canvas.width = size * dpr;
        canvas.height = size * dpr;
        canvas.style.width = size / 2 + 'px';
        canvas.style.height = size / 2 + 'px';
        ctx.scale(dpr, dpr);

        const w = size / 2;
        const h = size / 2;

        ctx.clearRect(0, 0, w, h);

        if (entries.length === 0) {
            ctx.fillStyle = 'rgba(255,255,255,0.1)';
            ctx.beginPath();
            ctx.arc(w / 2, h / 2, 50, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#6a6a8a';
            ctx.font = '11px Inter';
            ctx.textAlign = 'center';
            ctx.fillText('No data', w / 2, h / 2 + 4);
            dom.breakdownLegend.innerHTML = '';
            return;
        }

        const colors = ['#00e5ff', '#b44aff', '#ff4a8d', '#00e676', '#ff9100', '#ffea00'];
        const total = entries.reduce((sum, [, data]) => sum + data.reps, 0);
        
        let currentAngle = -Math.PI / 2;
        const cx = w / 2;
        const cy = h / 2;
        const radius = 50;

        entries.forEach(([name, data], i) => {
            const sliceAngle = (data.reps / total) * Math.PI * 2;
            
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.arc(cx, cy, radius, currentAngle, currentAngle + sliceAngle);
            ctx.closePath();
            ctx.fillStyle = colors[i % colors.length];
            ctx.fill();

            currentAngle += sliceAngle;
        });

        // Center hole (donut)
        ctx.beginPath();
        ctx.arc(cx, cy, 28, 0, Math.PI * 2);
        ctx.fillStyle = '#0f0f2a';
        ctx.fill();

        // Center text
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 14px Outfit';
        ctx.textAlign = 'center';
        ctx.fillText(total, cx, cy + 2);
        ctx.fillStyle = '#6a6a8a';
        ctx.font = '8px Inter';
        ctx.fillText('reps', cx, cy + 12);

        // Legend
        dom.breakdownLegend.innerHTML = entries.map(([name, data], i) => `
            <div class="legend-item">
                <div class="legend-color" style="background: ${colors[i % colors.length]}"></div>
                <span>${name}: ${data.reps} reps (${data.count} sessions)</span>
            </div>
        `).join('');
    }

    // ============ SCROLL ANIMATIONS ============
    function setupScrollAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, { threshold: 0.15 });

        document.querySelectorAll('.feature-card, .exercise-card, .stat-overview-card, .chart-card').forEach(el => {
            el.classList.add('fade-in-up');
            observer.observe(el);
        });
    }

    // ============ BOOT ============
    document.addEventListener('DOMContentLoaded', init);
})();
