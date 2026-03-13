let select = e => document.querySelector(e);
let selectAll = e => document.querySelectorAll(e);

// Audio elements - initialized once to prevent memory leaks
let tickSound, webThrowSound, backgroundMusic;
let isMusicPlaying = false;
let lastTickTime = 0;

const face01 = select("#face01").getAttribute("d"),
	face02 = select("#face01").getAttribute("d"),

	handSec01 = select("#handSec01").getAttribute("d"),
	handSec02 = select("#handSec02").getAttribute("d"),
	sec = select("#sec"),

	handMin01 = select("#handMin01").getAttribute("d"),
	handMin02 = select("#handMin02").getAttribute("d"),
	min = select("#min"),

	handHr01 = select("#handHr01").getAttribute("d"),
	handHr02 = select("#handHr02").getAttribute("d"),
	hr = select("#hr");

gsap.set("#face", { attr: { d: face01 } });
gsap.set("#hand-sec", { attr: { d: handSec01 } });
gsap.set("#hand-min", { attr: { d: handMin01 } });
gsap.set("#hand-hr", { attr: { d: handHr01 } });

// Initialize audio elements
function initAudio() {
    backgroundMusic = select("#backgroundMusic");
    
    // Set volume for background music
    if (backgroundMusic) backgroundMusic.volume = 0.2;
    
    // Load music preference from localStorage
    const savedMusicState = localStorage.getItem('musicEnabled');
    if (savedMusicState === 'true') {
        isMusicPlaying = true;
        updateMusicButton();
    }
    
    // Create tick sound using Web Audio API for better reliability
    try {
        window.AudioContext = window.AudioContext || window.webkitAudioContext;
        window.audioContext = new AudioContext();
    } catch (e) {
        console.log('Web Audio API not supported');
    }
}

// Generate tick sound using Web Audio API - Perfectly Synchronized
function generateTickSound() {
    if (!window.audioContext) return;
    
    // Check audio context state
    if (window.audioContext.state === 'suspended') {
        window.audioContext.resume();
    }
    
    const now = window.audioContext.currentTime;
    const oscillator = window.audioContext.createOscillator();
    const gainNode = window.audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(window.audioContext.destination);
    
    // Simple sine wave for pleasant tick
    oscillator.frequency.setValueAtTime(1000, now);
    oscillator.type = 'sine';
    
    // Very short envelope - starts immediately
    gainNode.gain.setValueAtTime(0.3, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    
    oscillator.start(now);
    oscillator.stop(now + 0.1);
}

// Play web throw sound
function playWebThrowSound() {
    // Resume audio context if suspended (browser policy)
    if (window.audioContext && window.audioContext.state === 'suspended') {
        window.audioContext.resume();
    }
    
    // Generate web shooting sound using Web Audio API
    if (!window.audioContext) return;
    
    const oscillator = window.audioContext.createOscillator();
    const gainNode = window.audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(window.audioContext.destination);
    
    // Create a sweeping sound effect
    oscillator.frequency.setValueAtTime(600, window.audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(1200, window.audioContext.currentTime + 0.15);
    oscillator.type = 'sawtooth';
    
    gainNode.gain.setValueAtTime(0.15, window.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, window.audioContext.currentTime + 0.15);
    
    oscillator.start(window.audioContext.currentTime);
    oscillator.stop(window.audioContext.currentTime + 0.15);
}

// Toggle background music
function toggleMusic() {
    if (!backgroundMusic) return;
    
    isMusicPlaying = !isMusicPlaying;
    
    if (isMusicPlaying) {
        backgroundMusic.play().catch(() => {
            isMusicPlaying = false;
        });
    } else {
        backgroundMusic.pause();
    }
    
    // Save preference
    localStorage.setItem('musicEnabled', isMusicPlaying);
    updateMusicButton();
}

// Update music button appearance
function updateMusicButton() {
    const btn = select("#musicControl");
    if (!btn) return;
    
    btn.textContent = isMusicPlaying ? '🔊' : '🔇';
    btn.style.opacity = isMusicPlaying ? '1' : '0.6';
}

window.onload = function() { 
    initAudio();
    startAnimation(); 
};

function startAnimation() {

	setTimeSec();
	setTimeMinHr();
	gsap.set([".gsapWrapper", ".vline"], { autoAlpha: 1, });

	// Add event listeners after initialization
    setupEventListeners();

	gsap.to(".cw.t24", 1, { rotation: "-=15", transformOrigin: "50% 50%", ease: "bounce", onComplete: function () { this.invalidate().delay(1).restart(true); } });
	gsap.to(".cw.t20", 1, { rotation: "-=18", transformOrigin: "50% 50%", ease: "bounce", onComplete: function () { this.invalidate().delay(1).restart(true); } });
	gsap.to(".ccw.t12", 1, { rotation: "+=30", transformOrigin: "50% 50%", ease: "bounce", onComplete: function () { this.invalidate().delay(1).restart(true); } });
	gsap.to(min, 0.5, {
		rotation: getMinRotation, transformOrigin: "50% 50%", ease: "none", onComplete: function () {

			if (gsap.getProperty(min, "rotation") >= 360)
				gsap.set(min, { rotation: 0, transformOrigin: "50% 50%" });
			this.invalidate().delay(5).restart(true);

		}
	});

	gsap.to(hr, 0.5, {
		rotation: getHrRotation, transformOrigin: "50% 50%", ease: "none", onComplete: function () {

			if (gsap.getProperty(hr, "rotation") >= 360)
				gsap.set(hr, { rotation: 0, transformOrigin: "50% 50%" });
			this.invalidate().delay(5).restart(true);

		}
	});

	gsap.to(sec, 0.5, {
		rotation: geSecRotation, transformOrigin: "50% 50%", ease: "bounce", onComplete: function () {

			setTimeSec();
			if (gsap.getProperty(sec, "rotation") >= 360)
				gsap.set(sec, { rotation: 0, transformOrigin: "50% 50%" });
			this.invalidate().delay(0.).restart(true);

		}
	});


	let tg0 = gsap.timeline({ repeat: -1, repeatDelay: 5, defaults: { duration: 0.5, ease: "power1.out" } })
		.to("#face", {
			morphSVG: "#face02",
			repeat: 4,
			yoyo: true,
			onComplete() {
				tg0.repeatDelay(gsap.utils.random(4, 8, 0.25));
			}
		});

	let tg1 = gsap.timeline({ repeat: -1, repeatDelay: 5, defaults: { duration: 1.5, ease: "bounce" } })
		.delay(1)
		.call(() => {
			let rotation = parseFloat(gsap.getProperty(sec, "rotation").toFixed(1));
			if ((rotation > 30 && rotation < 150) || (rotation > 210 && rotation < 330)) {
				gsap.timeline({ repeat: 0, defaults: { duration: 0.25, ease: "bounce.in" } })
					.to("#hand-sec", { morphSVG: "#handSec02" })
					.to("#hand-sec", { morphSVG: "#handSec01" });
			}
		})
		.set(sec, {
			onComplete() {
				tg1.repeatDelay(gsap.utils.random(6, 10, 0.25));
				tg1.delay(0);
			}
		});


	let tg2 = gsap.timeline({ repeat: -1, repeatDelay: 5, defaults: { duration: 1.5, ease: "bounce" } })
		.delay(5)
		.call(() => {
			let rotation = parseFloat(gsap.getProperty(min, "rotation").toFixed(1));
			if ((rotation > 5 && rotation < 175) || (rotation > 185 && rotation < 355)) {
				gsap.timeline({ repeat: 0, defaults: { duration: 0.25, ease: "bounce.in" } })
					.to("#hand-min", { morphSVG: "#handMin02" })
					.to("#hand-min", { morphSVG: "#handMin01" });
			}
		})
		.set(min, {
			onComplete() {
				tg2.repeatDelay(gsap.utils.random(6, 10, 0.25));
				tg2.delay(0);
			}
		});

	let tg3 = gsap.timeline({ repeat: -1, repeatDelay: 5, defaults: { duration: 1.5, ease: "bounce" } })
		.delay(7)
		.call(() => {
			let rotation = parseFloat(gsap.getProperty(hr, "rotation").toFixed(1));
			if ((rotation > 2 && rotation < 178) || (rotation > 182 && rotation < 358)) {
				changingHr = true;
				gsap.timeline({ repeat: 0, defaults: { duration: 0.25, ease: "bounce.in" } })
					.to("#hand-hr", { morphSVG: "#handHr02" })
					.to("#hand-hr", { morphSVG: "#handHr01" });
			}
		})
		.set(hr, {
			onComplete() {
				tg3.repeatDelay(gsap.utils.random(6, 10, 0.25));
				tg3.delay(0);
			}
		});

	function setTimeSec() {

		gsap.set(sec, { rotation: geSecRotation, transformOrigin: "50% 50%" });

	};
	function setTimeMinHr() {

		gsap.set(min, { rotation: getMinRotation, transformOrigin: "50% 50%" });
		gsap.set(hr, { rotation: getHrRotation, transformOrigin: "50% 50%" });

	};

	function geSecRotation() {

		let seconds = new Date().getSeconds();
		let rotation = seconds * 6;
		let scaleXSec = gsap.getProperty(sec, "scaleX");
		let currentRotation = gsap.getProperty(sec, "rotation");
		let difference = Math.abs(currentRotation - rotation);
		
		// Trigger tick sound exactly when second hand moves to new position
		if (difference >= 5) {
			// Generate tick sound immediately when second changes
			generateTickSound();
			gsap.set(sec, { rotation: rotation, transformOrigin: "50% 50%" });
		}

		if ((rotation >= 180 && rotation < 360) && (scaleXSec == 1))
			gsap.to(sec, { scaleX: -1, duration: 0.25 });
		else if ((rotation < 180 || rotation >= 360) && (scaleXSec == -1))
			gsap.to(sec, { scaleX: 1, duration: 0.25 });

		return rotation;

	};
	function getMinRotation() {

		let newDateTime = new Date();
		let rotation = newDateTime.getMinutes() * 6 + newDateTime.getSeconds() * 6 / 59;
		let scaleXMin = gsap.getProperty(min, "scaleX");

		let difference = Math.abs(gsap.getProperty(min, "rotation") - rotation);
		if (difference >= 5)
			gsap.set(min, { rotation: rotation, transformOrigin: "50% 50%" });

		if ((rotation >= 180 && rotation < 360) && (scaleXMin == 1))
			gsap.to(min, { scaleX: -1, duration: 0.25 });
		else if ((rotation < 180 || rotation >= 360) && (scaleXMin == -1))
			gsap.to(min, { scaleX: 1, duration: 0.25 });

		return rotation;

	};

	function getHrRotation() {

		let newDateTime = new Date();
		let rotation = (newDateTime.getHours() % 12) * 30 + newDateTime.getMinutes() * 0.5;
		let scaleHr = gsap.getProperty(hr, "scaleX");

		let difference = Math.abs(gsap.getProperty(hr, "rotation") - rotation);
		if (difference >= 5)
			gsap.set(hr, { rotation: rotation, transformOrigin: "50% 50%" });

		if ((rotation >= 180 && rotation < 360) && (scaleHr == 1))
			gsap.to(hr, { scaleX: -1, duration: 0.25 });
		else if ((rotation < 180 || rotation >= 360) && (scaleHr == -1))
			gsap.to(hr, { scaleX: 1, duration: 0.25 });

		return rotation;

	};

};

// Setup event listeners with proper cleanup
function setupEventListeners() {
    let lastClickTime = 0;
    
    // Music control button
    const musicBtn = select("#musicControl");
    if (musicBtn) {
        musicBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent triggering page click
            toggleMusic();
        });
    }
    
    // Web throw sound on page click (with debounce)
    document.addEventListener('click', (e) => {
        // Don't play if clicking the music button
        if (e.target.id === 'musicControl') return;
        
        const now = Date.now();
        // Prevent multiple rapid clicks
        if (now - lastClickTime < 300) return;
        lastClickTime = now;
        
        playWebThrowSound();
    });
    
    // Start music on first user interaction (if enabled)
    document.addEventListener('click', function startMusicOnInteraction() {
        if (isMusicPlaying && backgroundMusic.paused) {
            backgroundMusic.play().catch(() => {});
        }
        document.removeEventListener('click', startMusicOnInteraction);
    }, { once: true });
}