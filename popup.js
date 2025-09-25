// SmartFit Assistant - Main Popup Script
class SmartFitAssistant {
    constructor() {
        this.currentUser = null;
        this.measurements = {};
        this.isMetric = false;
        this.currentTab = 'measurements';
        this.init();
    }

    async init() {
        await this.checkAuthStatus();
        this.setupEventListeners();
        this.loadUserPreferences();
        await this.loadMeasurements();
        this.updateUI();
    }

    async checkAuthStatus() {
        try {
            const userData = await chrome.storage.local.get(['currentUser']);
            if (userData.currentUser) {
                this.currentUser = userData.currentUser;
                this.showScreen('mainScreen');
                this.updateUserInfo();
            } else {
                this.showScreen('authScreen');
            }
        } catch (error) {
            console.error('Auth check error:', error);
            this.showScreen('authScreen');
        }
    }

    setupEventListeners() {
        // Authentication
        this.setupAuthListeners();
        
        // Navigation
        this.setupNavigationListeners();
        
        // Measurements
        this.setupMeasurementListeners();
        
        // Analysis
        this.setupAnalysisListeners();
        
        // Settings
        this.setupSettingsListeners();
        
        // Modal
        this.setupModalListeners();
    }

    setupAuthListeners() {
        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tab = e.target.dataset.tab;
                this.switchAuthTab(tab);
            });
        });

        // Login form
        document.getElementById('loginBtn').addEventListener('click', () => {
            this.handleLogin();
        });

        // Signup form
        document.getElementById('signupBtn').addEventListener('click', () => {
            this.handleSignup();
        });

        // Social auth
        document.getElementById('googleLogin').addEventListener('click', () => {
            this.handleSocialAuth('google');
        });
        document.getElementById('facebookLogin').addEventListener('click', () => {
            this.handleSocialAuth('facebook');
        });
        document.getElementById('googleSignup').addEventListener('click', () => {
            this.handleSocialAuth('google');
        });
        document.getElementById('facebookSignup').addEventListener('click', () => {
            this.handleSocialAuth('facebook');
        });

        // Logout
        document.getElementById('logoutBtn').addEventListener('click', () => {
            this.handleLogout();
        });
    }

    setupNavigationListeners() {
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                const tabName = e.target.dataset.tab;
                this.switchTab(tabName);
            });
        });
    }

    setupMeasurementListeners() {
        // Unit toggle
        document.getElementById('unitToggle').addEventListener('change', (e) => {
            this.toggleUnit(e.target.checked);
        });

        // Save measurements
        document.getElementById('saveMeasurements').addEventListener('click', () => {
            this.saveMeasurements();
        });

        // Load measurements
        document.getElementById('loadMeasurements').addEventListener('click', () => {
            this.loadMeasurements();
        });

        // Measurement guide
        document.getElementById('showGuide').addEventListener('click', () => {
            this.showModal('guideModal');
        });
    }

    setupAnalysisListeners() {
        // Size selection
        document.getElementById('sizeSelect').addEventListener('change', () => {
            this.checkAnalysisReady();
        });

        // Start analysis
        document.getElementById('startAnalysis').addEventListener('click', () => {
            this.startAnalysis();
        });

        // Restart analysis
        document.getElementById('restartAnalysis').addEventListener('click', () => {
            this.restartAnalysis();
        });
    }

    setupSettingsListeners() {
        // Save settings
        document.getElementById('saveSettings').addEventListener('click', () => {
            this.saveSettings();
        });

        // Export data
        document.getElementById('exportData').addEventListener('click', () => {
            this.exportData();
        });

        // Import data
        document.getElementById('importData').addEventListener('click', () => {
            this.importData();
        });
    }

    setupModalListeners() {
        // Close modal
        document.getElementById('closeGuide').addEventListener('click', () => {
            this.hideModal('guideModal');
        });

        // Close modal on outside click
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.hideModal(e.target.id);
            }
        });
    }

    // Authentication Methods
    switchAuthTab(tab) {
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.auth-form').forEach(form => form.classList.remove('active'));
        
        document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
        document.getElementById(`${tab}Form`).classList.add('active');
    }

    async handleLogin() {
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        if (!email || !password) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }

        try {
            // Simulate authentication (in real app, this would call your backend)
            const user = await this.authenticateUser(email, password);
            if (user) {
                this.currentUser = user;
                await chrome.storage.local.set({ currentUser: user });
                this.showScreen('mainScreen');
                this.updateUserInfo();
                this.showNotification('Successfully signed in!', 'success');
            } else {
                this.showNotification('Invalid credentials', 'error');
            }
        } catch (error) {
            console.error('Login error:', error);
            this.showNotification('Login failed. Please try again.', 'error');
        }
    }

    async handleSignup() {
        const name = document.getElementById('signupName').value;
        const email = document.getElementById('signupEmail').value;
        const password = document.getElementById('signupPassword').value;
        const confirmPassword = document.getElementById('signupConfirmPassword').value;

        if (!name || !email || !password || !confirmPassword) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }

        if (password !== confirmPassword) {
            this.showNotification('Passwords do not match', 'error');
            return;
        }

        try {
            // Simulate user registration
            const user = await this.registerUser(name, email, password);
            if (user) {
                this.currentUser = user;
                await chrome.storage.local.set({ currentUser: user });
                this.showScreen('mainScreen');
                this.updateUserInfo();
                this.showNotification('Account created successfully!', 'success');
            } else {
                this.showNotification('Registration failed', 'error');
            }
        } catch (error) {
            console.error('Signup error:', error);
            this.showNotification('Registration failed. Please try again.', 'error');
        }
    }

    async handleSocialAuth(provider) {
        try {
            // Simulate social authentication
            const user = await this.authenticateSocial(provider);
            if (user) {
                this.currentUser = user;
                await chrome.storage.local.set({ currentUser: user });
                this.showScreen('mainScreen');
                this.updateUserInfo();
                this.showNotification(`Signed in with ${provider}!`, 'success');
            }
        } catch (error) {
            console.error('Social auth error:', error);
            this.showNotification('Social authentication failed', 'error');
        }
    }

    async handleLogout() {
        this.currentUser = null;
        await chrome.storage.local.remove(['currentUser']);
        this.showScreen('authScreen');
        this.showNotification('Successfully signed out', 'success');
    }

    // Mock authentication methods (replace with real implementation)
    async authenticateUser(email, password) {
        // Simulate API call
        return new Promise((resolve) => {
            setTimeout(() => {
                if (email && password) {
                    resolve({
                        id: 'user_' + Date.now(),
                        name: email.split('@')[0],
                        email: email,
                        provider: 'email'
                    });
                } else {
                    resolve(null);
                }
            }, 1000);
        });
    }

    async registerUser(name, email, password) {
        // Simulate API call
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    id: 'user_' + Date.now(),
                    name: name,
                    email: email,
                    provider: 'email'
                });
            }, 1000);
        });
    }

    async authenticateSocial(provider) {
        // Simulate social auth
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    id: 'user_' + Date.now(),
                    name: `User_${provider}`,
                    email: `user@${provider}.com`,
                    provider: provider
                });
            }, 1000);
        });
    }

    // UI Management
    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId).classList.add('active');
    }

    switchTab(tabName) {
        this.currentTab = tabName;
        
        // Update tab buttons
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        
        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tabName}Tab`).classList.add('active');
    }

    updateUserInfo() {
        if (this.currentUser) {
            document.getElementById('userName').textContent = this.currentUser.name;
            document.getElementById('userNameInput').value = this.currentUser.name;
            document.getElementById('userEmailInput').value = this.currentUser.email;
        }
    }

    // Measurement Methods
    toggleUnit(isMetric) {
        this.isMetric = isMetric;
        const inputs = document.querySelectorAll('.measurement-group input');
        const labels = document.querySelectorAll('.unit-label');
        
        inputs.forEach(input => {
            const currentValue = parseFloat(input.value);
            if (!isNaN(currentValue)) {
                if (isMetric) {
                    // Convert inches to cm
                    input.value = (currentValue * 2.54).toFixed(1);
                } else {
                    // Convert cm to inches
                    input.value = (currentValue / 2.54).toFixed(1);
                }
            }
        });

        labels.forEach(label => {
            if (label.textContent === 'in' || label.textContent === 'cm') {
                label.textContent = isMetric ? 'cm' : 'in';
            }
        });

        this.saveUserPreferences();
    }

    async saveMeasurements() {
        const measurements = {};
        const inputs = document.querySelectorAll('.measurement-group input');
        
        inputs.forEach(input => {
            const value = parseFloat(input.value);
            if (!isNaN(value) && value > 0) {
                measurements[input.id] = value;
            }
        });

        if (Object.keys(measurements).length === 0) {
            this.showNotification('Please enter at least one measurement', 'error');
            return;
        }

        try {
            measurements.unit = this.isMetric ? 'cm' : 'inches';
            measurements.timestamp = Date.now();
            
            await chrome.storage.local.set({ 
                measurements: measurements,
                [`measurements_${this.currentUser.id}`]: measurements 
            });
            
            this.measurements = measurements;
            this.showNotification('Measurements saved successfully!', 'success');
        } catch (error) {
            console.error('Save measurements error:', error);
            this.showNotification('Failed to save measurements', 'error');
        }
    }

    async loadMeasurements() {
        try {
            const data = await chrome.storage.local.get([`measurements_${this.currentUser?.id}`, 'measurements']);
            const measurements = data[`measurements_${this.currentUser?.id}`] || data.measurements || {};
            
            if (Object.keys(measurements).length > 0) {
                this.measurements = measurements;
                this.isMetric = measurements.unit === 'cm';
                
                // Update unit toggle
                document.getElementById('unitToggle').checked = this.isMetric;
                
                // Update inputs
                Object.keys(measurements).forEach(key => {
                    if (key !== 'unit' && key !== 'timestamp') {
                        const input = document.getElementById(key);
                        if (input) {
                            input.value = measurements[key];
                        }
                    }
                });
                
                this.showNotification('Measurements loaded successfully!', 'success');
            }
        } catch (error) {
            console.error('Load measurements error:', error);
        }
    }

    // Analysis Methods
    checkAnalysisReady() {
        const sizeSelected = document.getElementById('sizeSelect').value;
        const hasMeasurements = Object.keys(this.measurements).length > 0;
        
        document.getElementById('startAnalysis').disabled = !(sizeSelected && hasMeasurements);
    }

    async startAnalysis() {
        const fitPreference = document.querySelector('input[name="fitPreference"]:checked').value;
        const selectedSize = document.getElementById('sizeSelect').value;
        
        if (!selectedSize) {
            this.showNotification('Please select a clothing size', 'error');
            return;
        }

        if (Object.keys(this.measurements).length === 0) {
            this.showNotification('Please enter your measurements first', 'error');
            return;
        }

        // Show loading
        document.getElementById('analysisLoading').style.display = 'block';
        document.getElementById('analysisResults').style.display = 'none';
        document.getElementById('restartAnalysis').style.display = 'none';

        try {
            // Get current tab to analyze
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            
            // Send message to content script to extract clothing data
            const clothingData = await chrome.tabs.sendMessage(tab.id, { 
                action: 'extractClothingData',
                size: selectedSize
            });

            // Perform fit analysis
            const analysisResult = await this.performFitAnalysis({
                userMeasurements: this.measurements,
                fitPreference: fitPreference,
                clothingSize: selectedSize,
                clothingData: clothingData || this.getDefaultClothingData(selectedSize)
            });

            // Display results
            this.displayAnalysisResults(analysisResult);
            
        } catch (error) {
            console.error('Analysis error:', error);
            // Use fallback analysis with default data
            const analysisResult = await this.performFitAnalysis({
                userMeasurements: this.measurements,
                fitPreference: fitPreference,
                clothingSize: selectedSize,
                clothingData: this.getDefaultClothingData(selectedSize)
            });
            
            this.displayAnalysisResults(analysisResult);
        }

        // Hide loading
        document.getElementById('analysisLoading').style.display = 'none';
    }

    async performFitAnalysis(data) {
        // Simulate AI analysis (replace with actual LLM call)
        const { userMeasurements, fitPreference, clothingSize, clothingData } = data;
        
        return new Promise((resolve) => {
            setTimeout(() => {
                // Mock analysis logic
                const fitScore = this.calculateFitScore(userMeasurements, clothingData, fitPreference);
                
                let result;
                if (fitScore >= 0.8) {
                    result = {
                        fits: true,
                        message: `This ${clothingSize} size item should fit you well. The ${fitPreference} fit preference aligns with the garment's measurements, and the ${clothingData.material} material provides good comfort.`,
                        confidence: 'high'
                    };
                } else if (fitScore >= 0.6) {
                    result = {
                        fits: true,
                        message: `The ${clothingSize} size should fit you adequately. The ${fitPreference} fit works well with your measurements, though the ${clothingData.material} material may affect the overall comfort slightly.`,
                        confidence: 'medium'
                    };
                } else {
                    result = {
                        fits: false,
                        message: `This ${clothingSize} size may not fit you optimally. Your ${fitPreference} fit preference doesn't align well with the garment's measurements, and the ${clothingData.material} material may not provide the desired comfort.`,
                        confidence: 'medium'
                    };
                }
                
                resolve(result);
            }, 2000);
        });
    }

    calculateFitScore(userMeasurements, clothingData, fitPreference) {
        // Simplified fit calculation (replace with sophisticated algorithm)
        let score = 0.7; // Base score
        
        // Adjust based on fit preference
        if (fitPreference === 'adjusted') score += 0.1;
        if (fitPreference === 'loose') score -= 0.1;
        
        // Add some randomness for demo
        score += (Math.random() - 0.5) * 0.3;
        
        return Math.max(0, Math.min(1, score));
    }

    getDefaultClothingData(size) {
        // Default clothing data for demo purposes
        const sizeData = {
            'XXS': { bust: 30, waist: 22, hip: 32, material: 'cotton blend' },
            'XS': { bust: 32, waist: 24, hip: 34, material: 'cotton blend' },
            'S': { bust: 34, waist: 26, hip: 36, material: 'cotton blend' },
            'M': { bust: 36, waist: 28, hip: 38, material: 'cotton blend' },
            'L': { bust: 38, waist: 30, hip: 40, material: 'cotton blend' },
            'XL': { bust: 40, waist: 32, hip: 42, material: 'cotton blend' },
            'XXL': { bust: 42, waist: 34, hip: 44, material: 'cotton blend' },
            'XXXL': { bust: 44, waist: 36, hip: 46, material: 'cotton blend' }
        };
        
        return sizeData[size] || { bust: 36, waist: 28, hip: 38, material: 'cotton blend' };
    }

    displayAnalysisResults(result) {
        const output = document.getElementById('analysisOutput');
        const resultsDiv = document.getElementById('analysisResults');
        
        output.innerHTML = `
            <div class="result-header ${result.fits ? 'success' : 'warning'}">
                <strong>${result.fits ? '✅ Good Fit!' : '⚠️ May Not Fit Well'}</strong>
            </div>
            <p>${result.message}</p>
            <div class="confidence">Confidence: ${result.confidence}</div>
        `;
        
        resultsDiv.style.display = 'block';
        document.getElementById('restartAnalysis').style.display = 'inline-block';
        
        // Add result styles
        if (!document.querySelector('#result-styles')) {
            const style = document.createElement('style');
            style.id = 'result-styles';
            style.textContent = `
                .result-header.success { color: #48bb78; }
                .result-header.warning { color: #ed8936; }
                .confidence { 
                    font-size: 12px; 
                    color: #64748b; 
                    margin-top: 8px; 
                    font-style: italic; 
                }
            `;
            document.head.appendChild(style);
        }
    }

    restartAnalysis() {
        document.getElementById('sizeSelect').value = '';
        document.getElementById('analysisResults').style.display = 'none';
        document.getElementById('restartAnalysis').style.display = 'none';
        document.getElementById('startAnalysis').disabled = true;
        
        // Reset fit preference to adjusted
        document.querySelector('input[name="fitPreference"][value="adjusted"]').checked = true;
    }

    // Settings Methods
    async saveSettings() {
        try {
            const settings = {
                name: document.getElementById('userNameInput').value,
                email: document.getElementById('userEmailInput').value,
                defaultUnit: document.getElementById('defaultUnit').value,
                notifications: document.getElementById('notificationsToggle').checked
            };
            
            await chrome.storage.local.set({ 
                userSettings: settings,
                [`settings_${this.currentUser.id}`]: settings 
            });
            
            // Update current user
            this.currentUser.name = settings.name;
            this.currentUser.email = settings.email;
            await chrome.storage.local.set({ currentUser: this.currentUser });
            
            this.updateUserInfo();
            this.showNotification('Settings saved successfully!', 'success');
        } catch (error) {
            console.error('Save settings error:', error);
            this.showNotification('Failed to save settings', 'error');
        }
    }

    async exportData() {
        try {
            const data = await chrome.storage.local.get([
                'measurements',
                'userSettings',
                'currentUser'
            ]);
            
            const exportData = {
                measurements: data.measurements,
                settings: data.userSettings,
                user: data.currentUser,
                exportDate: new Date().toISOString()
            };
            
            const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = 'smartfit-data.json';
            a.click();
            
            URL.revokeObjectURL(url);
            this.showNotification('Data exported successfully!', 'success');
        } catch (error) {
            console.error('Export error:', error);
            this.showNotification('Failed to export data', 'error');
        }
    }

    importData() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        
        input.onchange = async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            
            try {
                const text = await file.text();
                const data = JSON.parse(text);
                
                if (data.measurements) {
                    await chrome.storage.local.set({ measurements: data.measurements });
                }
                if (data.settings) {
                    await chrome.storage.local.set({ userSettings: data.settings });
                }
                
                this.showNotification('Data imported successfully!', 'success');
                await this.loadMeasurements();
                this.loadUserPreferences();
            } catch (error) {
                console.error('Import error:', error);
                this.showNotification('Failed to import data', 'error');
            }
        };
        
        input.click();
    }

    async loadUserPreferences() {
        try {
            const data = await chrome.storage.local.get(['userSettings', `settings_${this.currentUser?.id}`]);
            const settings = data[`settings_${this.currentUser?.id}`] || data.userSettings || {};
            
            if (settings.defaultUnit) {
                document.getElementById('defaultUnit').value = settings.defaultUnit;
                this.isMetric = settings.defaultUnit === 'centimeters';
                document.getElementById('unitToggle').checked = this.isMetric;
            }
            
            if (settings.notifications !== undefined) {
                document.getElementById('notificationsToggle').checked = settings.notifications;
            }
        } catch (error) {
            console.error('Load preferences error:', error);
        }
    }

    async saveUserPreferences() {
        try {
            const preferences = {
                defaultUnit: this.isMetric ? 'centimeters' : 'inches',
                notifications: document.getElementById('notificationsToggle').checked
            };
            
            await chrome.storage.local.set({ 
                userSettings: preferences,
                [`settings_${this.currentUser?.id}`]: preferences 
            });
        } catch (error) {
            console.error('Save preferences error:', error);
        }
    }

    // Modal Methods
    showModal(modalId) {
        document.getElementById(modalId).classList.add('active');
    }

    hideModal(modalId) {
        document.getElementById(modalId).classList.remove('active');
    }

    // Utility Methods
    updateUI() {
        // Update measurement inputs based on current unit
        const inputs = document.querySelectorAll('.measurement-group input');
        inputs.forEach(input => {
            input.addEventListener('input', () => {
                // Real-time validation could go here
            });
        });

        // Check if analysis is ready
        this.checkAnalysisReady();
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            background: type === 'success' ? '#48bb78' : 
                       type === 'error' ? '#f56565' : 
                       type === 'warning' ? '#ed8936' : '#4299e1',
            color: 'white',
            padding: '12px 16px',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: '500',
            zIndex: '10000',
            maxWidth: '300px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            transform: 'translateX(100%)',
            transition: 'transform 0.3s ease'
        });

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);

        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 4000);
    }
}

// Initialize the SmartFit Assistant when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new SmartFitAssistant();
});
