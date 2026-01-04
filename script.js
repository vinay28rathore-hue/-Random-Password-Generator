// --- DOM ELEMENTS ---
const display = document.getElementById('passwordDisplay');
const strengthBar = document.getElementById('strengthBar');
const strengthText = document.getElementById('strengthText');
const lengthSlider = document.getElementById('lengthSlider');
const lengthVal = document.getElementById('lengthVal');
const generateBtn = document.getElementById('generateBtn');
const copyBtn = document.getElementById('copyBtn');

const options = {
    uppercase: document.getElementById('uppercase'),
    lowercase: document.getElementById('lowercase'),
    numbers: document.getElementById('numbers'),
    symbols: document.getElementById('symbols')
};

const charset = {
    uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    lowercase: "abcdefghijklmnopqrstuvwxyz",
    numbers: "0123456789",
    symbols: "!@#$%^&*()_+~`|}{[]:;?><,./-="
};

// --- STRENGTH LOGIC ---
const updateStrengthMeter = (password) => {
    let score = 0;
    
    // Length contribution
    if (password.length > 8) score += 20;
    if (password.length > 15) score += 20;
    
    // Variety contribution
    let variations = 0;
    if (/[A-Z]/.test(password)) variations++;
    if (/[a-z]/.test(password)) variations++;
    if (/[0-9]/.test(password)) variations++;
    if (/[^A-Za-z0-9]/.test(password)) variations++;
    
    score += (variations * 15);

    // Caps at 100
    const finalScore = Math.min(score, 100);
    strengthBar.style.width = `${finalScore}%`;
    
    // Visual state updates
    if (finalScore < 40) {
        strengthBar.className = "h-full bg-red-500 transition-all";
        strengthText.innerText = "Weak";
        strengthText.className = "text-[10px] font-black text-red-500 uppercase tracking-widest";
    } else if (finalScore < 80) {
        strengthBar.className = "h-full bg-amber-400 transition-all";
        strengthText.innerText = "Medium";
        strengthText.className = "text-[10px] font-black text-amber-500 uppercase tracking-widest";
    } else {
        strengthBar.className = "h-full bg-emerald-500 transition-all";
        strengthText.innerText = "Strong";
        strengthText.className = "text-[10px] font-black text-emerald-500 uppercase tracking-widest";
    }
};

// --- GENERATION ENGINE ---
const generatePassword = () => {
    let pool = "";
    let password = "";

    // Build the character pool
    Object.keys(options).forEach(key => {
        if (options[key].checked) pool += charset[key];
    });

    if (pool === "") {
        display.value = "SELECT OPTIONS";
        strengthBar.style.width = "0%";
        return;
    }

    const length = parseInt(lengthSlider.value);
    
    // Cryptographically Secure Randomization
    const randomBuffer = new Uint32Array(length);
    window.crypto.getRandomValues(randomBuffer);

    for (let i = 0; i < length; i++) {
        password += pool[randomBuffer[i] % pool.length];
    }

    display.value = password;
    updateStrengthMeter(password);
};

// --- EVENT LISTENERS ---

// Real-time slider update
lengthSlider.oninput = () => {
    lengthVal.innerText = lengthSlider.value;
    generatePassword(); // Instant feedback
};

// Toggle updates
Object.values(options).forEach(checkbox => {
    checkbox.onchange = generatePassword;
});

generateBtn.onclick = generatePassword;

// Copy Logic
copyBtn.onclick = () => {
    if (!display.value || display.value.includes("SELECT")) return;
    
    navigator.clipboard.writeText(display.value);
    
    const icon = copyBtn.querySelector('i');
    icon.className = "fas fa-check text-emerald-500";
    
    setTimeout(() => {
        icon.className = "far fa-copy text-slate-400";
    }, 2000);
};

// Initial Load
generatePassword();