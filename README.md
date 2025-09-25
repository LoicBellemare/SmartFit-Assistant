# 🎯 SmartFit Assistant

A Chrome extension that uses AI to analyze clothing fit based on your body measurements and preferences.

## Features

### 🔐 User Authentication
- Sign up/Sign in with email and password
- Social authentication with Google and Facebook
- Secure user data storage

### 📏 Body Measurements
- Comprehensive measurement input (11 key measurements)
- Unit toggle between inches and centimeters
- Interactive measurement guide with clear instructions
- Save and load measurements

### 🔍 Smart Fit Analysis
- Three fit preferences: Adjusted, Regular, and Loose
- Size selection (XXS to XXXL)
- AI-powered fit analysis using LLM integration
- Real-time analysis results with confidence levels
- Material and fit compatibility assessment

### 🌐 Website Integration
- Automatic detection of clothing websites
- Content script for extracting product information
- Size guide parsing and material detection
- SmartFit button overlay on clothing pages

### ⚙️ Advanced Settings
- Comprehensive options page
- Data export/import functionality
- Privacy and security controls
- Usage statistics and analytics

## Installation

### From Source
1. Clone this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode"
4. Click "Load unpacked" and select the ClothingApp folder
5. The SmartFit Assistant icon will appear in your browser toolbar

### Development Setup
1. Make changes to the source code
2. Go to `chrome://extensions/`
3. Click the refresh icon on the SmartFit Assistant extension
4. Test your changes

## Usage

1. **Setup**: Click the SmartFit Assistant icon and create an account
2. **Measurements**: Enter your body measurements in the Measurements tab
3. **Analysis**: Go to any clothing website and select your fit preference and size
4. **Results**: Get instant AI-powered fit analysis with recommendations

## File Structure

```
ClothingApp/
├── manifest.json          # Extension configuration
├── popup.html             # Main popup interface
├── popup.css              # Popup styling
├── popup.js               # Popup functionality
├── content.js             # Content script for websites
├── background.js          # Background service worker
├── options.html           # Settings page
├── options.js             # Settings functionality
├── icons/                 # Extension icons
└── README.md              # This file
```

## Technical Details

### Permissions
- `storage`: For saving user data locally
- `activeTab`: For interacting with current tab
- `notifications`: For user notifications
- `identity`: For authentication
- `cookies`: For session management
- `host_permissions`: For accessing clothing websites

### Data Storage
- User measurements and preferences stored locally
- Analysis history with timestamps
- Settings and configuration data
- Export/import functionality for data portability

### AI Integration
- Mock LLM integration for fit analysis
- Extensible architecture for real API integration
- Confidence scoring and recommendation system

## Development

### Adding New Features
1. Update `manifest.json` if new permissions are needed
2. Modify the appropriate JavaScript files
3. Update CSS for styling changes
4. Test in Chrome extension environment

### API Integration
To integrate with a real LLM API:
1. Update the `performFitAnalysis` method in `background.js`
2. Add your API endpoint in settings
3. Implement proper error handling and rate limiting

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please open an issue in the GitHub repository.

---

**SmartFit Assistant** - Making online clothing shopping smarter, one fit at a time! 🎯
