let audioCtx = null;
let isInitialized = false;

let mainGain, convolver, filter;
let droneOsc, droneGain;
let analyser;

// Sinematik ve Orkestral Diziler
const scales = {
    'Lydian': [ // Uzay / Büyü (Aydınlık)
        130.81, 146.83, 164.81, 185.00, 196.00, 220.00, 246.94,
        261.63, 293.66, 329.63, 369.99, 392.00, 440.00, 493.88,
        523.25, 587.33, 659.25, 739.99, 783.99, 880.00, 987.77
    ],
    'Phrygian': [ // Volkan / Karanlık (Mistik, Gerilimli)
        130.81, 138.59, 155.56, 174.61, 196.00, 207.65, 233.08,
        261.63, 277.18, 311.13, 349.23, 392.00, 415.30, 466.16,
        523.25, 554.37, 622.25, 698.46, 783.99, 830.61, 932.33
    ]
};

let handStates = {}; 
let isPlaying = false;

window.initAudioEngine = function() {
    if (isInitialized) return;
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    
    // Master Çıkış ve Analizör (Görsel-İşitsel Senkronizasyon için)
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    analyser.connect(audioCtx.destination);
    
    mainGain = audioCtx.createGain();
    mainGain.gain.value = 0.8;
    mainGain.connect(analyser); // Analizöre gönder
    
    convolver = audioCtx.createConvolver();
    convolver.buffer = createReverbBuffer(audioCtx, 4.0); 
    
    filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 200; 
    
    filter.connect(convolver);
    filter.connect(mainGain); 
    convolver.connect(mainGain); 
    
    droneOsc = audioCtx.createOscillator();
    droneOsc.type = 'sine';
    droneOsc.frequency.value = 65.41; // C2
    
    droneGain = audioCtx.createGain();
    droneGain.gain.value = 0;
    
    droneOsc.connect(droneGain);
    droneGain.connect(filter);
    droneOsc.start();
    
    isInitialized = true;
    console.log("Kozmik Senfoni v2.0 (Ses) Başlatıldı!");
};

// Görsel motorun sesi dinleyip reaksiyon vermesi için fonksiyon
window.getAudioEnergy = function() {
    if (!isInitialized || !analyser) return 0;
    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(dataArray);
    let sum = 0;
    for(let i = 0; i < dataArray.length; i++) sum += dataArray[i];
    return (sum / dataArray.length) / 255.0; // 0.0 ile 1.0 arası enerji
};

function createReverbBuffer(ctx, duration) {
    const length = ctx.sampleRate * duration;
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
        const channelData = buffer.getChannelData(c);
        for (let i = 0; i < length; i++) {
            channelData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 4);
        }
    }
    return buffer;
}

window.updateAudioState = function(pointers) {
    if (!isInitialized) return;
    const now = audioCtx.currentTime;

    if (!pointers || pointers.length === 0) {
        if (isPlaying) {
            droneGain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
            filter.frequency.exponentialRampToValueAtTime(100, now + 1.0);
            isPlaying = false;
        }
        return;
    }

    if (!isPlaying) {
        droneGain.gain.linearRampToValueAtTime(0.02, now + 2.0);
        isPlaying = true;
    }

    let maxSpeed = 0;
    let anyFist = false;
    let highestHandY = window.innerHeight; 
    let currentRealm = 'Lydian';
    let avgZ = 0;

    for (let hand of pointers) {
        if (!handStates[hand.id]) {
            handStates[hand.id] = { lastX: hand.x, lastY: hand.y, wasFist: false, wasPinch: false, lastNoteTime: 0 };
        }
        
        let state = handStates[hand.id];
        currentRealm = hand.realm || 'Lydian'; // Realm'i al
        avgZ += hand.z;
        
        const dx = hand.x - state.lastX;
        const dy = hand.y - state.lastY;
        const speed = Math.min(Math.hypot(dx, dy), 100); 
        
        if (speed > maxSpeed) maxSpeed = speed;
        if (hand.y < highestHandY) highestHandY = hand.y;
        if (hand.isFist) anyFist = true;

        const pan = (hand.x / window.innerWidth) * 2 - 1; 
        
        // Z Eksenine Göre Volume Çarpanı (Yakınlaştıkça yüksek)
        const zVolume = hand.z; 

        // CLAP GESTURE (Süpernova Patlaması)
        if (hand.isClap && !state.wasClap) {
            playClapGong(now);
        }

        // PINCH GESTURE (Lazer/Rezonans)
        if (hand.isPinch && !state.wasPinch) {
            playPinchLaser(now, pan, zVolume);
        }

        // FIST GESTURE
        if (hand.isFist && !state.wasFist) {
            // Realm'e uygun Karanlık/Gerilim Akoru
            const baseFreq = scales[currentRealm][0];
            playChord([baseFreq, baseFreq*1.2, baseFreq*1.5], 'sawtooth', 0.2 * zVolume, 3.0, now, pan); 
        } else if (!hand.isFist && state.wasFist) {
            // Realm'e uygun Aydınlık Patlama Akoru
            const baseFreq = scales[currentRealm][7]; // Bir oktav üst
            playChord([baseFreq, baseFreq*1.25, baseFreq*1.5, baseFreq*2], 'sine', 0.4 * zVolume, 5.0, now, pan); 
        }

        // HOVER GESTURE (Arpeggiator)
        if (!hand.isFist && !hand.isPinch && speed > 10 && now - state.lastNoteTime > 0.12) {
            const yPercent = 1.0 - (hand.y / window.innerHeight);
            const activeScale = scales[currentRealm];
            const index = Math.floor(yPercent * activeScale.length);
            const freq = activeScale[Math.max(0, Math.min(activeScale.length - 1, index))];
            
            const volume = (0.05 + (speed / 100) * 0.15) * zVolume;
            playNote(freq, 'sine', volume, 2.0, now, pan);
            state.lastNoteTime = now;
        }
        
        state.lastX = hand.x;
        state.lastY = hand.y;
        state.wasFist = hand.isFist;
        state.wasPinch = hand.isPinch;
        state.wasClap = hand.isClap;
    }

    avgZ = avgZ / pointers.length;
    // Z Eksenine göre genel reverb/volume ayarlaması
    mainGain.gain.setTargetAtTime(0.5 + (avgZ * 0.3), now, 0.1); 
    
    // Realm'e göre temel drone frekansını ayarla
    droneOsc.frequency.setTargetAtTime(scales[currentRealm][0] / 2, now, 0.5); // Sub bass

    const targetFreq = 200 + (1.0 - highestHandY / window.innerHeight) * 3000 + maxSpeed * 15;
    
    if (anyFist) {
        filter.frequency.setTargetAtTime(targetFreq * 0.2, now, 0.2); 
        filter.Q.setTargetAtTime(8, now, 0.2); 
        droneGain.gain.setTargetAtTime(0.08, now, 0.5); 
    } else {
        filter.frequency.setTargetAtTime(targetFreq, now, 0.1);
        filter.Q.setTargetAtTime(1, now, 0.2); 
        droneGain.gain.setTargetAtTime(0.02, now, 0.5); 
    }
};

function playNote(freq, type, volume, duration, time, panValue = 0) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const panner = audioCtx.createStereoPanner();
    panner.pan.value = panValue;
    
    osc.type = type;
    osc.frequency.value = freq;
    
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
    
    osc.connect(gain);
    gain.connect(panner);
    panner.connect(filter); 
    
    osc.start(time);
    osc.stop(time + duration);
}

function playChord(frequencies, type, volume, duration, time, panValue = 0) {
    frequencies.forEach(f => playNote(f, type, volume / frequencies.length, duration, time, panValue));
}

// Özel Efektler
function playPinchLaser(time, pan, zVol) {
    // Tiz ve hızlı bir çınlama (Laser / Odaklanma efekti)
    playNote(1200, 'triangle', 0.2 * zVol, 0.5, time, pan);
    playNote(2400, 'sine', 0.1 * zVol, 0.3, time, pan);
}

function playClapGong(time) {
    // Devasa Sub-Bass ve Metalik Çarpışma
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = 'square';
    osc.frequency.setValueAtTime(400, time);
    osc.frequency.exponentialRampToValueAtTime(40, time + 1.5); // Derin bass drop
    
    gain.gain.setValueAtTime(1.0, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 3.0);
    
    osc.connect(gain);
    gain.connect(filter);
    
    osc.start(time);
    osc.stop(time + 3.0);
}

document.addEventListener('click', () => {
    window.initAudioEngine();
});
