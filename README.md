# 🏏 Liverating - Live Cricket Rating Website

[![Live Demo](https://img.shields.io/badge/Live-Demo-brightgreen)](https://rajak73.github.io/liverating-cricket-app/)
[![GitHub](https://img.shields.io/badge/GitHub-Repository-blue)](https://github.com/rajak73/liverating-cricket-app)
[![License](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)

A front-end demo of a cricket rating platform for IPL 2025: simulated live match updates, 5-star match ratings and an analytics dashboard. Everything runs in the browser and is stored in `localStorage` — there is no backend.

> **Demo only — don't use a real password.** Accounts, passwords and ratings are stored unencrypted in your browser's `localStorage` and compared in plain text. This is fine for a portfolio demo and is not a secure login system. A real deployment needs a server with hashed passwords (e.g. bcrypt/argon2) and sessions.

## 🚀 Features

### 🔐 User Accounts (demo, client-side only)
- **Login/Registration stored in `localStorage`** (not secure — see the note above)
- **Persistent sessions in the same browser**
- **Form Validation & Error Handling**
- **User Profile Management**

### 🏏 Live Cricket Features
- **Simulated Live Match Updates** - Scores change every 3 seconds (no real match data)
- **Interactive Rating System** - 5-star rating for match performances
- **Live Match Indicators** - Visual indicators for ongoing matches
- **Match Statistics** - Detailed venue and team information

### 📊 Analytics Dashboard
- **User Statistics** - Active users, total ratings, average ratings (from local demo data)
- **Data Visualization** - Interactive cards showing engagement metrics
- **User Rating Trends** - Personal rating history and preferences
- **Live Analytics Updates** - Real-time data refresh every 3 seconds

### 🎨 Modern UI/UX
- **Responsive Design** - Mobile-first approach, works on all devices
- **Glassmorphism Design** - Modern visual effects with backdrop blur
- **Smooth Animations** - CSS transitions and hover effects
- **Dark Theme Ready** - Gradient backgrounds with excellent contrast

## 🛠️ Tech Stack

### Frontend
- **HTML5** - Semantic markup with accessibility features
- **CSS3** - Modern styling with Flexbox/Grid, animations
- **Vanilla JavaScript** - ES6+ features, modular architecture
- **LocalStorage** - Client-side data persistence

### Simulated Backend Technologies
- **WebSocket Simulation** - Real-time updates using setInterval
- **Database Simulation** - LocalStorage mimicking MongoDB operations
- **API Integration Ready** - Structured for Sportmonks Cricket API

### Development Tools
- **Git** - Version control
- **GitHub Pages** - Static site hosting
- **Live Server** - Development server
- **VS Code** - Recommended IDE

## 📱 Live Demo

🌐 **[Try Liverating Live](https://rajak73.github.io/liverating-cricket-app/)**

### Demo Credentials
You can register with any email/password or use these demo accounts:
- **Email:** `rohit@demo.com` **Password:** `demo123`
- **Email:** `virat@demo.com` **Password:** `demo123`
- **Email:** `dhoni@demo.com` **Password:** `demo123`

## 🚀 Quick Start

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Git installed on your machine
- Text editor (VS Code recommended)

### Installation & Local Hosting

1. **Clone the repository**
```bash
git clone https://github.com/rajak73/liverating-cricket-app.git
cd liverating-cricket-app
```

2. **Local Hosting Options**

#### Option 1: VS Code Live Server (Recommended)
```bash
# Install VS Code Live Server extension
# Right-click on index.html → "Open with Live Server"
# Automatically opens at: http://127.0.0.1:5500
```

#### Option 2: Python HTTP Server
```bash
# Python 3
python -m http.server 8000
# Visit: http://localhost:8000

# Python 2 (if you have older version)
python -m SimpleHTTPServer 8000
```

#### Option 3: Node.js Live Server
```bash
npm install      # installs live-server (dev dependency)
npm start        # serves the repository root at http://127.0.0.1:3000
```

#### Option 4: Direct File Opening (Basic)
```bash
# Simply double-click index.html
# Or drag index.html to browser
# Note: Some features might not work due to CORS
```

3. **Start developing**
- Edit files in your favorite code editor
- Changes reflect immediately in browser
- Use browser DevTools for debugging

## 📁 Project Structure

```
liverating-cricket-app/
├── index.html              # Main HTML file
├── css/
│   └── styles.css          # All CSS styles
├── js/
│   └── app.js              # Main JavaScript application
├── README.md               # Project documentation
├── package.json            # Node.js package configuration
├── .gitignore             # Git ignore rules
└── LICENSE                # MIT license file
```

## 🌐 Deployment Status

### GitHub Pages Setup
- **Repository:** https://github.com/rajak73/liverating-cricket-app
- **Live URL:** https://rajak73.github.io/liverating-cricket-app/
- **Pages source:** branch `main`, folder `/ (root)` (set in the repository's Settings → Pages). `index.html` must stay at the repository root.

### Local Testing Checklist
- [ ] Clone repository locally
- [ ] Open with Live Server or Python server
- [ ] Test user registration
- [ ] Test user login
- [ ] Check live match ratings
- [ ] Verify responsive design on mobile
- [ ] Test real-time updates

## 🔧 Key Functionalities

### Authentication System
```javascript
// Registration with validation
handleRegister(event) {
    // Email uniqueness check
    // Minimum length check (6 characters)
    // User saved to localStorage (plain text, demo only)
}

// Demo login
handleLogin(event) {
    // Email/password compared against localStorage
    // Current user saved to localStorage
}
```

### Real-time Updates
```javascript
// WebSocket simulation for live scores
startRealTimeUpdates() {
    setInterval(() => {
        updateLiveScores();    // Score updates every 3s
        updateAnalytics();     // Analytics refresh
    }, 3000);
}
```

### Rating System
```javascript
// Interactive star rating
rateMatch(matchId, rating) {
    // User rating validation
    // Real-time rating aggregation
    // Local storage persistence
    // UI instant feedback
}
```

## 📊 Performance Features

### Implementation Notes
- **No build step, no dependencies** - plain HTML, CSS and JavaScript
- **CSS Animations** - Hardware-accelerated transitions
- **Single timer** - one 3-second interval drives the simulated score and analytics updates

### Browser Compatibility
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## 🔮 Future Enhancements

### Backend Integration (Roadmap)
```javascript
// Replace localStorage with real backend
const API_BASE = 'https://api.liverating.com';

// Real WebSocket connection
const socket = io(API_BASE);
socket.on('scoreUpdate', (data) => {
    updateMatchDisplay(data);
});

// Sportmonks Cricket API integration
const cricketAPI = new SportmonksAPI(API_KEY);
const liveMatches = await cricketAPI.getLiveMatches();
```

### Planned Features
- [ ] **Real-time Chat** - User discussions during matches
- [ ] **Push Notifications** - Score alerts and match updates
- [ ] **Social Sharing** - Share ratings on social platforms
- [ ] **Advanced Analytics** - Detailed user behavior insights
- [ ] **PWA Support** - Offline functionality and app installation
- [ ] **Multi-language** - Hindi, Tamil, Telugu support

## 🤝 Contributing

1. **Fork the repository**
2. **Create feature branch** (`git checkout -b feature/amazing-feature`)
3. **Commit changes** (`git commit -m 'Add amazing feature'`)
4. **Push to branch** (`git push origin feature/amazing-feature`)
5. **Open Pull Request**

### Development Guidelines
- Follow ES6+ JavaScript standards
- Use semantic HTML5 elements
- Write mobile-first CSS
- Add comments for complex logic
- Test across multiple browsers

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Rajak73**
- GitHub: [@rajak73](https://github.com/rajak73)
- Repository: [liverating-cricket-app](https://github.com/rajak73/liverating-cricket-app)
- Email: Contact through GitHub

## 🙏 Acknowledgments

- **Cricket Fans** - For inspiration and feedback
- **IPL Teams** - For amazing cricket entertainment
- **Open Source Community** - For tools and resources
- **Sportmonks API** - For cricket data (planned integration)

## 📈 Stats

![GitHub stars](https://img.shields.io/github/stars/rajak73/liverating-cricket-app)
![GitHub forks](https://img.shields.io/github/forks/rajak73/liverating-cricket-app)
![GitHub issues](https://img.shields.io/github/issues/rajak73/liverating-cricket-app)

---

## 🧪 Testing Locally

### Quick Local Test Commands:
```bash
# Clone and test
git clone https://github.com/rajak73/liverating-cricket-app.git
cd liverating-cricket-app

# Start local server (choose one):
python -m http.server 8000    # Python users
live-server                   # Node.js users
# Or use VS Code Live Server extension
```

### Test Features:
1. **Registration:** Create new account with any email
2. **Login:** Use demo credentials or your new account
3. **Rating:** Click stars to rate matches
4. **Real-time:** Watch scores update automatically
5. **Responsive:** Test on mobile device or browser dev tools

**⭐ Star this repository if you found it helpful!**

Made with ❤️ for Cricket Fans by [@rajak73](https://github.com/rajak73)
