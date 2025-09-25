// SmartFit Assistant - Background Script
class SmartFitBackground {
    constructor() {
        this.init();
    }

    init() {
        chrome.runtime.onInstalled.addListener((details) => {
            this.handleInstallation(details);
        });

        chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
            this.handleMessage(request, sender, sendResponse);
            return true;
        });

        chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
            this.handleTabUpdate(tabId, changeInfo, tab);
        });

        this.setupPeriodicTasks();
    }

    handleInstallation(details) {
        if (details.reason === 'install') {
            this.initializeExtension();
        } else if (details.reason === 'update') {
            this.handleUpdate(details.previousVersion);
        }
    }

    async initializeExtension() {
        try {
            const defaultSettings = {
                notifications: true,
                defaultUnit: 'inches',
                theme: 'light'
            };

            await chrome.storage.local.set({
                userSettings: defaultSettings,
                extensionInstalled: Date.now()
            });

            this.showNotification(
                'SmartFit Assistant',
                'Welcome! Click the extension icon to get started with your fit analysis.'
            );

            console.log('SmartFit Assistant initialized successfully');
        } catch (error) {
            console.error('Initialization error:', error);
        }
    }

    handleUpdate(previousVersion) {
        console.log(`SmartFit Assistant updated from ${previousVersion}`);
        this.migrateData(previousVersion);
    }

    async migrateData(previousVersion) {
        try {
            console.log('Data migration completed');
        } catch (error) {
            console.error('Data migration error:', error);
        }
    }

    async handleMessage(request, sender, sendResponse) {
        try {
            switch (request.action) {
                case 'openSmartFit':
                    await this.openSmartFitPopup();
                    sendResponse({ success: true });
                    break;

                case 'analyzeFit':
                    const analysisResult = await this.performFitAnalysis(request.data);
                    sendResponse({ success: true, result: analysisResult });
                    break;

                case 'saveAnalysis':
                    await this.saveAnalysisHistory(request.data);
                    sendResponse({ success: true });
                    break;

                case 'getAnalysisHistory':
                    const history = await this.getAnalysisHistory();
                    sendResponse({ success: true, history: history });
                    break;

                case 'syncData':
                    await this.syncUserData();
                    sendResponse({ success: true });
                    break;

                default:
                    sendResponse({ success: false, error: 'Unknown action' });
            }
        } catch (error) {
            console.error('Message handling error:', error);
            sendResponse({ success: false, error: error.message });
        }
    }

    async openSmartFitPopup() {
        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            if (tab) {
                chrome.action.openPopup();
            }
        } catch (error) {
            console.error('Error opening SmartFit popup:', error);
        }
    }

    async performFitAnalysis(data) {
        try {
            const result = await this.mockFitAnalysis(data);
            return result;
        } catch (error) {
            console.error('Fit analysis error:', error);
            throw error;
        }
    }

    async mockFitAnalysis(data) {
        await new Promise(resolve => setTimeout(resolve, 1500));

        const { userMeasurements, fitPreference, clothingSize, clothingData } = data;
        const fitScore = this.calculateAdvancedFitScore(userMeasurements, clothingData, fitPreference);
        
        let result;
        if (fitScore >= 0.85) {
            result = {
                fits: true,
                confidence: 'high',
                score: fitScore,
                message: this.generateFitMessage(fitScore, fitPreference, clothingSize, clothingData, true),
                recommendations: this.generateRecommendations(fitScore, clothingData)
            };
        } else if (fitScore >= 0.65) {
            result = {
                fits: true,
                confidence: 'medium',
                score: fitScore,
                message: this.generateFitMessage(fitScore, fitPreference, clothingSize, clothingData, true),
                recommendations: this.generateRecommendations(fitScore, clothingData)
            };
        } else {
            result = {
                fits: false,
                confidence: 'medium',
                score: fitScore,
                message: this.generateFitMessage(fitScore, fitPreference, clothingSize, clothingData, false),
                recommendations: this.generateRecommendations(fitScore, clothingData)
            };
        }

        return result;
    }

    calculateAdvancedFitScore(userMeasurements, clothingData, fitPreference) {
        let score = 0.7;
        
        const measurementFields = ['bust', 'waist', 'hip', 'shoulder'];
        let measurementScore = 0;
        let validMeasurements = 0;

        measurementFields.forEach(field => {
            if (userMeasurements[field] && clothingData.measurements[field]) {
                const userValue = userMeasurements[field];
                const clothingValue = clothingData.measurements[field];
                const tolerance = this.getToleranceForField(field, fitPreference);
                
                const difference = Math.abs(userValue - clothingValue);
                const fieldScore = Math.max(0, 1 - (difference / tolerance));
                measurementScore += fieldScore;
                validMeasurements++;
            }
        });

        if (validMeasurements > 0) {
            measurementScore = measurementScore / validMeasurements;
            score = (score + measurementScore) / 2;
        }

        const fitAdjustment = this.getFitPreferenceAdjustment(fitPreference);
        score += fitAdjustment;

        const materialScore = this.getMaterialComfortScore(clothingData.material);
        score = (score + materialScore) / 2;

        const variation = (Math.random() - 0.5) * 0.1;
        score += variation;

        return Math.max(0, Math.min(1, score));
    }

    getToleranceForField(field, fitPreference) {
        const baseTolerance = {
            'bust': 2.0,
            'waist': 1.5,
            'hip': 2.0,
            'shoulder': 1.0
        };

        const tolerance = baseTolerance[field] || 2.0;
        
        switch (fitPreference) {
            case 'loose':
                return tolerance * 1.5;
            case 'adjusted':
                return tolerance * 0.8;
            case 'regular':
            default:
                return tolerance;
        }
    }

    getFitPreferenceAdjustment(fitPreference) {
        switch (fitPreference) {
            case 'adjusted':
                return 0.1;
            case 'regular':
                return 0.0;
            case 'loose':
                return -0.05;
            default:
                return 0.0;
        }
    }

    getMaterialComfortScore(material) {
        const materialScores = {
            'cotton': 0.9,
            'cotton blend': 0.8,
            'polyester': 0.6,
            'wool': 0.7,
            'silk': 0.8,
            'linen': 0.7,
            'denim': 0.6,
            'spandex': 0.8,
            'elastane': 0.8
        };

        const lowerMaterial = material.toLowerCase();
        for (const [key, score] of Object.entries(materialScores)) {
            if (lowerMaterial.includes(key)) {
                return score;
            }
        }

        return 0.7;
    }

    generateFitMessage(score, fitPreference, size, clothingData, fits) {
        const confidence = score >= 0.8 ? 'highly' : score >= 0.65 ? 'likely' : 'may not';
        const fitDescription = fits ? 'should fit you well' : 'may not fit optimally';
        
        let message = `This ${size} size item ${confidence} ${fitDescription}. `;
        
        message += `Your ${fitPreference} fit preference `;
        if (fits) {
            message += `works well with the garment's measurements, `;
        } else {
            message += `doesn't align well with the garment's measurements, `;
        }
        
        message += `and the ${clothingData.material} material `;
        if (fits) {
            message += `provides good comfort and durability.`;
        } else {
            message += `may affect the overall fit and comfort.`;
        }

        return message;
    }

    generateRecommendations(score, clothingData) {
        const recommendations = [];

        if (score >= 0.8) {
            recommendations.push('This item should fit you perfectly!');
            recommendations.push('Consider ordering this size.');
        } else if (score >= 0.65) {
            recommendations.push('This size should work well for you.');
            recommendations.push('Consider trying it on if possible.');
        } else {
            recommendations.push('You might want to try a different size.');
            recommendations.push('Check the size guide for alternative options.');
        }

        const material = clothingData.material.toLowerCase();
        if (material.includes('cotton')) {
            recommendations.push('Cotton tends to shrink slightly after washing.');
        }
        if (material.includes('stretch') || material.includes('spandex')) {
            recommendations.push('This item has stretch, so it may fit more forgivingly.');
        }

        return recommendations;
    }

    async saveAnalysisHistory(data) {
        try {
            const historyData = {
                ...data,
                timestamp: Date.now(),
                id: 'analysis_' + Date.now()
            };

            const existingHistory = await chrome.storage.local.get(['analysisHistory']);
            const history = existingHistory.analysisHistory || [];
            
            history.unshift(historyData);
            const trimmedHistory = history.slice(0, 50);
            
            await chrome.storage.local.set({ analysisHistory: trimmedHistory });
        } catch (error) {
            console.error('Save analysis history error:', error);
        }
    }

    async getAnalysisHistory() {
        try {
            const data = await chrome.storage.local.get(['analysisHistory']);
            return data.analysisHistory || [];
        } catch (error) {
            console.error('Get analysis history error:', error);
            return [];
        }
    }

    async syncUserData() {
        try {
            console.log('User data sync requested');
            await new Promise(resolve => setTimeout(resolve, 1000));
            return { success: true };
        } catch (error) {
            console.error('Data sync error:', error);
            throw error;
        }
    }

    handleTabUpdate(tabId, changeInfo, tab) {
        if (changeInfo.status === 'complete' && tab.url) {
            this.checkClothingWebsite(tab);
        }
    }

    async checkClothingWebsite(tab) {
        try {
            const clothingKeywords = [
                'clothing', 'fashion', 'apparel', 'wear', 'dress', 'shirt',
                'shop', 'store', 'boutique', 'outfit', 'style'
            ];

            const url = tab.url.toLowerCase();
            const title = tab.title.toLowerCase();
            
            const isClothingSite = clothingKeywords.some(keyword => 
                url.includes(keyword) || title.includes(keyword)
            );

            if (isClothingSite) {
                await chrome.storage.local.set({
                    currentClothingSite: {
                        url: tab.url,
                        title: tab.title,
                        timestamp: Date.now()
                    }
                });

                this.updateBadge(tab.id, true);
            } else {
                this.updateBadge(tab.id, false);
            }
        } catch (error) {
            console.error('Clothing website check error:', error);
        }
    }

    async updateBadge(tabId, isClothingSite) {
        try {
            if (isClothingSite) {
                chrome.action.setBadgeText({
                    text: 'SF',
                    tabId: tabId
                });
                chrome.action.setBadgeBackgroundColor({
                    color: '#667eea',
                    tabId: tabId
                });
            } else {
                chrome.action.setBadgeText({
                    text: '',
                    tabId: tabId
                });
            }
        } catch (error) {
            console.error('Badge update error:', error);
        }
    }

    setupPeriodicTasks() {
        setInterval(() => {
            this.cleanupOldData();
        }, 60 * 60 * 1000);

        setInterval(() => {
            this.syncUserData();
        }, 30 * 60 * 1000);
    }

    async cleanupOldData() {
        try {
            const data = await chrome.storage.local.get(['analysisHistory']);
            const history = data.analysisHistory || [];
            
            const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
            const filteredHistory = history.filter(analysis => 
                analysis.timestamp > thirtyDaysAgo
            );
            
            if (filteredHistory.length !== history.length) {
                await chrome.storage.local.set({ analysisHistory: filteredHistory });
                console.log('Cleaned up old analysis data');
            }
        } catch (error) {
            console.error('Data cleanup error:', error);
        }
    }

    showNotification(title, message) {
        chrome.notifications.create({
            type: 'basic',
            iconUrl: 'icons/icon48.png',
            title: title,
            message: message
        });
    }
}

new SmartFitBackground();
