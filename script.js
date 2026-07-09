import {
    HandLandmarker,
    FilesetResolver
} from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3";

const video = document.getElementById("webcam");
const canvasElement = document.getElementById("art-canvas");
const statusText = document.getElementById("status-text");
const uiLayer = document.getElementById("ui-layer");

let handLandmarker = undefined;
let lastVideoTime = -1;
const pointers = new Map();

// Realm Durumu (Lydian / Phrygian)
let currentRealm = 'Lydian'; // Başlangıç uzay evreni
let lastRealmSwitchTime = 0;
let lastClapTime = 0;

const colorsLydian = ['rgb(0, 200, 255)', 'rgb(150, 50, 255)', 'rgb(0, 255, 255)', 'rgb(255, 255, 255)'];
const colorsPhrygian = ['rgb(255, 50, 50)', 'rgb(255, 150, 0)', 'rgb(200, 0, 50)', 'rgb(255, 200, 50)'];

function getRandomColor() {
    const palette = currentRealm === 'Lydian' ? colorsLydian : colorsPhrygian;
    return palette[Math.floor(Math.random() * palette.length)];
}

async function createHandLandmarker() {
    statusText.innerText = "Kozmik Senfoni v2.0 Yükleniyor...";
    
    if (window.initArtEngine) window.initArtEngine(canvasElement);

    try {
        const vision = await FilesetResolver.forVisionTasks(
            "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
        );
        handLandmarker = await HandLandmarker.createFromOptions(vision, {
            baseOptions: {
                modelAssetPath: "hand_landmarker.task",
                delegate: "GPU"
            },
            runningMode: "VIDEO",
            numHands: 2
        });
        statusText.innerText = "Kameraya İzin Verin";
        startCamera();
    } catch (e) {
        statusText.innerText = "Hata: " + e.message;
        console.error(e);
    }
}

function startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;

    navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } }).then((stream) => {
        video.srcObject = stream;
        video.play();
        video.addEventListener("loadeddata", predictWebcam);
        statusText.innerText = "Sisteme Bağlanıldı! Ellerinizi Gösterin.\nSESİ BAŞLATMAK İÇİN EKRANA TIKLAYIN.";
        
        setTimeout(() => { uiLayer.classList.add("hidden"); }, 4000);
    }).catch(e => console.error(e));
}

async function predictWebcam() {
    if (!handLandmarker) {
        window.requestAnimationFrame(predictWebcam);
        return;
    }

    let startTimeMs = performance.now();
    if (lastVideoTime !== video.currentTime) {
        lastVideoTime = video.currentTime;
        
        const results = handLandmarker.detectForVideo(video, startTimeMs);
        const currentPointers = [];
        let isGlobalClap = false;

        // CLAP (El Çırpma) Tespiti
        if (results.landmarks && results.landmarks.length === 2) {
            const wrist1 = results.landmarks[0][0];
            const wrist2 = results.landmarks[1][0];
            const w1x = (1.0 - wrist1.x) * window.innerWidth;
            const w1y = wrist1.y * window.innerHeight;
            const w2x = (1.0 - wrist2.x) * window.innerWidth;
            const w2y = wrist2.y * window.innerHeight;
            
            const wristDist = Math.hypot(w1x - w2x, w1y - w2y);
            // Eller birbirine çok yakınsa ve cooldown bittiyse (El çırpma patlaması)
            if (wristDist < 150 && startTimeMs - lastClapTime > 1000) {
                isGlobalClap = true;
                lastClapTime = startTimeMs;
            }

            // REALM DEĞİŞİMİ TESPİTİ (İki el de ekranın en üstündeyse %15)
            if (wrist1.y < 0.15 && wrist2.y < 0.15 && startTimeMs - lastRealmSwitchTime > 2000) {
                currentRealm = currentRealm === 'Lydian' ? 'Phrygian' : 'Lydian';
                lastRealmSwitchTime = startTimeMs;
                console.log("Evren Değişti:", currentRealm);
                // Renkleri sıfırla
                pointers.clear();
            }
        }

        if (results.landmarks && results.landmarks.length > 0) {
            results.landmarks.forEach((landmarks, index) => {
                const thumb = landmarks[4];
                const indexFinger = landmarks[8];
                const middleTip = landmarks[12];
                const palmBase = landmarks[0];
                const middleBase = landmarks[9]; // Derinlik için bilek ile orta parmak tabanı
                
                // Koordinatlar (Aynalı)
                const x = (1.0 - indexFinger.x) * window.innerWidth;
                const y = indexFinger.y * window.innerHeight;
                
                // DERİNLİK (Z-Axis): Elin ekrandaki fiziksel büyüklüğünü ölç (Bilek - Orta Parmak Tabanı)
                // Bu değer yaklaştıkça artar, uzaklaştıkça azalır.
                const handSize = Math.hypot(middleBase.x - palmBase.x, middleBase.y - palmBase.y);
                const depthZ = Math.min(Math.max(handSize * 10, 0.5), 2.0); // 0.5 (uzak) ile 2.0 (yakın) arası

                // PINCH (Çimdikleme)
                const pinchDist = Math.hypot(indexFinger.x - thumb.x, indexFinger.y - thumb.y);
                const isPinch = pinchDist < 0.05;

                // FIST (Yumruk)
                const fistDist = Math.hypot(middleTip.x - palmBase.x, middleTip.y - palmBase.y);
                const isFist = fistDist < 0.25;

                const pointerId = `hand_${index}`;
                if (!pointers.has(pointerId)) {
                    pointers.set(pointerId, { color: getRandomColor() });
                }
                const handData = pointers.get(pointerId);

                // Normal çekim kuvveti
                const strength = Math.min(Math.max(pinchDist * 10, 0.5), 3.0);

                currentPointers.push({
                    id: pointerId,
                    x: x,
                    y: y,
                    z: depthZ,
                    strength: strength,
                    color: handData.color,
                    isFist: isFist,
                    isPinch: isPinch,
                    isClap: isGlobalClap,
                    realm: currentRealm
                });
            });
        } else {
            pointers.clear();
        }

        if (window.updateArtForces) {
            window.updateArtForces(currentPointers);
        }
        if (window.updateAudioState) {
            window.updateAudioState(currentPointers);
        }
    }

    window.requestAnimationFrame(predictWebcam);
}

createHandLandmarker();
