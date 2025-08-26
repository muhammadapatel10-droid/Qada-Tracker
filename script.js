/**
 * Qada Tracker - Islamic Prayer Tracking Application
 * A simple web application for tracking missed prayers with local storage
 */

class QadaTracker {
    constructor() {
        // Initialize storage keys
        this.USERS_KEY = 'qada_tracker_users';
        this.CURRENT_USER_KEY = 'qada_tracker_current_user';
        this.currentUser = null;
        
        // Check authentication first
        this.currentUser = this.getCurrentUser();
        
        // Initialize prayer data (user-specific)
        this.prayers = [];
        this.stats = { totalMissed: 0, completed: 0 };
        
        // Pagination settings
        this.displayedPrayersCount = 0;
        this.prayersPerPage = 20;
        
        // Prayer colors mapping
        this.prayerColors = {
            'Fajr': 'fajr',
            'Dhuhr': 'dhuhr', 
            'Asr': 'asr',
            'Maghrib': 'maghrib',
            'Isha': 'isha'
        };
        
        // Initialize guidance tips array
        this.guidanceTips = [
            'The Messenger of Allah ﷺ said: *"Whoever reads two Salahs in one time without a valid excuse, has reached one of the doors of major sins."* (Mustadrak:1020)',
            'Salah is never excused: an adult Muslim should never intentionally miss a single prayer.',
            'If a Salah is missed, it becomes **obligatory (fard)** to make it up as soon as possible. Delaying Qada unnecessarily is also a sin.',
            'Qada Salah can be prayed at **any time**, except three Makrūh times: • Sunrise (as the sun rises) • Zenith (about 10 minutes before Dhuhr begins) • Sunset (as the sun is setting – except \'Asr of the same day)',
            'Estimate how many Salah you\'ve missed Don\'t lose courage if the number is very high — remain steadfast and hope in Allah\'s mercy.',
            'If unsure of the exact number, be cautious: estimate on the **higher side** and consult a local scholar.',
            'When offering many unknown missed prayers, make the intention: *"I am making up my 1st missed Fajr Salah"*, *"I am making up my 1st missed Dhuhr Salah"*, and so on. Each time you complete one, the "next" missed prayer moves into 1st position.',
            'If you die while in the process of catching up Qada, there is strong hope in Allah\'s mercy that you will be forgiven, because you were sincerely fulfilling your duty.',
            'To complete Qada faster, one may shorten some Sunnah elements (with scholarly approval)',
            'Make a firm intention to never miss Salah again and to complete all missed ones.',
            'If missed while travelling, make up as a traveller: Dhuhr, Asr, Isha as 2 rakʿah each.'
        ];
        
        this.currentTipIndex = 0;
        this.tipRotationInterval = null;
        
        // Bind methods
        // Bind methods
        this.login = this.login.bind(this);
        this.signup = this.signup.bind(this);
        this.logout = this.logout.bind(this);
        this.addPrayer = this.addPrayer.bind(this);
        this.bulkAddPrayers = this.bulkAddPrayers.bind(this);
        this.quickAddPrayers = this.quickAddPrayers.bind(this);
        this.completePrayer = this.completePrayer.bind(this);
        this.deletePrayer = this.deletePrayer.bind(this);
        this.clearAllPrayers = this.clearAllPrayers.bind(this);
        this.loadMorePrayers = this.loadMorePrayers.bind(this);
        this.exportData = this.exportData.bind(this);
        this.showNewTip = this.showNewTip.bind(this);
        this.switchTab = this.switchTab.bind(this);
        
        // Initialize app
        this.initAuth();
        if (this.currentUser) {
            this.loadUserData();
            this.init();
            this.startTipRotation();
            this.showMainApp();
        } else {
            this.showAuthScreen();
        }
    }
    
    /**
     * Initialize authentication system
     */
    initAuth() {
        this.setupAuthEventListeners();
    }
    
    /**
     * Setup authentication event listeners
     */
    setupAuthEventListeners() {
        // Login form
        document.getElementById('loginBtn').addEventListener('click', this.login);
        document.getElementById('loginPassword').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') this.login();
        });
        
        // Signup form
        document.getElementById('signupBtn').addEventListener('click', this.signup);
        document.getElementById('confirmPassword').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') this.signup();
        });
        
        // Form switching
        document.getElementById('showSignupBtn').addEventListener('click', () => {
            document.getElementById('loginForm').style.display = 'none';
            document.getElementById('signupForm').style.display = 'block';
        });
        document.getElementById('showLoginBtn').addEventListener('click', () => {
            document.getElementById('signupForm').style.display = 'none';
            document.getElementById('loginForm').style.display = 'block';
        });
        
        // Logout
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', this.logout);
        }
    }
    
    /**
     * Get current logged in user
     */
    getCurrentUser() {
        const currentUser = localStorage.getItem(this.CURRENT_USER_KEY);
        return currentUser ? JSON.parse(currentUser) : null;
    }
    
    /**
     * Get all users
     */
    getUsers() {
        const users = localStorage.getItem(this.USERS_KEY);
        return users ? JSON.parse(users) : {};
    }
    
    /**
     * Save users to localStorage
     */
    saveUsers(users) {
        localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
    }
    
    /**
     * Login user
     */
    login() {
        const username = document.getElementById('loginUsername').value.trim();
        const password = document.getElementById('loginPassword').value;
        
        if (!username || !password) {
            this.showToast('Please enter both username and password', 'warning');
            return;
        }
        
        const users = this.getUsers();
        const user = users[username];
        
        if (!user || user.password !== password) {
            this.showToast('Invalid username or password', 'error');
            return;
        }
        
        this.currentUser = { username };
        localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(this.currentUser));
        
        this.loadUserData();
        this.showMainApp();
        this.init();
        this.startTipRotation();
        
        this.showToast(`Welcome back, ${username}!`, 'success');
    }
    
    /**
     * Sign up new user
     */
    signup() {
        const username = document.getElementById('signupUsername').value.trim();
        const password = document.getElementById('signupPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        
        if (!username || !password || !confirmPassword) {
            this.showToast('Please fill in all fields', 'warning');
            return;
        }
        
        if (password !== confirmPassword) {
            this.showToast('Passwords do not match', 'error');
            return;
        }
        
        if (username.length < 3) {
            this.showToast('Username must be at least 3 characters', 'warning');
            return;
        }
        
        if (password.length < 4) {
            this.showToast('Password must be at least 4 characters', 'warning');
            return;
        }
        
        const users = this.getUsers();
        
        if (users[username]) {
            this.showToast('Username already exists', 'error');
            return;
        }
        
        users[username] = { password, prayers: [], stats: { totalMissed: 0, completed: 0 } };
        this.saveUsers(users);
        
        this.currentUser = { username };
        localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(this.currentUser));
        
        this.prayers = [];
        this.stats = { totalMissed: 0, completed: 0 };
        
        this.showMainApp();
        this.init();
        this.startTipRotation();
        
        this.showToast(`Account created successfully! Welcome, ${username}!`, 'success');
    }
    
    /**
     * Logout user
     */
    logout() {
        const confirmation = confirm('Are you sure you want to log out?');
        if (!confirmation) return;
        
        this.stopTipRotation();
        localStorage.removeItem(this.CURRENT_USER_KEY);
        this.currentUser = null;
        this.prayers = [];
        this.stats = { totalMissed: 0, completed: 0 };
        
        this.showAuthScreen();
        this.showToast('Logged out successfully', 'success');
    }
    
    /**
     * Load user-specific data
     */
    loadUserData() {
        if (!this.currentUser) return;
        
        const users = this.getUsers();
        const userData = users[this.currentUser.username];
        
        if (userData) {
            this.prayers = userData.prayers || [];
            this.stats = userData.stats || { totalMissed: 0, completed: 0 };
        }
    }
    
    /**
     * Save user-specific data
     */
    saveUserData() {
        if (!this.currentUser) return;
        
        const users = this.getUsers();
        if (!users[this.currentUser.username]) {
            users[this.currentUser.username] = { password: '', prayers: [], stats: { totalMissed: 0, completed: 0 } };
        }
        
        users[this.currentUser.username].prayers = this.prayers;
        users[this.currentUser.username].stats = this.stats;
        this.saveUsers(users);
    }
    
    /**
     * Show authentication screen
     */
    showAuthScreen() {
        document.getElementById('authScreen').style.display = 'flex';
        document.getElementById('mainApp').style.display = 'none';
        
        // Clear form fields
        document.getElementById('loginUsername').value = '';
        document.getElementById('loginPassword').value = '';
        document.getElementById('signupUsername').value = '';
        document.getElementById('signupPassword').value = '';
        document.getElementById('confirmPassword').value = '';
    }
    
    /**
     * Show main application
     */
    showMainApp() {
        document.getElementById('authScreen').style.display = 'none';
        document.getElementById('mainApp').style.display = 'block';
        
        // Update welcome message
        const welcomeText = document.getElementById('welcomeText');
        if (welcomeText && this.currentUser) {
            welcomeText.textContent = `Assalamu Alaikum, ${this.currentUser.username}!`;
        }
    }
    
    /**
     * Initialize the application
     */
    init() {
        this.setupEventListeners();
        this.setupDateInput();
        this.setupTabs();
        this.renderPrayers();
        this.updateStats();
        this.showRandomTip();
    }
    
    /**
     * Setup event listeners for all interactive elements
     */
    setupEventListeners() {
        // Add prayer form
        document.getElementById('addPrayerBtn').addEventListener('click', this.addPrayer);
        
        // Bulk add prayers
        document.getElementById('bulkAddBtn').addEventListener('click', this.bulkAddPrayers);
        
        // Quick add prayers
        document.getElementById('quickAddBtn').addEventListener('click', this.quickAddPrayers);
        
        // Prayer selection shortcut - Enter key
        document.getElementById('prayerSelect').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                this.addPrayer();
            }
        });
        
        // Date input shortcut - Enter key
        document.getElementById('dateInput').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                this.addPrayer();
            }
        });
        
        // Load more prayers
        document.getElementById('loadMoreBtn').addEventListener('click', this.loadMorePrayers);
        
        // Clear all prayers
        document.getElementById('clearAllBtn').addEventListener('click', this.clearAllPrayers);
        
        // Data management
        document.getElementById('exportBtn').addEventListener('click', this.exportData);
        
        // Tips
        document.getElementById('newTipBtn').addEventListener('click', this.showNewTip);
        
        // View all tips functionality
        const viewAllTipsBtn = document.getElementById('viewAllTipsBtn');
        const closeAllTipsBtn = document.getElementById('closeAllTipsBtn');
        const allTipsModal = document.getElementById('allTipsModal');
        
        if (viewAllTipsBtn) {
            viewAllTipsBtn.addEventListener('click', () => this.showAllTips());
        }
        if (closeAllTipsBtn) {
            closeAllTipsBtn.addEventListener('click', () => this.hideAllTips());
        }
        if (allTipsModal) {
            // Close modal when clicking outside
            allTipsModal.addEventListener('click', (e) => {
                if (e.target.id === 'allTipsModal') {
                    this.hideAllTips();
                }
            });
        }

        // Disclaimers modal handlers
        const viewDisclaimersBtn = document.getElementById('viewDisclaimersBtn');
        const closeDisclaimersBtn = document.getElementById('closeDisclaimersBtn');
        const disclaimersModal = document.getElementById('disclaimersModal');
        
        if (viewDisclaimersBtn) {
            viewDisclaimersBtn.addEventListener('click', () => this.showDisclaimers());
        }
        if (closeDisclaimersBtn) {
            closeDisclaimersBtn.addEventListener('click', () => this.hideDisclaimers());
        }
        if (disclaimersModal) {
            // Close modal when clicking outside
            disclaimersModal.addEventListener('click', (e) => {
                if (e.target.id === 'disclaimersModal') {
                    this.hideDisclaimers();
                }
            });
        }
    }
    
    /**
     * Setup default date input to today's date
     */
    setupDateInput() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('dateInput').value = today;
        document.getElementById('endDate').value = today;
    }
    
    /**
     * Setup tab functionality
     */
    setupTabs() {
        const tabBtns = document.querySelectorAll('.tab-btn');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const tabId = btn.getAttribute('data-tab');
                this.switchTab(tabId);
            });
        });
    }
    
    /**
     * Switch between tabs
     * @param {string} tabId - ID of the tab to show
     */
    switchTab(tabId) {
        // Remove active class from all tabs and panes
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-pane').forEach(pane => pane.classList.remove('active'));
        
        // Add active class to selected tab and pane
        document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');
        document.getElementById(tabId).classList.add('active');
    }
    
    /**
     * Load prayers from localStorage
     * @returns {Array} Array of prayer objects
     */
    loadPrayers() {
        try {
            const stored = localStorage.getItem(this.STORAGE_KEY);
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Error loading prayers:', error);
            this.showToast('Error loading saved prayers', 'error');
            return [];
        }
    }
    
    /**
     * Save prayers to user data
     */
    savePrayers() {
        this.saveUserData();
    }
    
    /**
     * Load stats from localStorage
     * @returns {Object} Stats object
     */
    loadStats() {
        try {
            const stored = localStorage.getItem(this.STATS_KEY);
            return stored ? JSON.parse(stored) : { totalMissed: 0, completed: 0 };
        } catch (error) {
            console.error('Error loading stats:', error);
            return { totalMissed: 0, completed: 0 };
        }
    }
    
    /**
     * Save stats to user data
     */
    saveStats() {
        this.saveUserData();
    }
    
    /**
     * Generate unique ID for prayers
     * @returns {string} Unique ID
     */
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
    
    /**
     * Add a new missed prayer
     */
    addPrayer() {
        const prayerSelect = document.getElementById('prayerSelect');
        const dateInput = document.getElementById('dateInput');
        
        const prayerName = prayerSelect.value.trim();
        const prayerDate = dateInput.value;
        
        // Validation
        if (!prayerName) {
            this.showToast('Please select a prayer', 'warning');
            prayerSelect.focus();
            return;
        }
        
        if (!prayerDate) {
            this.showToast('Please select a date', 'warning');
            dateInput.focus();
            return;
        }
        
        // Check if date is in the future
        const selectedDate = new Date(prayerDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (selectedDate > today) {
            this.showToast('Cannot add future prayers', 'warning');
            return;
        }
        
        // Create prayer object
        const prayer = {
            id: this.generateId(),
            name: prayerName,
            date: prayerDate,
            addedAt: new Date().toISOString(),
            completed: false
        };
        
        // Add to prayers array (sorted by date, oldest first)
        this.prayers.push(prayer);
        this.prayers.sort((a, b) => {
            if (!a.date && !b.date) return 0;
            if (!a.date) return 1;
            if (!b.date) return -1;
            return new Date(a.date) - new Date(b.date);
        });
        
        // Update stats
        this.stats.totalMissed++;
        
        // Save and update UI
        this.savePrayers();
        this.saveStats();
        this.renderPrayers();
        this.updateStats();
        
        // Reset form
        prayerSelect.value = '';
        dateInput.value = new Date().toISOString().split('T')[0];
        prayerSelect.focus();
        
        this.showToast(`Added ${prayerName} prayer from ${this.formatDate(prayerDate)}`);
    }
    
    /**
     * Bulk add missed prayers across date range
     */
    bulkAddPrayers() {
        const startDate = document.getElementById('startDate').value;
        const endDate = document.getElementById('endDate').value;
        
        if (!startDate || !endDate) {
            this.showToast('Please select both start and end dates', 'warning');
            return;
        }
        
        const start = new Date(startDate);
        const end = new Date(endDate);
        
        if (start > end) {
            this.showToast('Start date cannot be after end date', 'warning');
            return;
        }
        
        if (end > new Date()) {
            this.showToast('End date cannot be in the future', 'warning');
            return;
        }
        
        // Get selected prayers
        const selectedPrayers = [];
        const checkboxes = ['bulkFajr', 'bulkDhuhr', 'bulkAsr', 'bulkMaghrib', 'bulkIsha'];
        
        checkboxes.forEach(id => {
            const checkbox = document.getElementById(id);
            if (checkbox.checked) {
                selectedPrayers.push(checkbox.value);
            }
        });
        
        if (selectedPrayers.length === 0) {
            this.showToast('Please select at least one prayer type', 'warning');
            return;
        }
        
        // Calculate total prayers to add
        const daysDiff = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
        const totalPrayers = daysDiff * selectedPrayers.length;
        
        const confirmation = confirm(
            `This will add ${totalPrayers} prayers (${selectedPrayers.length} prayers × ${daysDiff} days). Continue?`
        );
        
        if (!confirmation) return;
        
        // Generate all prayers
        const newPrayers = [];
        const currentDate = new Date(start);
        
        while (currentDate <= end) {
            const dateString = currentDate.toISOString().split('T')[0];
            
            selectedPrayers.forEach(prayerName => {
                newPrayers.push({
                    id: this.generateId(),
                    name: prayerName,
                    date: dateString,
                    addedAt: new Date().toISOString(),
                    completed: false
                });
            });
            
            currentDate.setDate(currentDate.getDate() + 1);
        }
        
        // Add to prayers array and sort
        this.prayers = this.prayers.concat(newPrayers);
        this.prayers.sort((a, b) => {
            if (!a.date && !b.date) return 0;
            if (!a.date) return 1;
            if (!b.date) return -1;
            return new Date(a.date) - new Date(b.date);
        });
        
        // Update stats
        this.stats.totalMissed += newPrayers.length;
        
        // Reset pagination and update UI
        this.displayedPrayersCount = 0;
        this.savePrayers();
        this.saveStats();
        this.renderPrayers();
        this.updateStats();
        
        // Reset form
        checkboxes.forEach(id => {
            document.getElementById(id).checked = false;
        });
        document.getElementById('startDate').value = '';
        document.getElementById('endDate').value = new Date().toISOString().split('T')[0];
        
        this.showToast(`Successfully added ${totalPrayers} prayers! 🎉`);
    }
    
    /**
     * Quick add prayers by count
     */
    quickAddPrayers() {
        const prayerCounts = {
            'Fajr': parseInt(document.getElementById('quickFajr').value) || 0,
            'Dhuhr': parseInt(document.getElementById('quickDhuhr').value) || 0,
            'Asr': parseInt(document.getElementById('quickAsr').value) || 0,
            'Maghrib': parseInt(document.getElementById('quickMaghrib').value) || 0,
            'Isha': parseInt(document.getElementById('quickIsha').value) || 0
        };
        
        const totalCount = Object.values(prayerCounts).reduce((sum, count) => sum + count, 0);
        
        if (totalCount === 0) {
            this.showToast('Please enter at least one prayer count', 'warning');
            return;
        }
        
        const confirmation = confirm(
            `This will add ${totalCount} prayers to your pending list. The prayers will be dated from today backwards. Continue?`
        );
        
        if (!confirmation) return;
        
        // Generate prayers without specific dates (just prayer names)
        const newPrayers = [];
        
        Object.entries(prayerCounts).forEach(([prayerName, count]) => {
            for (let i = 0; i < count; i++) {
                newPrayers.push({
                    id: this.generateId(),
                    name: prayerName,
                    date: null, // No specific date for quick add
                    addedAt: new Date().toISOString(),
                    completed: false
                });
            }
        });
        
        // Add to prayers array and sort
        this.prayers = this.prayers.concat(newPrayers);
        this.prayers.sort((a, b) => {
            if (!a.date && !b.date) return 0;
            if (!a.date) return 1;
            if (!b.date) return -1;
            return new Date(a.date) - new Date(b.date);
        });
        
        // Update stats
        this.stats.totalMissed += newPrayers.length;
        
        // Reset pagination and update UI
        this.displayedPrayersCount = 0;
        this.savePrayers();
        this.saveStats();
        this.renderPrayers();
        this.updateStats();
        
        // Reset form
        document.getElementById('quickFajr').value = '';
        document.getElementById('quickDhuhr').value = '';
        document.getElementById('quickAsr').value = '';
        document.getElementById('quickMaghrib').value = '';
        document.getElementById('quickIsha').value = '';
        
        // Switch to dashboard to see results
        this.switchTab('dashboard');
        
        this.showToast(`Successfully added ${totalCount} prayers! 🎉`);
    }
    
    /**
     * Mark a prayer as completed
     * @param {string} prayerId - ID of the prayer to complete
     */
    completePrayer(prayerId) {
        const prayerIndex = this.prayers.findIndex(p => p.id === prayerId);
        
        if (prayerIndex === -1) {
            this.showToast('Prayer not found', 'error');
            return;
        }
        
        const prayer = this.prayers[prayerIndex];
        
        // Remove from prayers array
        this.prayers.splice(prayerIndex, 1);
        
        // Update stats
        this.stats.completed++;
        
        // Reset pagination and update UI
        this.displayedPrayersCount = 0;
        this.savePrayers();
        this.saveStats();
        this.renderPrayers();
        this.updateStats();
        
        this.showToast(`Completed ${prayer.name} prayer! 🎉`);
    }
    
    /**
     * Delete a prayer without marking as completed
     * @param {string} prayerId - ID of the prayer to delete
     */
    deletePrayer(prayerId) {
        if (!confirm('Are you sure you want to delete this prayer? This action cannot be undone.')) {
            return;
        }
        
        const prayerIndex = this.prayers.findIndex(p => p.id === prayerId);
        
        if (prayerIndex === -1) {
            this.showToast('Prayer not found', 'error');
            return;
        }
        
        const prayer = this.prayers[prayerIndex];
        
        // Remove from prayers array
        this.prayers.splice(prayerIndex, 1);
        
        // Update stats (decrease total missed since it was a mistake)
        this.stats.totalMissed = Math.max(0, this.stats.totalMissed - 1);
        
        // Reset pagination and update UI
        this.displayedPrayersCount = 0;
        this.savePrayers();
        this.saveStats();
        this.renderPrayers();
        this.updateStats();
        
        this.showToast(`Deleted ${prayer.name} prayer`);
    }
    
    /**
     * Clear all pending prayers by marking them as completed
     */
    clearAllPrayers() {
        if (this.prayers.length === 0) {
            this.showToast('No prayers to clear', 'warning');
            return;
        }
        
        const confirmation = confirm(
            'This means you have completed all remaining prayers. Are you sure?'
        );
        
        if (!confirmation) return;
        
        // Mark all prayers as completed
        const completedCount = this.prayers.length;
        this.stats.completed += completedCount;
        
        // Clear prayers array
        this.prayers = [];
        
        // Reset pagination and update UI
        this.displayedPrayersCount = 0;
        this.savePrayers();
        this.saveStats();
        this.renderPrayers();
        this.updateStats();
        
        this.showToast(`Marked ${completedCount} prayers as completed! 🎉`);
    }
    
    /**
     * Convert Gregorian date to Hijri
     * @param {Date} gregorianDate - Gregorian date
     * @returns {Object} Hijri date object
     */
    gregorianToHijri(gregorianDate) {
        // Simple Hijri conversion (approximate)
        // Hijri epoch is July 16, 622 CE
        const hijriEpoch = new Date(622, 6, 16);
        const diffTime = gregorianDate - hijriEpoch;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        
        // Hijri year is approximately 354.37 days
        const hijriYear = Math.floor(diffDays / 354.37) + 1;
        const dayOfYear = Math.floor(diffDays % 354.37);
        
        // Hijri months (approximate days)
        const months = [
            { name: 'Muharram', days: 30 },
            { name: 'Safar', days: 29 },
            { name: 'Rabi\' al-Awwal', days: 30 },
            { name: 'Rabi\' al-Thani', days: 29 },
            { name: 'Jumada al-Awwal', days: 30 },
            { name: 'Jumada al-Thani', days: 29 },
            { name: 'Rajab', days: 30 },
            { name: 'Sha\'ban', days: 29 },
            { name: 'Ramadan', days: 30 },
            { name: 'Shawwal', days: 29 },
            { name: 'Dhu al-Qi\'dah', days: 30 },
            { name: 'Dhu al-Hijjah', days: 29 }
        ];
        
        let remainingDays = dayOfYear;
        let hijriMonth = 1;
        
        for (let i = 0; i < months.length; i++) {
            if (remainingDays <= months[i].days) {
                hijriMonth = i + 1;
                break;
            }
            remainingDays -= months[i].days;
        }
        
        const hijriDay = Math.max(1, remainingDays);
        
        return {
            year: hijriYear,
            month: hijriMonth,
            day: hijriDay,
            monthName: months[hijriMonth - 1].name
        };
    }
    
    /**
     * Format date for display with both Gregorian and Hijri
     * @param {string} dateString - Date string to format
     * @returns {string} Formatted date
     */
    formatDate(dateString) {
        try {
            if (!dateString) {
                return 'No specific date';
            }
            const date = new Date(dateString);
            const gregorian = date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                weekday: 'long'
            });
            
            const hijri = this.gregorianToHijri(date);
            const hijriString = `${hijri.day} ${hijri.monthName} ${hijri.year} AH`;
            
            return `${gregorian} (${hijriString})`;
        } catch (error) {
            return dateString || 'No specific date';
        }
    }
    
    /**
     * Get relative time string
     * @param {string} dateString - Date string
     * @returns {string} Relative time description
     */
    getRelativeTime(dateString) {
        try {
            if (!dateString) {
                return 'Added via Quick Add';
            }
            const date = new Date(dateString);
            const now = new Date();
            const diffTime = now - date;
            const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
            
            if (diffDays === 0) return 'Today';
            if (diffDays === 1) return 'Yesterday';
            if (diffDays < 7) return `${diffDays} days ago`;
            if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
            if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
            return `${Math.floor(diffDays / 365)} years ago`;
        } catch (error) {
            return '';
        }
    }
    
    /**
     * Render the prayers list with pagination
     */
    renderPrayers() {
        const container = document.getElementById('prayersList');
        const clearAllBtn = document.getElementById('clearAllBtn');
        const loadMoreContainer = document.getElementById('loadMoreContainer');
        
        // Show/hide clear all button
        clearAllBtn.style.display = this.prayers.length > 0 ? 'flex' : 'none';
        
        if (this.prayers.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <svg class="empty-icon" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M9 12l2 2 4-4"></path>
                        <path d="M21 12c.552 0 1-.449 1-1V5c0-.552-.448-1-1-1H3c-.552 0-1 .448-1 1v6c0 .551.448 1 1 1h18z"></path>
                        <path d="M21 17c0 .552-.448 1-1 1H3c-.552 0-1-.448-1-1v-2c0-.552.448-1 1-1h18c.552 0 1 .448 1 1v2z"></path>
                    </svg>
                    <p class="empty-text">No pending prayers</p>
                    <p class="empty-subtext">Add a missed prayer to get started</p>
                </div>
            `;
            loadMoreContainer.style.display = 'none';
            return;
        }
        
        // Reset pagination when called without load more
        if (this.displayedPrayersCount === 0) {
            this.displayedPrayersCount = Math.min(this.prayersPerPage, this.prayers.length);
        }
        
        const displayPrayers = this.prayers.slice(0, this.displayedPrayersCount);
        
        const prayersHtml = displayPrayers.map(prayer => {
            const colorClass = this.prayerColors[prayer.name] || 'primary';
            return `
                <div class="prayer-item" data-id="${prayer.id}">
                    <div class="prayer-info">
                        <div class="prayer-name">
                            <span class="prayer-badge ${colorClass}"></span>
                            ${prayer.name}
                        </div>
                        <div class="prayer-date">
                            ${this.formatDate(prayer.date)}
                            <span style="color: var(--gray-400); margin-left: 8px;">
                                (${this.getRelativeTime(prayer.date)})
                            </span>
                        </div>
                    </div>
                    <div class="prayer-actions">
                        <button 
                            class="btn btn-success" 
                            onclick="qadaTracker.completePrayer('${prayer.id}')"
                            title="Mark as completed"
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M9 12l2 2 4-4"></path>
                                <path d="M21 12c.552 0 1-.449 1-1V5c0-.552-.448-1-1-1H3c-.552 0-1 .448-1 1v6c0 .551.448 1 1 1h18z"></path>
                            </svg>
                            Complete
                        </button>
                        <button 
                            class="btn btn-secondary" 
                            onclick="qadaTracker.deletePrayer('${prayer.id}')"
                            title="Delete prayer"
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <polyline points="3,6 5,6 21,6"></polyline>
                                <path d="M19,6V20A2,2 0 0,1 17,20H7A2,2 0 0,1 5,20V6M8,6V4A2,2 0 0,1 10,2H14A2,2 0 0,1 16,2V4"></path>
                            </svg>
                            Delete
                        </button>
                    </div>
                </div>
            `;
        }).join('');
        
        container.innerHTML = prayersHtml;
        
        // Show/hide load more button
        if (this.displayedPrayersCount < this.prayers.length) {
            loadMoreContainer.style.display = 'block';
            const remainingCount = this.prayers.length - this.displayedPrayersCount;
            const loadMoreBtn = document.getElementById('loadMoreBtn');
            loadMoreBtn.innerHTML = `
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="6,9 12,15 18,9"></polyline>
                </svg>
                Load ${Math.min(this.prayersPerPage, remainingCount)} More Prayers (${remainingCount} remaining)
            `;
        } else {
            loadMoreContainer.style.display = 'none';
        }
    }
    
    /**
     * Load more prayers for pagination
     */
    loadMorePrayers() {
        this.displayedPrayersCount = Math.min(
            this.displayedPrayersCount + this.prayersPerPage, 
            this.prayers.length
        );
        this.renderPrayers();
    }
    
    /**
     * Update statistics display
     */
    updateStats() {
        document.getElementById('totalMissed').textContent = this.stats.totalMissed;
        document.getElementById('pendingPrayers').textContent = this.prayers.length;
        document.getElementById('completedPrayers').textContent = this.stats.completed;
    }
    
    /**
     * Show a random tip
     */
    showRandomTip() {
        this.currentTipIndex = Math.floor(Math.random() * this.guidanceTips.length);
        this.displayTip();
    }
    
    /**
     * Show next tip in sequence
     */
    showNewTip() {
        this.currentTipIndex = (this.currentTipIndex + 1) % this.guidanceTips.length;
        this.displayTip();
    }
    
    /**
     * Display the current tip
     */
    displayTip() {
        const tip = this.guidanceTips[this.currentTipIndex];
        const tipContent = document.getElementById('tipContent');
        const tipNumber = document.getElementById('tipNumber');
        
        if (tipContent) {
            tipContent.innerHTML = this.formatTipText(tip);
        }
        if (tipNumber) {
            tipNumber.textContent = `Tip ${this.currentTipIndex + 1} of ${this.guidanceTips.length}`;
        }
    }
    
    /**
     * Format tip text with markdown-like styling
     */
    formatTipText(text) {
        return text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/•/g, '<br>•');
    }
    
    /**
     * Start automatic tip rotation
     */
    startTipRotation() {
        this.tipRotationInterval = setInterval(() => {
            this.showNewTip();
        }, 20000); // 20 seconds
    }
    
    /**
     * Stop tip rotation
     */
    stopTipRotation() {
        if (this.tipRotationInterval) {
            clearInterval(this.tipRotationInterval);
            this.tipRotationInterval = null;
        }
    }
    
    /**
     * Show all tips in expanded view
     */
    showAllTips() {
        const modal = document.getElementById('allTipsModal');
        const modalContent = document.getElementById('allTipsContent');
        
        if (modal && modalContent) {
            let tipsHtml = '';
            this.guidanceTips.forEach((tip, index) => {
                tipsHtml += `
                    <div class="tip-item">
                        <div class="tip-number">Tip ${index + 1}</div>
                        <div class="tip-content">${this.formatTipText(tip)}</div>
                    </div>
                `;
            });
            
            modalContent.innerHTML = tipsHtml;
            modal.style.display = 'block';
        }
    }
    
    /**
     * Hide all tips modal
     */
    hideAllTips() {
        const modal = document.getElementById('allTipsModal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    /**
     * Show disclaimers modal
     */
    showDisclaimers() {
        const modal = document.getElementById('disclaimersModal');
        if (modal) {
            modal.style.display = 'block';
        }
    }
    
    /**
     * Hide disclaimers modal
     */
    hideDisclaimers() {
        const modal = document.getElementById('disclaimersModal');
        if (modal) {
            modal.style.display = 'none';
        }
    }
    
    /**
     * Export data as JSON file
     */
    exportData() {
        if (!this.currentUser) {
            this.showToast('Please log in to export data', 'warning');
            return;
        }
        
        if (this.prayers.length === 0 && this.stats.completed === 0) {
            this.showToast('No data to export', 'warning');
            return;
        }
        
        try {
            const today = new Date();
            const hijriDate = this.gregorianToHijri(today);
            
            const data = {
                username: this.currentUser.username,
                prayers: this.prayers,
                stats: {
                    totalMissed: this.stats.totalMissed,
                    pending: this.prayers.length,
                    completed: this.stats.completed
                },
                summary: {
                    totalPrayers: this.stats.totalMissed,
                    pendingPrayers: this.prayers.length,
                    completedPrayers: this.stats.completed,
                    progressPercentage: this.stats.totalMissed > 0 ? Math.round((this.stats.completed / this.stats.totalMissed) * 100) : 0
                },
                exportedOn: {
                    gregorian: today.toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                    }),
                    hijri: `${hijriDate.day} ${hijriDate.monthName} ${hijriDate.year} AH`,
                    timestamp: today.toISOString()
                },
                appVersion: '2.0'
            };
            
            const dataStr = JSON.stringify(data, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });
            
            const url = URL.createObjectURL(dataBlob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `qada-tracker-${this.currentUser.username}-${today.toISOString().split('T')[0]}.json`;
            
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            URL.revokeObjectURL(url);
            
            this.showToast('Backup exported successfully! 📥');
        } catch (error) {
            console.error('Export error:', error);
            this.showToast('Error exporting data', 'error');
        }
    }
    
    
    /**
     * Show toast notification
     * @param {string} message - Message to show
     * @param {string} type - Type of toast (success, error, warning)
     */
    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        
        // Remove existing classes
        toast.classList.remove('show', 'error', 'warning');
        
        // Set message and type
        toast.textContent = message;
        if (type !== 'success') {
            toast.classList.add(type);
        }
        
        // Show toast
        toast.classList.add('show');
        
        // Hide after 3 seconds
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Make QadaTracker globally available for onclick handlers
    window.qadaTracker = new QadaTracker();
});

// Add service worker for offline functionality (optional enhancement)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Service worker registration would go here if implementing offline functionality
        // For now, we'll skip this to keep the implementation simple
    });
}

// Add keyboard shortcuts for better accessibility
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Enter to add prayer quickly
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (window.qadaTracker) {
            window.qadaTracker.addPrayer();
        }
    }
    
    // Escape key to clear form
    if (e.key === 'Escape') {
        const prayerSelect = document.getElementById('prayerSelect');
        const dateInput = document.getElementById('dateInput');
        
        if (document.activeElement === prayerSelect || document.activeElement === dateInput) {
            prayerSelect.value = '';
            dateInput.value = new Date().toISOString().split('T')[0];
            prayerSelect.blur();
            dateInput.blur();
        }
    }
});

// Prevent data loss on page unload if there are unsaved changes
window.addEventListener('beforeunload', (e) => {
    // This is mainly for safety - localStorage saves immediately
    // But we can add a warning if there are many pending prayers
    if (window.qadaTracker && window.qadaTracker.prayers.length > 50) {
        e.preventDefault();
        e.returnValue = 'You have many pending prayers. Make sure your data is backed up.';
        return e.returnValue;
    }
});

// Add touch support for mobile devices
if ('ontouchstart' in window) {
    // Add mobile-specific optimizations
    document.body.classList.add('touch-device');
    
    // Prevent zoom on double tap for better UX
    let lastTouchEnd = 0;
    document.addEventListener('touchend', (event) => {
        const now = (new Date()).getTime();
        if (now - lastTouchEnd <= 300) {
            event.preventDefault();
        }
        lastTouchEnd = now;
    }, false);
}
