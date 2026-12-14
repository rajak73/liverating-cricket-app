// Liverating Cricket App - Main JavaScript File
// Author: Raja Kumar
// Description: Live Cricket Rating System with Real-time Updates

class LiveratingApp {
    constructor() {
        this.users = JSON.parse(localStorage.getItem('liverating_users') || '[]');
        this.currentUser = JSON.parse(localStorage.getItem('liverating_current_user') || 'null');
        this.matchRatings = JSON.parse(localStorage.getItem('match_ratings') || '{}');
        this.updateInterval = null;
        
        // Sample IPL matches data (In production, this would come from Sportmonks API)
        this.sampleMatches = [
            {
                id: 1,
                team1: "Mumbai Indians",
                team2: "Chennai Super Kings",
                score1: "165/7 (20)",
                score2: "142/8 (18.2)",
                status: "LIVE",
                currentRating: 4.3,
                venue: "Wankhede Stadium, Mumbai",
                lastUpdate: Date.now()
            },
            {
                id: 2,
                team1: "Royal Challengers Bangalore",
                team2: "Kolkata Knight Riders",
                score1: "198/4 (20)",
                score2: "156/6 (16.4)",
                status: "LIVE",
                currentRating: 4.7,
                venue: "M. Chinnaswamy Stadium, Bangalore",
                lastUpdate: Date.now()
            },
            {
                id: 3,
                team1: "Delhi Capitals",
                team2: "Rajasthan Royals",
                score1: "189/5 (20)",
                score2: "143/9 (20)",
                status: "COMPLETED",
                currentRating: 4.1,
                venue: "Arun Jaitley Stadium, Delhi",
                lastUpdate: Date.now()
            }
        ];
        
        this.init();
    }
    
    init() {
        console.log('🏏 Liverating App Initialized');
        this.checkAuth();
        if (this.currentUser) {
            this.showDashboard();
            this.loadMatches();
            this.startRealTimeUpdates();
        }
        this.bindEvents();
    }
    
    bindEvents() {
        // Add any global event listeners here
        window.addEventListener('beforeunload', () => {
            this.stopRealTimeUpdates();
        });
    }
    
    // Authentication Methods
    switchTab(tab) {
        document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
        
        event.target.classList.add('active');
        document.getElementById(tab + 'Form').classList.add('active');
    }
    
    handleRegister(event) {
        event.preventDefault();
        
        const name = document.getElementById('registerName').value.trim();
        const email = document.getElementById('registerEmail').value.trim();
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        
        // Validation
        if (password !== confirmPassword) {
            this.showNotification('Passwords do not match!', 'error');
            return;
        }
        
        if (password.length < 6) {
            this.showNotification('Password must be at least 6 characters!', 'error');
            return;
        }
        
        if (this.users.find(user => user.email === email)) {
            this.showNotification('Email already registered!', 'error');
            return;
        }
        
        // Create new user
        const newUser = {
            id: Date.now(),
            name,
            email,
            password, // In production, hash this password with bcrypt
            joinDate: new Date().toISOString(),
            totalRatings: 0,
            averageRating: 0
        };
        
        this.users.push(newUser);
        localStorage.setItem('liverating_users', JSON.stringify(this.users));
        
        this.showNotification('Registration successful! Please login.', 'success');
        this.switchTab('login');
        
        // Clear form
        document.getElementById('registerForm').reset();
    }
    
    handleLogin(event) {
        event.preventDefault();
        
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;
        
        const user = this.users.find(u => u.email === email && u.password === password);
        
        if (user) {
            this.currentUser = user;
            localStorage.setItem('liverating_current_user', JSON.stringify(user));
            this.showNotification('Login successful!', 'success');
            this.showDashboard();
            this.loadMatches();
            this.startRealTimeUpdates();
            
            // Clear form
            document.getElementById('loginForm').reset();
        } else {
            this.showNotification('Invalid credentials!', 'error');
        }
    }
    
    handleLogout() {
        this.currentUser = null;
        localStorage.removeItem('liverating_current_user');
        this.stopRealTimeUpdates();
        this.showNotification('Logged out successfully!', 'success');
        this.showAuth();
    }
    
    checkAuth() {
        return this.currentUser !== null;
    }
    
    showAuth() {
        document.getElementById('authSection').style.display = 'block';
        document.getElementById('dashboard').classList.remove('active');
    }
    
    showDashboard() {
        document.getElementById('authSection').style.display = 'none';
        document.getElementById('dashboard').classList.add('active');
        document.getElementById('welcomeText').textContent = `Welcome back, ${this.currentUser.name}!`;
    }
    
    // Match Management Methods
    loadMatches() {
        const matchesContainer = document.getElementById('liveMatches');
        matchesContainer.innerHTML = '';
        
        if (this.sampleMatches.length === 0) {
            matchesContainer.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 40px;">
                    <h3>No live matches at the moment</h3>
                    <p>Check back later for live IPL matches!</p>
                </div>
            `;
            return;
        }
        
        this.sampleMatches.forEach(match => {
            const matchCard = this.createMatchCard(match);
            matchesContainer.appendChild(matchCard);
        });
        
        console.log(`📊 Loaded ${this.sampleMatches.length} matches`);
    }
    
    createMatchCard(match) {
        const card = document.createElement('div');
        card.className = 'match-card';
        card.setAttribute('data-match-id', match.id);
        
        // Get user's previous rating for this match
        const userRating = this.getUserRating(match.id);
        const totalVotes = this.getTotalVotes(match.id);
        
        card.innerHTML = `
            <div class="match-header">
                <div class="teams">${match.team1} vs ${match.team2}</div>
                ${match.status === 'LIVE' ? '<div class="live-indicator">🔴 LIVE</div>' : '<div class="completed-indicator">✅ COMPLETED</div>'}
            </div>
            <div class="venue">📍 ${match.venue}</div>
            <div class="score">
                <strong>${match.team1}:</strong> ${match.score1}<br>
                <strong>${match.team2}:</strong> ${match.score2}
            </div>
            <div class="rating-section">
                <div class="rating-label">Rate this match performance:</div>
                <div class="star-rating" data-match-id="${match.id}">
                    ${[1,2,3,4,5].map(star => 
                        `<span class="star ${userRating >= star ? 'active' : ''}" data-rating="${star}">★</span>`
                    ).join('')}
                </div>
                <div class="current-rating">
                    Current Rating: <strong>${match.currentRating}/5</strong> 
                    (${totalVotes} votes)
                    ${userRating ? `<br><small>Your rating: ${userRating} stars</small>` : ''}
                </div>
            </div>
            <div class="match-time">
                <small>Last updated: ${new Date(match.lastUpdate).toLocaleTimeString()}</small>
            </div>
        `;
        
        // Add rating functionality
        this.bindStarRating(card, match.id);
        
        return card;
    }
    
    bindStarRating(card, matchId) {
        const stars = card.querySelectorAll('.star');
        stars.forEach(star => {
            star.addEventListener('click', () => {
                const rating = parseInt(star.dataset.rating);
                this.rateMatch(matchId, rating);
            });
            
            star.addEventListener('mouseenter', () => {
                this.highlightStars(stars, parseInt(star.dataset.rating));
            });
            
            star.addEventListener('mouseleave', () => {
                this.resetStars(stars, this.getUserRating(matchId));
            });
        });
    }
    
    rateMatch(matchId, rating) {
        if (!this.matchRatings[matchId]) {
            this.matchRatings[matchId] = [];
        }
        
        // Remove previous rating from this user
        this.matchRatings[matchId] = this.matchRatings[matchId].filter(r => r.userId !== this.currentUser.id);
        
        // Add new rating
        this.matchRatings[matchId].push({
            userId: this.currentUser.id,
            rating: rating,
            timestamp: Date.now(),
            userName: this.currentUser.name
        });
        
        localStorage.setItem('match_ratings', JSON.stringify(this.matchRatings));
        this.showNotification(`Rated ${rating} star${rating > 1 ? 's' : ''}! 🌟`, 'success');
        
        // Update match rating
        this.updateMatchRating(matchId);
        
        // Refresh the specific match card
        this.refreshMatchCard(matchId);
        
        // Update user stats
        this.updateUserStats();
    }
    
    getUserRating(matchId) {
        if (!this.matchRatings[matchId]) return 0;
        const userRating = this.matchRatings[matchId].find(r => r.userId === this.currentUser.id);
        return userRating ? userRating.rating : 0;
    }
    
    getTotalVotes(matchId) {
        if (!this.matchRatings[matchId]) return Math.floor(Math.random() * 500) + 100;
        return this.matchRatings[matchId].length + Math.floor(Math.random() * 500) + 100;
    }
    
    updateMatchRating(matchId) {
        const match = this.sampleMatches.find(m => m.id === matchId);
        if (match && this.matchRatings[matchId]) {
            const ratings = this.matchRatings[matchId].map(r => r.rating);
            const avgRating = ratings.reduce((sum, r) => sum + r, 0) / ratings.length;
            match.currentRating = avgRating.toFixed(1);
        }
    }
    
    refreshMatchCard(matchId) {
        const existingCard = document.querySelector(`[data-match-id="${matchId}"]`);
        const match = this.sampleMatches.find(m => m.id === matchId);
        
        if (existingCard && match) {
            const newCard = this.createMatchCard(match);
            existingCard.replaceWith(newCard);
        }
    }
    
    highlightStars(stars, rating) {
        stars.forEach((star, index) => {
            if (index < rating) {
                star.classList.add('active');
            } else {
                star.classList.remove('active');
            }
        });
    }
    
    resetStars(stars, userRating = 0) {
        stars.forEach((star, index) => {
            if (index < userRating) {
                star.classList.add('active');
            } else {
                star.classList.remove('active');
            }
        });
    }
    
    // Real-time Updates (WebSocket simulation)
    startRealTimeUpdates() {
        console.log('🚀 Starting real-time updates...');
        this.updateInterval = setInterval(() => {
            this.updateLiveScores();
            this.updateAnalytics();
        }, 3000); // Update every 3 seconds for demo purposes
    }
    
    stopRealTimeUpdates() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
            this.updateInterval = null;
            console.log('⏹️ Stopped real-time updates');
        }
    }
    
    updateLiveScores() {
        let hasUpdates = false;
        
        this.sampleMatches.forEach(match => {
            if (match.status === 'LIVE' && Math.random() > 0.7) {
                // Simulate score update
                const team = Math.random() > 0.5 ? 'team1' : 'team2';
                const scoreKey = team === 'team1' ? 'score1' : 'score2';
                const currentScore = parseInt(match[scoreKey].split('/')[0]);
                const runs = Math.floor(Math.random() * 6) + 1;
                const newScore = currentScore + runs;
                
                // Update score
                match[scoreKey] = match[scoreKey].replace(/^\d+/, newScore);
                match.lastUpdate = Date.now();
                
                hasUpdates = true;
                
                // Show notification for boundaries
                if (runs === 4) {
                    this.showNotification(`🏏 FOUR! ${match.team1} vs ${match.team2}`, 'success');
                } else if (runs === 6) {
                    this.showNotification(`🚀 SIX! ${match.team1} vs ${match.team2}`, 'success');
                }
                
                console.log(`📊 Score update: ${match.team1} vs ${match.team2}`);
            }
        });
        
        // Reload matches if there were updates
        if (hasUpdates && this.currentUser) {
            this.loadMatches();
        }
    }
    
    updateAnalytics() {
        // Calculate real analytics from stored data
        const totalRatings = Object.values(this.matchRatings).reduce((sum, ratings) => sum + ratings.length, 0);
        const activeUsers = this.users.length;
        
        // Calculate average rating
        let allRatings = [];
        Object.values(this.matchRatings).forEach(matchRatings => {
            allRatings = allRatings.concat(matchRatings.map(r => r.rating));
        });
        const avgRating = allRatings.length > 0 ? 
            (allRatings.reduce((sum, r) => sum + r, 0) / allRatings.length).toFixed(1) : 4.2;
        
        const liveMatchesCount = this.sampleMatches.filter(m => m.status === 'LIVE').length;
        
        // Update UI with some randomization for demo effect
        document.getElementById('totalRatings').textContent = totalRatings + Math.floor(Math.random() * 10);
        document.getElementById('activeUsers').textContent = activeUsers + Math.floor(Math.random() * 20);
        document.getElementById('avgRating').textContent = avgRating;
        document.getElementById('liveMatchesCount').textContent = liveMatchesCount;
    }
    
    updateUserStats() {
        // Update current user's statistics
        const userRatings = [];
        Object.values(this.matchRatings).forEach(matchRatings => {
            const userRating = matchRatings.find(r => r.userId === this.currentUser.id);
            if (userRating) userRatings.push(userRating.rating);
        });
        
        this.currentUser.totalRatings = userRatings.length;
        this.currentUser.averageRating = userRatings.length > 0 ? 
            (userRatings.reduce((sum, r) => sum + r, 0) / userRatings.length).toFixed(1) : 0;
        
        // Update in localStorage
        const userIndex = this.users.findIndex(u => u.id === this.currentUser.id);
        if (userIndex !== -1) {
            this.users[userIndex] = this.currentUser;
            localStorage.setItem('liverating_users', JSON.stringify(this.users));
            localStorage.setItem('liverating_current_user', JSON.stringify(this.currentUser));
        }
    }
    
    // Utility Methods
    showNotification(message, type) {
        const notification = document.getElementById('notification');
        notification.textContent = message;
        notification.className = `notification ${type}`;
        notification.classList.add('show');
        
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }
    
    // Add some demo data for better presentation
    addDemoData() {
        if (this.users.length === 0) {
            const demoUsers = [
                { id: 1, name: "Rohit Sharma Fan", email: "rohit@demo.com", password: "demo123" },
                { id: 2, name: "Virat Kohli Fan", email: "virat@demo.com", password: "demo123" },
                { id: 3, name: "MS Dhoni Fan", email: "dhoni@demo.com", password: "demo123" }
            ];
            
            this.users = [...this.users, ...demoUsers];
            localStorage.setItem('liverating_users', JSON.stringify(this.users));
        }
        
        // Add some demo ratings
        if (Object.keys(this.matchRatings).length === 0) {
            this.matchRatings = {
                1: [
                    { userId: 1, rating: 5, timestamp: Date.now() - 10000 },
                    { userId: 2, rating: 4, timestamp: Date.now() - 5000 }
                ],
                2: [
                    { userId: 1, rating: 4, timestamp: Date.now() - 8000 },
                    { userId: 3, rating: 5, timestamp: Date.now() - 3000 }
                ]
            };
            localStorage.setItem('match_ratings', JSON.stringify(this.matchRatings));
        }
    }
}

// Global functions for HTML event handlers
function switchTab(tab) {
    app.switchTab(tab);
}

function handleRegister(event) {
    app.handleRegister(event);
}

function handleLogin(event) {
    app.handleLogin(event);
}

function handleLogout() {
    app.handleLogout();
}

// Initialize the application
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new LiveratingApp();
    app.addDemoData(); // Add demo data for presentation
});

// Service Worker for PWA (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => console.log('SW registered'))
            .catch(registrationError => console.log('SW registration failed'));
    });
}
