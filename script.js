/**
 * Qada Tracker - Islamic Prayer Tracking Application
 * A simple web application for tracking missed prayers with local storage
 */

class QadaTracker {
    constructor() {
        // Initialize storage keys
        this.STORAGE_KEY = 'qada_tracker_data';
        this.STATS_KEY = 'qada_tracker_stats';
        
        // Initialize prayer data
        this.prayers = this.loadPrayers();
        this.stats = this.loadStats();
        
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
        
        // Initialize tips array
        this.tips = [
            {
                text: "Remember, making up missed prayers (Qada) is an obligation. Start with the oldest missed prayers first and be consistent in your efforts.",
                encouragement: "May Allah accept your prayers and make it easy for you. 🤲"
            },
            {
                text: "Prophet Muhammad (peace be upon him) said: 'The first thing a person will be questioned about on the Day of Judgment is their prayer.'",
                encouragement: "Your effort to make up missed prayers shows your commitment to Allah. 🌟"
            },
            {
                text: "Set aside specific times for making up prayers. Even 10-15 minutes daily can help you catch up gradually.",
                encouragement: "Consistency is better than quantity. Keep going! 💪"
            },
            {
                text: "Make du'a after each made-up prayer, asking Allah for forgiveness and strength to be punctual with future prayers.",
                encouragement: "Every prayer you complete brings you closer to Allah's mercy. 🤲"
            },
            {
                text: "Don't feel overwhelmed by the number. Allah is Most Forgiving and appreciates sincere efforts to make up missed prayers.",
                encouragement: "Allah sees your efforts and will reward your sincerity. ✨"
            },
            {
                text: "Consider making up prayers during blessed times like between Maghrib and Isha, or after Fajr.",
                encouragement: "Blessed times bring extra spiritual benefits. You're doing great! 🌙"
            },
            {
                text: "Keep track of your progress to stay motivated. Seeing completed prayers adds up gives a sense of accomplishment.",
                encouragement: "Every tick mark is a step towards spiritual completion. Keep it up! 📈"
            },
            {
                text: "If you're unsure about the exact number, make an estimate and ask Allah for forgiveness. Intention matters most.",
                encouragement: "Allah knows your heart and accepts sincere repentance. 💚"
            }
        ];
        
        this.currentTipIndex = 0;
        
        // Bind methods
        this.addPrayer = this.addPrayer.bind(this);
        this.bulkAddPrayers = this.bulkAddPrayers.bind(this);
        this.quickAddPrayers = this.quickAddPrayers.bind(this);
        this.completePrayer = this.completePrayer.bind(this);
        this.deletePrayer = this.deletePrayer.bind(this);
        this.clearAllPrayers = this.clearAllPrayers.bind(this);
        this.loadMorePrayers = this.loadMorePrayers.bind(this);
        this.exportData = this.exportData.bind(this);
        this.importData = this.importData.bind(this);
        this.showNewTip = this.showNewTip.bind(this);
        this.switchTab = this.switchTab.bind(this);
        
        // Initialize app
        this.init();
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
        document.getElementById('importBtn').addEventListener('click', () => {
            document.getElementById('importFile').click();
        });
        document.getElementById('importFile').addEventListener('change', this.importData);
        
        // Tips
        document.getElementById('newTipBtn').addEventListener('click', this.showNewTip);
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
     * Save prayers to localStorage
     */
    savePrayers() {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.prayers));
        } catch (error) {
            console.error('Error saving prayers:', error);
            this.showToast('Error saving prayers', 'error');
        }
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
     * Save stats to localStorage
     */
    saveStats() {
        try {
            localStorage.setItem(this.STATS_KEY, JSON.stringify(this.stats));
        } catch (error) {
            console.error('Error saving stats:', error);
        }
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
        this.currentTipIndex = Math.floor(Math.random() * this.tips.length);
        this.displayTip();
    }
    
    /**
     * Show next tip in sequence
     */
    showNewTip() {
        this.currentTipIndex = (this.currentTipIndex + 1) % this.tips.length;
        this.displayTip();
    }
    
    /**
     * Display the current tip
     */
    displayTip() {
        const tip = this.tips[this.currentTipIndex];
        const tipContent = document.getElementById('tipContent');
        
        tipContent.innerHTML = `
            <p class="tip-text">${tip.text}</p>
            <p class="tip-encouragement">${tip.encouragement}</p>
        `;
    }
    
    /**
     * Export data as JSON file
     */
    exportData() {
        try {
            const data = {
                prayers: this.prayers,
                stats: this.stats,
                exportDate: new Date().toISOString(),
                version: '1.0'
            };
            
            const dataStr = JSON.stringify(data, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });
            
            const url = URL.createObjectURL(dataBlob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `qada-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
            
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            URL.revokeObjectURL(url);
            
            this.showToast('Data exported successfully! 📥');
        } catch (error) {
            console.error('Export error:', error);
            this.showToast('Error exporting data', 'error');
        }
    }
    
    /**
     * Import data from JSON file
     * @param {Event} event - File input change event
     */
    importData(event) {
        const file = event.target.files[0];
        
        if (!file) return;
        
        // Validate file type
        if (!file.name.endsWith('.json')) {
            this.showToast('Please select a JSON file', 'warning');
            return;
        }
        
        const reader = new FileReader();
        
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                
                // Validate data structure
                if (!data.prayers || !Array.isArray(data.prayers)) {
                    throw new Error('Invalid data format: prayers array missing');
                }
                
                if (!data.stats || typeof data.stats !== 'object') {
                    throw new Error('Invalid data format: stats object missing');
                }
                
                // Confirm import
                const confirmation = confirm(
                    `This will replace your current data with ${data.prayers.length} prayers and ${data.stats.completed} completed prayers. Continue?`
                );
                
                if (!confirmation) return;
                
                // Import data
                this.prayers = data.prayers.map(prayer => ({
                    ...prayer,
                    id: prayer.id || this.generateId() // Ensure all prayers have IDs
                }));
                
                this.stats = {
                    totalMissed: data.stats.totalMissed || 0,
                    completed: data.stats.completed || 0
                };
                
                // Reset pagination and update UI
                this.displayedPrayersCount = 0;
                this.savePrayers();
                this.saveStats();
                this.renderPrayers();
                this.updateStats();
                
                this.showToast('Data imported successfully! 📤');
                
            } catch (error) {
                console.error('Import error:', error);
                this.showToast('Error importing data: ' + error.message, 'error');
            }
        };
        
        reader.onerror = () => {
            this.showToast('Error reading file', 'error');
        };
        
        reader.readAsText(file);
        
        // Reset file input
        event.target.value = '';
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
