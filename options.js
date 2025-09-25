// SmartFit Assistant - Options Page Script
class OptionsManager {
    constructor() {
        this.init();
    }

    async init() {
        await this.loadSettings();
        this.setupEventListeners();
    }

    setupEventListeners() {
        document.getElementById('saveSettings').addEventListener('click', () => {
            this.saveSettings();
        });
        document.getElementById('backToExtension').addEventListener('click', () => {
            chrome.tabs.create({ url: chrome.runtime.getURL('popup.html') });
        });
    }

    async loadSettings() {
        try {
            const data = await chrome.storage.local.get([
                'userSettings',
                'currentUser'
            ]);

            const user = data.currentUser || {};
            const settings = data.userSettings || {};

            document.getElementById('displayName').value = user.name || '';
            document.getElementById('emailAddress').value = user.email || '';
            document.getElementById('defaultUnit').value = settings.defaultUnit || 'inches';
            document.getElementById('notifications').checked = settings.notifications !== false;

            console.log('Settings loaded successfully');
        } catch (error) {
            console.error('Error loading settings:', error);
            this.showNotification('Failed to load settings', 'error');
        }
    }

    async saveSettings() {
        try {
            const settings = {
                defaultUnit: document.getElementById('defaultUnit').value,
                notifications: document.getElementById('notifications').checked,
                lastUpdated: Date.now()
            };

            const currentUser = await this.getCurrentUser();
            if (currentUser) {
                currentUser.name = document.getElementById('displayName').value;
                currentUser.email = document.getElementById('emailAddress').value;
                await chrome.storage.local.set({ currentUser });
            }

            await chrome.storage.local.set({ userSettings: settings });
            
            this.showNotification('Settings saved successfully!', 'success');
            console.log('Settings saved:', settings);
        } catch (error) {
            console.error('Error saving settings:', error);
            this.showNotification('Failed to save settings', 'error');
        }
    }

    async getCurrentUser() {
        try {
            const data = await chrome.storage.local.get(['currentUser']);
            return data.currentUser;
        } catch (error) {
            console.error('Error getting current user:', error);
            return null;
        }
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

document.addEventListener('DOMContentLoaded', () => {
    new OptionsManager();
});
