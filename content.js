// SmartFit Assistant - Content Script
class ClothingDataExtractor {
    constructor() {
        this.init();
    }

    init() {
        chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
            if (request.action === 'extractClothingData') {
                this.extractClothingData(request.size).then(data => {
                    sendResponse({ success: true, data: data });
                }).catch(error => {
                    sendResponse({ success: false, error: error.message });
                });
                return true;
            }
        });
        this.addSmartFitButton();
    }

    async extractClothingData(size) {
        const clothingData = {
            size: size,
            measurements: {},
            material: '',
            brand: '',
            productName: '',
            price: '',
            sizeGuide: '',
            extracted: false
        };

        try {
            clothingData.productName = this.extractProductName();
            clothingData.brand = this.extractBrand();
            clothingData.price = this.extractPrice();
            clothingData.material = this.extractMaterial();
            clothingData.sizeGuide = this.extractSizeGuide();
            clothingData.measurements = this.extractSizeMeasurements(size);

            if (clothingData.productName || clothingData.material || Object.keys(clothingData.measurements).length > 0) {
                clothingData.extracted = true;
            }

            return clothingData;
        } catch (error) {
            console.error('Clothing data extraction error:', error);
            return clothingData;
        }
    }

    extractProductName() {
        const selectors = ['h1[data-testid="product-title"]', 'h1.product-title', '.product-title h1', 'h1[class*="title"]', '.product-name', '[data-testid="product-name"]', 'h1'];
        for (const selector of selectors) {
            const element = document.querySelector(selector);
            if (element && this.isClothingRelated(element.textContent)) {
                return element.textContent.trim();
            }
        }
        return '';
    }

    extractBrand() {
        const selectors = ['[data-testid="brand"]', '.brand', '.product-brand', '.brand-name', '[data-testid="brand-name"]'];
        for (const selector of selectors) {
            const element = document.querySelector(selector);
            if (element) return element.textContent.trim();
        }
        return '';
    }

    extractPrice() {
        const selectors = ['[data-testid="price"]', '.price', '.product-price', '.current-price', '.sale-price'];
        for (const selector of selectors) {
            const element = document.querySelector(selector);
            if (element) {
                const priceText = element.textContent.trim();
                const priceMatch = priceText.match(/[\$£€¥]?[\d,]+\.?\d*/);
                if (priceMatch) return priceMatch[0];
            }
        }
        return '';
    }

    extractMaterial() {
        const materialKeywords = ['cotton', 'polyester', 'wool', 'silk', 'linen', 'denim', 'leather', 'spandex', 'elastane', 'rayon', 'viscose', 'nylon'];
        const textContent = document.body.textContent.toLowerCase();
        for (const material of materialKeywords) {
            if (textContent.includes(material)) return material;
        }
        return 'cotton blend';
    }

    extractSizeGuide() {
        const sizeGuideSelectors = ['.size-guide', '.size-chart', '.sizing', '.measurements', '[data-testid="size-guide"]'];
        for (const selector of sizeGuideSelectors) {
            const element = document.querySelector(selector);
            if (element) return element.textContent.trim();
        }
        return '';
    }

    extractSizeMeasurements(size) {
        const measurements = {};
        const tables = document.querySelectorAll('table');
        for (const table of tables) {
            const measurementsData = this.parseSizeTable(table, size);
            if (Object.keys(measurementsData).length > 0) {
                Object.assign(measurements, measurementsData);
            }
        }
        return measurements;
    }

    parseSizeTable(table, targetSize) {
        const measurements = {};
        const rows = table.querySelectorAll('tr');
        if (rows.length < 2) return measurements;

        const headerRow = rows[0];
        const headers = Array.from(headerRow.querySelectorAll('th, td')).map(cell => cell.textContent.trim().toLowerCase());
        
        let sizeColumnIndex = -1;
        for (let i = 0; i < headers.length; i++) {
            if (headers[i].includes(targetSize.toLowerCase())) {
                sizeColumnIndex = i;
                break;
            }
        }

        if (sizeColumnIndex === -1) return measurements;

        for (let i = 1; i < rows.length; i++) {
            const cells = rows[i].querySelectorAll('td, th');
            if (cells.length > sizeColumnIndex) {
                const measurementName = cells[0].textContent.trim().toLowerCase();
                const measurementValue = cells[sizeColumnIndex].textContent.trim();
                const numericValue = this.extractNumericValue(measurementValue);
                if (numericValue !== null) {
                    measurements[measurementName] = numericValue;
                }
            }
        }
        return measurements;
    }

    extractNumericValue(text) {
        const match = text.match(/(\d+(?:\.\d+)?)/);
        return match ? parseFloat(match[1]) : null;
    }

    isClothingRelated(text) {
        const clothingKeywords = ['shirt', 'dress', 'pants', 'jeans', 'jacket', 'coat', 'sweater', 'hoodie', 'blouse', 'skirt', 'shorts', 'top', 'bottom', 'suit'];
        const lowerText = text.toLowerCase();
        return clothingKeywords.some(keyword => lowerText.includes(keyword));
    }

    addSmartFitButton() {
        if (!this.isClothingPage()) return;
        if (document.getElementById('smartfit-button')) return;

        const button = document.createElement('div');
        button.id = 'smartfit-button';
        button.innerHTML = '<div class="smartfit-button-content"><span class="smartfit-icon">🎯</span><span class="smartfit-text">SmartFit</span></div>';

        const styles = `#smartfit-button { position: fixed; bottom: 20px; right: 20px; width: 60px; height: 60px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 50%; cursor: pointer; z-index: 10000; box-shadow: 0 4px 20px rgba(102, 126, 234, 0.3); transition: all 0.3s ease; display: flex; align-items: center; justify-content: center; } #smartfit-button:hover { transform: scale(1.1); box-shadow: 0 6px 25px rgba(102, 126, 234, 0.4); } .smartfit-button-content { display: flex; flex-direction: column; align-items: center; color: white; font-size: 10px; font-weight: 600; text-align: center; } .smartfit-icon { font-size: 20px; margin-bottom: 2px; } .smartfit-text { font-size: 8px; line-height: 1; }`;

        const styleSheet = document.createElement('style');
        styleSheet.textContent = styles;
        document.head.appendChild(styleSheet);

        button.addEventListener('click', () => {
            chrome.runtime.sendMessage({ action: 'openSmartFit' });
        });

        document.body.appendChild(button);
    }

    isClothingPage() {
        const url = window.location.href.toLowerCase();
        const title = document.title.toLowerCase();
        const clothingKeywords = ['clothing', 'fashion', 'apparel', 'wear', 'dress', 'shirt', 'pants', 'jeans', 'jacket', 'shop', 'store'];
        
        const urlMatch = clothingKeywords.some(keyword => url.includes(keyword));
        const titleMatch = clothingKeywords.some(keyword => title.includes(keyword));
        
        return urlMatch || titleMatch;
    }
}

new ClothingDataExtractor();
