const NUM_PARTICLES = 8000;
const PARTICLES = [];
const FORCES = [];

let canvas, ctx;
let width, height;

// Görsel-İşitsel Senkronizasyon Değişkenleri
let audioEnergy = 0;
let currentRealm = 'Lydian';

class Particle {
    constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = 0;
        this.vy = 0;
        this.color = 'rgba(255, 255, 255, 0.2)';
        this.friction = 0.94; // Sıvı hissi için sürtünme biraz artırıldı
    }

    update() {
        let isAttracted = false;

        for (let force of FORCES) {
            currentRealm = force.realm || currentRealm;

            const dx = force.x - this.x;
            const dy = force.y - this.y;
            const distSq = dx * dx + dy * dy;
            
            // Z Eksenine Göre Etki Alanı Büyüklüğü
            const influenceRadius = 150000 * (force.z || 1.0); 

            if (force.isClap) {
                // SUPERNOVA GESTURE (Devasa Patlama)
                if (distSq < influenceRadius * 5) {
                    const dist = Math.sqrt(distSq) || 1;
                    this.vx -= (dx / dist) * 100;
                    this.vy -= (dy / dist) * 100;
                }
            } else if (distSq < influenceRadius) {
                const dist = Math.sqrt(distSq);
                let pull = (influenceRadius - distSq) / influenceRadius * force.strength;
                
                // Müzik enerjisi çekim kuvvetini titreştirir
                pull *= (1.0 + audioEnergy * 2.5);

                if (force.isPinch) {
                    // PINCH GESTURE (Kara Delik / Lazer Odaklanması)
                    // Merkeze çok sert çekerken aynı zamanda döndürür (Girdap)
                    this.vx += (dx / dist) * pull * 4.0;
                    this.vy += (dy / dist) * pull * 4.0;
                    this.vx += (dy / dist) * pull * 2.0;
                    this.vy -= (dx / dist) * pull * 2.0;
                } else if (force.isFist) {
                    // Normal Yumruk (İçeri Toplama)
                    this.vx += (dx / dist) * pull * 1.5;
                    this.vy += (dy / dist) * pull * 1.5;
                } else {
                    // El Açık (Rüzgar gibi dışarı itme)
                    this.vx -= (dx / dist) * pull * 1.5;
                    this.vy -= (dy / dist) * pull * 1.5;
                }

                this.color = force.color;
                isAttracted = true;
            }
        }

        if (!isAttracted) {
            // Merkeze doğru çok yavaş, sakin sürüklenme
            const cx = width / 2;
            const cy = height / 2;
            this.vx += (cx - this.x) * 0.00005;
            this.vy += (cy - this.y) * 0.00005;
            
            // Realm'e (Evrene) Göre Temel Renk
            const baseRealmColor = currentRealm === 'Lydian' 
                ? 'rgba(0, 150, 255, 0.15)'  // Uzay Mavisi
                : 'rgba(255, 50, 0, 0.15)';  // Volkan Kırmızısı
                
            this.color = baseRealmColor;
        }

        this.vx *= this.friction;
        this.vy *= this.friction;
        this.x += this.vx;
        this.y += this.vy;

        // Ekran dışına çıkarsa rastgele bir yere geri sar
        if (this.x < 0 || this.x > width || this.y < 0 || this.y > height) {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
        }
    }

    draw() {
        ctx.fillStyle = this.color;
        // Parçacık boyutu, müziğin enerjisine göre büyüp küçülür (Pulse effect)
        const size = 1.0 + (audioEnergy * 4.0);
        
        ctx.beginPath();
        ctx.arc(this.x, this.y, size, 0, Math.PI * 2);
        ctx.fill();
    }
}

function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}

window.initArtEngine = function (canvasElement) {
    canvas = canvasElement;
    ctx = canvas.getContext('2d', { alpha: false });
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < NUM_PARTICLES; i++) {
        PARTICLES.push(new Particle());
    }

    render();
};

window.updateArtForces = function (pointers) {
    FORCES.length = 0;
    for (let p of pointers) {
        FORCES.push({
            x: p.x,
            y: p.y,
            z: p.z || 1.0,
            strength: p.strength || 1.2,
            color: p.color,
            isFist: p.isFist,
            isPinch: p.isPinch,
            isClap: p.isClap,
            realm: p.realm
        });
    }
};

function render() {
    // Ses Motorundan Anlık Müzik Enerjisini (Beat) Al
    if (window.getAudioEnergy) {
        audioEnergy = window.getAudioEnergy();
    }

    // Görsel Sıvı / Sis İllüzyonu (Fluid & Smoke Overlay Trick)
    ctx.globalCompositeOperation = 'source-over';
    
    // Evrene Göre Arka Plan Tonu
    const r = currentRealm === 'Lydian' ? 2 : 12;
    const g = currentRealm === 'Lydian' ? 2 : 0;
    const b = currentRealm === 'Lydian' ? 5 : 0;
    
    // Müzik yükseldikçe (enerji arttıkça) parçacıkların izi uzar ve sıvılaşır (Alpha düşer)
    const alpha = 0.3 - (audioEnergy * 0.2); 
    
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${Math.max(0.05, alpha)})`;
    ctx.fillRect(0, 0, width, height);

    ctx.globalCompositeOperation = 'lighter';
    for (let p of PARTICLES) {
        p.update();
        p.draw();
    }

    requestAnimationFrame(render);
}
