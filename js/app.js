// ===== PASSWORD GENERATOR APP =====

// Character sets
const CHAR_SETS = {
    uppercase: 'ABCDEFGHJKLMNPQRSTUVWXYZ',
    lowercase: 'abcdefghijkmnopqrstuvwxyz',
    numbers: '23456789',
    symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
};

// Default presets for popular websites
const DEFAULT_PRESETS = [
    {
        name: 'Netflix',
        rules: { length: 12, uppercase: true, lowercase: true, numbers: true, symbols: false, noSequential: false }
    },
    {
        name: 'Gmail',
        rules: { length: 16, uppercase: true, lowercase: true, numbers: true, symbols: true, requireAllTypes: true }
    },
    {
        name: 'Banking',
        rules: { length: 20, uppercase: true, lowercase: true, numbers: true, symbols: true, requireAllTypes: true, noRepeat: true, noSequential: true, minNumbers: 2, minSymbols: 2 }
    },
    {
        name: 'Simple',
        rules: { length: 8, uppercase: false, lowercase: true, numbers: true, symbols: false }
    },
    {
        name: 'Maximum',
        rules: { length: 64, uppercase: true, lowercase: true, numbers: true, symbols: true, requireAllTypes: true }
    }
];

// App state
let appState = {
    presets: [],
    history: [],
    currentPassword: ''
};

// DOM elements
const elements = {
    passwordOutput: document.getElementById('passwordOutput'),
    copyBtn: document.getElementById('copyBtn'),
    refreshBtn: document.getElementById('refreshBtn'),
    strengthFill: document.getElementById('strengthFill'),
    strengthLabel: document.getElementById('strengthLabel'),
    lengthSlider: document.getElementById('lengthSlider'),
    lengthValue: document.getElementById('lengthValue'),
    uppercase: document.getElementById('uppercase'),
    lowercase: document.getElementById('lowercase'),
    numbers: document.getElementById('numbers'),
    symbols: document.getElementById('symbols'),
    noRepeat: document.getElementById('noRepeat'),
    noSequential: document.getElementById('noSequential'),
    requireAllTypes: document.getElementById('requireAllTypes'),
    minNumbers: document.getElementById('minNumbers'),
    minNumbersValue: document.getElementById('minNumbersValue'),
    minSymbols: document.getElementById('minSymbols'),
    minSymbolsValue: document.getElementById('minSymbolsValue'),
    avoidChars: document.getElementById('avoidChars'),
    customSymbols: document.getElementById('customSymbols'),
    presetGrid: document.getElementById('presetGrid'),
    addPresetBtn: document.getElementById('addPresetBtn'),
    historyList: document.getElementById('historyList'),
    clearHistoryBtn: document.getElementById('clearHistoryBtn'),
    presetModal: document.getElementById('presetModal'),
    presetName: document.getElementById('presetName'),
    cancelPreset: document.getElementById('cancelPreset'),
    savePreset: document.getElementById('savePreset'),
    toast: document.getElementById('toast'),
    toastMessage: document.getElementById('toastMessage')
};

// ===== INITIALIZATION =====
function init() {
    loadFromStorage();
    renderPresets();
    renderHistory();
    attachEventListeners();
    generatePassword();
}

function loadFromStorage() {
    const savedPresets = localStorage.getItem('passwordPresets');
    const savedHistory = localStorage.getItem('passwordHistory');
    
    appState.presets = savedPresets ? JSON.parse(savedPresets) : [...DEFAULT_PRESETS];
    appState.history = savedHistory ? JSON.parse(savedHistory) : [];
}

function saveToStorage() {
    localStorage.setItem('passwordPresets', JSON.stringify(appState.presets));
    localStorage.setItem('passwordHistory', JSON.stringify(appState.history.slice(0, 20)));
}

// ===== EVENT LISTENERS =====
function attachEventListeners() {
    // Generate triggers
    elements.refreshBtn.addEventListener('click', generatePassword);
    elements.copyBtn.addEventListener('click', copyPassword);
    
    // Sliders
    elements.lengthSlider.addEventListener('input', (e) => {
        elements.lengthValue.textContent = e.target.value;
        generatePassword();
    });
    
    elements.minNumbers.addEventListener('input', (e) => {
        elements.minNumbersValue.textContent = e.target.value;
        generatePassword();
    });
    
    elements.minSymbols.addEventListener('input', (e) => {
        elements.minSymbolsValue.textContent = e.target.value;
        generatePassword();
    });
    
    // Checkboxes
    const checkboxes = ['uppercase', 'lowercase', 'numbers', 'symbols', 'noRepeat', 'noSequential', 'requireAllTypes'];
    checkboxes.forEach(id => {
        elements[id].addEventListener('change', generatePassword);
    });
    
    // Text inputs
    elements.avoidChars.addEventListener('input', generatePassword);
    elements.customSymbols.addEventListener('input', generatePassword);
    
    // Preset modal
    elements.addPresetBtn.addEventListener('click', openPresetModal);
    elements.cancelPreset.addEventListener('click', closePresetModal);
    elements.savePreset.addEventListener('click', savePreset);
    elements.presetModal.addEventListener('click', (e) => {
        if (e.target === elements.presetModal) closePresetModal();
    });
    
    // History
    elements.clearHistoryBtn.addEventListener('click', clearHistory);
    
    // Keyboard shortcut
    document.addEventListener('keydown', (e) => {
        if (e.code === 'Space' && !e.target.matches('input')) {
            e.preventDefault();
            generatePassword();
        }
    });
}

// ===== PASSWORD GENERATION =====
function generatePassword() {
    const rules = getCurrentRules();
    
    // Validate at least one character type
    if (!rules.uppercase && !rules.lowercase && !rules.numbers && !rules.symbols) {
        elements.lowercase.checked = true;
        rules.lowercase = true;
    }
    
    let password = '';
    let attempts = 0;
    const maxAttempts = 1000;
    
    while (!isPasswordValid(password, rules) && attempts < maxAttempts) {
        password = generateRawPassword(rules);
        attempts++;
    }
    
    if (attempts >= maxAttempts) {
        password = generateFallbackPassword(rules);
    }
    
    elements.passwordOutput.value = password;
    appState.currentPassword = password;
    
    updateStrengthMeter(password, rules);
}

function getCurrentRules() {
    return {
        length: parseInt(elements.lengthSlider.value),
        uppercase: elements.uppercase.checked,
        lowercase: elements.lowercase.checked,
        numbers: elements.numbers.checked,
        symbols: elements.symbols.checked,
        noRepeat: elements.noRepeat.checked,
        noSequential: elements.noSequential.checked,
        requireAllTypes: elements.requireAllTypes.checked,
        minNumbers: parseInt(elements.minNumbers.value),
        minSymbols: parseInt(elements.minSymbols.value),
        avoidChars: elements.avoidChars.value,
        customSymbols: elements.customSymbols.value
    };
}

function generateRawPassword(rules) {
    let charset = '';
    if (rules.uppercase) charset += CHAR_SETS.uppercase;
    if (rules.lowercase) charset += CHAR_SETS.lowercase;
    if (rules.numbers) charset += CHAR_SETS.numbers;
    
    const symbolSet = rules.customSymbols || CHAR_SETS.symbols;
    if (rules.symbols) charset += symbolSet;
    
    // Remove avoided characters
    if (rules.avoidChars) {
        const avoidSet = new Set(rules.avoidChars.split(''));
        charset = charset.split('').filter(c => !avoidSet.has(c)).join('');
    }
    
    let password = '';
    for (let i = 0; i < rules.length; i++) {
        const randomIndex = Math.floor(Math.random() * charset.length);
        password += charset[randomIndex];
    }
    
    return password;
}

function isPasswordValid(password, rules) {
    if (password.length !== rules.length) return false;
    
    // Check minimum requirements
    const numberCount = (password.match(/[0-9]/g) || []).length;
    if (numberCount < rules.minNumbers) return false;
    
    const symbolSet = rules.customSymbols || CHAR_SETS.symbols;
    const symbolRegex = new RegExp(`[${escapeRegex(symbolSet)}]`, 'g');
    const symbolCount = (password.match(symbolRegex) || []).length;
    if (symbolCount < rules.minSymbols) return false;
    
    // Check all types present if required
    if (rules.requireAllTypes) {
        if (rules.uppercase && !/[A-Z]/.test(password)) return false;
        if (rules.lowercase && !/[a-z]/.test(password)) return false;
        if (rules.numbers && !/[0-9]/.test(password)) return false;
        if (rules.symbols && !symbolRegex.test(password)) return false;
    }
    
    // Check no repeating characters
    if (rules.noRepeat) {
        for (let i = 1; i < password.length; i++) {
            if (password[i] === password[i - 1]) return false;
        }
    }
    
    // Check no sequential characters
    if (rules.noSequential) {
        if (hasSequential(password)) return false;
    }
    
    // Check avoided characters
    if (rules.avoidChars) {
        const avoidSet = new Set(rules.avoidChars.split(''));
        if (password.split('').some(c => avoidSet.has(c))) return false;
    }
    
    return true;
}

function generateFallbackPassword(rules) {
    let password = [];
    const symbolSet = rules.customSymbols || CHAR_SETS.symbols;
    
    // Ensure minimum requirements
    for (let i = 0; i < rules.minNumbers; i++) {
        password.push(getRandomChar(CHAR_SETS.numbers));
    }
    for (let i = 0; i < rules.minSymbols; i++) {
        password.push(getRandomChar(symbolSet));
    }
    
    if (rules.requireAllTypes) {
        if (rules.uppercase) password.push(getRandomChar(CHAR_SETS.uppercase));
        if (rules.lowercase) password.push(getRandomChar(CHAR_SETS.lowercase));
    }
    
    // Fill remaining
    while (password.length < rules.length) {
        let charset = '';
        if (rules.uppercase) charset += CHAR_SETS.uppercase;
        if (rules.lowercase) charset += CHAR_SETS.lowercase;
        if (rules.numbers) charset += CHAR_SETS.numbers;
        if (rules.symbols) charset += symbolSet;
        
        password.push(getRandomChar(charset));
    }
    
    // Shuffle
    return shuffleArray(password).join('');
}

function hasSequential(str) {
    const sequences = ['abcdefghijklmnopqrstuvwxyz', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', '0123456789'];
    const lower = str.toLowerCase();
    
    for (let i = 0; i < str.length - 2; i++) {
        const slice = lower.slice(i, i + 3);
        for (const seq of sequences) {
            if (seq.includes(slice) || seq.includes(slice.split('').reverse().join(''))) {
                return true;
            }
        }
    }
    return false;
}

// ===== HELPER FUNCTIONS =====
function getRandomChar(charset) {
    return charset[Math.floor(Math.random() * charset.length)];
}

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// ===== STRENGTH METER =====
function updateStrengthMeter(password, rules) {
    let score = 0;
    
    // Length contribution
    if (password.length >= 16) score += 30;
    else if (password.length >= 12) score += 20;
    else if (password.length >= 8) score += 10;
    
    // Character variety
    if (/[a-z]/.test(password)) score += 10;
    if (/[A-Z]/.test(password)) score += 15;
    if (/[0-9]/.test(password)) score += 15;
    if (/[^a-zA-Z0-9]/.test(password)) score += 20;
    
    // Rules contribution
    if (rules.noRepeat) score += 5;
    if (rules.noSequential) score += 5;
    
    // Calculate percentage
    const percentage = Math.min(score, 100);
    elements.strengthFill.style.width = `${percentage}%`;
    
    // Set color and label
    if (percentage < 30) {
        elements.strengthFill.style.background = '#ef4444';
        elements.strengthLabel.textContent = 'Weak';
        elements.strengthLabel.style.color = '#ef4444';
    } else if (percentage < 60) {
        elements.strengthFill.style.background = '#f59e0b';
        elements.strengthLabel.textContent = 'Fair';
        elements.strengthLabel.style.color = '#f59e0b';
    } else if (percentage < 80) {
        elements.strengthFill.style.background = '#10b981';
        elements.strengthLabel.textContent = 'Strong';
        elements.strengthLabel.style.color = '#10b981';
    } else {
        elements.strengthFill.style.background = '#6366f1';
        elements.strengthLabel.textContent = 'Very Strong';
        elements.strengthLabel.style.color = '#6366f1';
    }
}

// ===== COPY PASSWORD =====
function copyPassword() {
    const password = elements.passwordOutput.value;
    if (!password) return;
    
    navigator.clipboard.writeText(password).then(() => {
        addToHistory(password);
        showToast('Copied to clipboard');
    }).catch(() => {
        elements.passwordOutput.select();
        document.execCommand('copy');
        addToHistory(password);
        showToast('Copied to clipboard');
    });
}

// ===== HISTORY =====
function addToHistory(password) {
    const entry = {
        password,
        timestamp: Date.now(),
        rules: getCurrentRules()
    };
    
    appState.history.unshift(entry);
    appState.history = appState.history.slice(0, 20);
    
    saveToStorage();
    renderHistory();
}

function renderHistory() {
    if (appState.history.length === 0) {
        elements.historyList.innerHTML = '<p style="color: #94a3b8; text-align: center; padding: 20px;">No passwords yet</p>';
        return;
    }
    
    elements.historyList.innerHTML = appState.history.map((entry, index) => `
        <div class="history-item">
            <span class="history-password">${entry.password}</span>
            <div class="history-actions">
                <button onclick="useHistoryPassword(${index})" title="Use this password">
                    <i class="fa-solid fa-arrow-up"></i>
                </button>
                <button onclick="copyHistoryPassword(${index})" title="Copy">
                    <i class="fa-regular fa-copy"></i>
                </button>
            </div>
        </div>
    `).join('');
}

function useHistoryPassword(index) {
    const entry = appState.history[index];
    elements.passwordOutput.value = entry.password;
    appState.currentPassword = entry.password;
    
    // Apply the rules from history
    if (entry.rules) {
        applyRules(entry.rules);
    }
    
    updateStrengthMeter(entry.password, entry.rules || getCurrentRules());
}

function copyHistoryPassword(index) {
    const entry = appState.history[index];
    navigator.clipboard.writeText(entry.password).then(() => {
        showToast('Copied to clipboard');
    });
}

function applyRules(rules) {
    elements.lengthSlider.value = rules.length;
    elements.lengthValue.textContent = rules.length;
    elements.uppercase.checked = rules.uppercase;
    elements.lowercase.checked = rules.lowercase;
    elements.numbers.checked = rules.numbers;
    elements.symbols.checked = rules.symbols;
    if (rules.noRepeat !== undefined) elements.noRepeat.checked = rules.noRepeat;
    if (rules.noSequential !== undefined) elements.noSequential.checked = rules.noSequential;
    if (rules.requireAllTypes !== undefined) elements.requireAllTypes.checked = rules.requireAllTypes;
    if (rules.minNumbers !== undefined) {
        elements.minNumbers.value = rules.minNumbers;
        elements.minNumbersValue.textContent = rules.minNumbers;
    }
    if (rules.minSymbols !== undefined) {
        elements.minSymbols.value = rules.minSymbols;
        elements.minSymbolsValue.textContent = rules.minSymbols;
    }
}

function clearHistory() {
    appState.history = [];
    saveToStorage();
    renderHistory();
    showToast('History cleared');
}

// ===== PRESETS =====
function renderPresets() {
    elements.presetGrid.innerHTML = appState.presets.map((preset, index) => `
        <button class="preset-btn" onclick="applyPreset(${index})">
            ${preset.name}
            <span class="delete-preset" onclick="event.stopPropagation(); deletePreset(${index})">
                <i class="fa-solid fa-xmark"></i>
            </span>
        </button>
    `).join('');
}

function applyPreset(index) {
    const preset = appState.presets[index];
    applyRules(preset.rules);
    generatePassword();
    showToast(`Applied ${preset.name} rules`);
}

function deletePreset(index) {
    appState.presets.splice(index, 1);
    saveToStorage();
    renderPresets();
}

function openPresetModal() {
    elements.presetModal.classList.remove('hidden');
    elements.presetName.value = '';
    elements.presetName.focus();
}

function closePresetModal() {
    elements.presetModal.classList.add('hidden');
}

function savePreset() {
    const name = elements.presetName.value.trim();
    if (!name) {
        showToast('Please enter a name');
        return;
    }
    
    const preset = {
        name,
        rules: getCurrentRules()
    };
    
    appState.presets.push(preset);
    saveToStorage();
    renderPresets();
    closePresetModal();
    showToast(`Saved "${name}" preset`);
}

// ===== TOAST =====
function showToast(message) {
    elements.toastMessage.textContent = message;
    elements.toast.classList.remove('hidden');
    
    setTimeout(() => {
        elements.toast.classList.add('hidden');
    }, 2000);
}

// Make functions available globally for onclick handlers
window.useHistoryPassword = useHistoryPassword;
window.copyHistoryPassword = copyHistoryPassword;
window.applyPreset = applyPreset;
window.deletePreset = deletePreset;

// ===== START APP =====
init();