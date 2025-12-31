// Qalam JavaScript


const API_URL = 'http://api.alquran.cloud/v1/ayah';
const TOTAL_VERSES = 6236;


let currentTheme = localStorage.getItem('theme') || 'dark';

const themeToggle = document.getElementById('theme-toggle');
const themeKnob = document.getElementById('theme-knob');
const loadingState = document.getElementById('loading-state');
const homeSection = document.getElementById('home-section');
const blogsSection = document.getElementById('blogs-section');
const writeSection = document.getElementById('write-section');
const aboutSection = document.getElementById('about-section');
const sections = {
    'home': homeSection,
    'blogs': blogsSection,
    'write': writeSection,
    'about': aboutSection
};

// Canvas
const canvas = document.getElementById('background-canvas');
const ctx = canvas.getContext('2d');

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    applyTheme(currentTheme);
    fetchVerse(); 
    initCanvas(); 
});


themeToggle.addEventListener('click', () => {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(currentTheme);
    localStorage.setItem('theme', currentTheme);
});

function applyTheme(theme) {
    if (theme === 'dark') {
        document.documentElement.classList.add('dark');
        themeKnob.classList.add('translate-x-6');
    } else {
        document.documentElement.classList.remove('dark');
        themeKnob.classList.remove('translate-x-6');
    }
}


window.showSection = function (sectionName) {
    for (const key in sections) {
        if (typeof sections[key] !== 'undefined' && sections[key]) {
            if (key === sectionName) {
                sections[key].classList.remove('hidden');
            } else {
                sections[key].classList.add('hidden');
            }
        }
    }
}

window.fetchVerse = async function () {
    setLoading(true);

    const randomVerseId = Math.floor(Math.random() * TOTAL_VERSES) + 1;

    try {
        const [arabicResponse, englishResponse] = await Promise.all([
            fetch(`${API_URL}/${randomVerseId}/quran-uthmani`),
            fetch(`${API_URL}/${randomVerseId}/en.sahih`)
        ]);

        const arabicJson = await arabicResponse.json();
        const englishJson = await englishResponse.json();

        if (arabicJson.code === 200 && englishJson.code === 200) {
            displayVerse(arabicJson.data, englishJson.data);
            showSection('home');
        } else {
            console.error('API Error');
            displayVerse({ text: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', surah: { englishName: 'Al-Fatiha', number: 1, numberOfAyahs: 7 }, numberInSurah: 1 }, { text: 'In the name of Allah, the Entirely Merciful, the Especially Merciful.' });
        }

    } catch (error) {
        console.error('Fetch error:', error);
    } finally {
        setTimeout(() => setLoading(false), 800);
    }
};

function displayVerse(arabicData, englishData) {
    document.getElementById('arabic-text').innerText = arabicData.text;
    document.getElementById('english-text').innerText = englishData.text;
    document.getElementById('surah-ref').innerText = `${arabicData.surah.number}:${arabicData.numberInSurah}`;
}

function setLoading(isLoading) {
    if (isLoading) {
        loadingState.classList.remove('opacity-0', 'pointer-events-none');
    } else {
        loadingState.classList.add('opacity-0', 'pointer-events-none');
    }
}


// --- GSAP Background Animation (Curved Wind) ---
// Moving from Left-Mid -> Bottom-Center

let width, height;
let lines = [];
const TOTAL_LINES = 120; // Congested/Dense

function initCanvas() {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Create Line Objects
    for (let i = 0; i < TOTAL_LINES; i++) {
        lines.push({
            progress: Math.random(), // Start at different points
            speed: Math.random() * 0.0005 + 0.0002, // Slow wind speed
            opacity: Math.random() * 0.5 + 0.3, // Enhanced Visibility
            width: Math.random() * 3 + 2, // Bold lines
            offset: Math.random() * 200 - 100 // Variance from the main path
        });
    }

    gsap.ticker.add(render);
}

function resizeCanvas() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}

function render() {
    const isDark = document.documentElement.classList.contains('dark');
    ctx.clearRect(0, 0, width, height);


    lines.forEach(line => {
        // Increment Progress
        line.progress += line.speed;
        if (line.progress > 1) {
            line.progress = 0;
            // randomize variance on reset
            line.offset = Math.random() * 300 - 150;
        }

     
        ctx.beginPath();

        // Dynamic styling
        ctx.lineWidth = line.width;
        ctx.strokeStyle = isDark
            ? `rgba(255, 255, 255, ${line.opacity})`
            : `rgba(0, 0, 0, ${line.opacity * 0.7})`;

 

        const p = line.progress;
        const tailLen = 0.15; // Length of the line in 'progress' units

        const sx = -100;
        const sy = height * 0.4 + line.offset;

        const cx = width * 0.4;
        const cy = height * 0.5 + line.offset;

        const ex = width * 0.6;
        const ey = height + 100;

       
        const getBazier = (t) => {
            const x = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * cx + t * t * ex;
            const y = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * cy + t * t * ey;
            return { x, y };
        }

     

        const head = getBazier(p);
        const tail = getBazier(Math.max(0, p - tailLen));

        if (p > 0.01) {
            ctx.moveTo(tail.x, tail.y);
          

            const midT = p - (tailLen / 2);
            if (midT > 0) {
                const mid = getBazier(midT);
                ctx.quadraticCurveTo(mid.x, mid.y, head.x, head.y);
            } else {
                ctx.lineTo(head.x, head.y);
            }

            ctx.stroke();
        }
    });
}
