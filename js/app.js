// Liverating: simulated IPL matches you can rate with 1-5 stars.
// Everything runs in the browser; your ratings are kept in localStorage.

const TICK_MS = 3000;          // one ball per live match per tick
const INNINGS_BALLS = 120;     // 20 overs
const RESULT_TICKS = 10;       // how long a finished match stays before a new one starts
const STORAGE_KEY = 'liverating_my_ratings';

const TEAMS = [
    ['Mumbai Indians', 'Wankhede Stadium, Mumbai'],
    ['Chennai Super Kings', 'M. A. Chidambaram Stadium, Chennai'],
    ['Royal Challengers Bengaluru', 'M. Chinnaswamy Stadium, Bengaluru'],
    ['Kolkata Knight Riders', 'Eden Gardens, Kolkata'],
    ['Delhi Capitals', 'Arun Jaitley Stadium, Delhi'],
    ['Rajasthan Royals', 'Sawai Mansingh Stadium, Jaipur'],
    ['Sunrisers Hyderabad', 'Rajiv Gandhi Intl. Stadium, Hyderabad'],
    ['Punjab Kings', 'PCA Stadium, Mohali'],
    ['Gujarat Titans', 'Narendra Modi Stadium, Ahmedabad'],
    ['Lucknow Super Giants', 'Ekana Stadium, Lucknow'],
];
const VENUE = Object.fromEntries(TEAMS);

// Outcome of one delivery with its probability; averages ~7.8 an over and
// ~6 wickets an innings, which is roughly how T20 cricket goes.
const DELIVERIES = [[0, 0.33], [1, 0.37], [2, 0.08], [3, 0.01], [4, 0.11], [6, 0.05], ['W', 0.05]];

const innings = (runs = 0, wickets = 0, balls = 0) => ({ runs, wickets, balls });
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const overs = (balls) => `${Math.floor(balls / 6)}.${balls % 6}`;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

function bowl() {
    let r = Math.random();
    for (const [outcome, p] of DELIVERIES) if ((r -= p) < 0) return outcome;
    return 0;
}

// `votes` and `rating` are the other fans' demo votes; yours is added on top (see crowd()).
function match(id, home, away, played, votes = 0, rating = 0) {
    const m = { id, teams: [home, away], venue: VENUE[home], innings: played, votes, rating, result: null, shownFor: 0 };
    if (played.length === 2 && isInningsOver(m)) m.result = resultOf(m);
    return m;
}

const current = (m) => m.innings[m.innings.length - 1];
const target = (m) => (m.innings.length === 2 ? m.innings[0].runs + 1 : Infinity);

function isInningsOver(m) {
    const inn = current(m);
    return inn.balls === INNINGS_BALLS || inn.wickets === 10 || inn.runs >= target(m);
}

function resultOf({ teams, innings: [first, second] }) {
    if (second.runs > first.runs) {
        const left = INNINGS_BALLS - second.balls;
        return `${teams[1]} won by ${plural(10 - second.wickets, 'wicket')}` +
            (left ? ` with ${plural(left, 'ball')} to spare` : '');
    }
    if (second.runs < first.runs) return `${teams[0]} won by ${plural(first.runs - second.runs, 'run')}`;
    return 'Match tied';
}

// Bowls the next ball of a live match and returns what happened on it.
function playBall(m) {
    const inn = current(m);
    const outcome = bowl();
    if (outcome === 'W') inn.wickets++;
    else inn.runs += outcome;
    inn.balls++;

    if (isInningsOver(m)) {
        if (m.innings.length === 1) m.innings.push(innings());
        else m.result = resultOf(m);
    }
    return outcome;
}

class LiveratingApp {
    constructor() {
        // Older versions kept demo accounts (with plain-text passwords) here.
        ['liverating_users', 'liverating_current_user', 'match_ratings'].forEach((k) => localStorage.removeItem(k));

        this.myRatings = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        this.list = document.getElementById('liveMatches');
        this.matches = [
            match(1, 'Mumbai Indians', 'Chennai Super Kings', [innings(165, 7, 120), innings(142, 8, 110)], 312, 4.3),
            match(2, 'Royal Challengers Bengaluru', 'Kolkata Knight Riders', [innings(198, 4, 120), innings(156, 6, 100)], 489, 4.7),
            match(3, 'Sunrisers Hyderabad', 'Punjab Kings', [innings(54, 1, 38)], 37, 4.0),
            match(4, 'Delhi Capitals', 'Rajasthan Royals', [innings(189, 5, 120), innings(143, 9, 120)], 276, 4.1),
        ];

        this.bindStars();
        this.render();
        setInterval(() => this.tick(), TICK_MS);
    }

    tick() {
        this.matches.forEach((m, i) => {
            if (m.result) {
                if (++m.shownFor >= RESULT_TICKS) this.matches[i] = this.nextFixture();
                return;
            }
            const inn = current(m);
            const batting = m.teams[m.innings.length - 1];
            const outcome = playBall(m);
            if (m.result) this.notify(`🏆 ${m.result}`);
            else if (current(m) !== inn) this.notify(`Innings break: ${m.teams[1]} need ${target(m)} to win`);
            else if (outcome === 6) this.notify(`🚀 SIX! ${batting}`);
            else if (outcome === 'W') this.notify(`☝️ WICKET! ${batting} ${inn.runs}/${inn.wickets}`);
        });
        this.render();
    }

    // A new match between two teams that are not playing right now.
    nextFixture() {
        const busy = new Set(this.matches.flatMap((m) => m.teams));
        const free = TEAMS.map(([team]) => team).filter((t) => !busy.has(t));
        const pick = () => free.splice(Math.floor(Math.random() * free.length), 1)[0];
        return match(uid(), pick(), pick(), [innings()]);
    }

    render() {
        // Rebuild only the score part of each card so a star hover or focus is not lost.
        const ids = this.matches.map((m) => String(m.id));
        if (ids.join() !== [...this.list.children].map((c) => c.dataset.matchId).join()) {
            this.list.replaceChildren(...this.matches.map((m) => this.card(m)));
        }
        this.matches.forEach((m) => {
            this.list.querySelector(`[data-match-id="${m.id}"] .live-part`).innerHTML = this.scoreHtml(m);
        });
        this.renderStats();
    }

    card(m) {
        const el = document.createElement('article');
        el.className = 'match-card';
        el.dataset.matchId = m.id;
        el.innerHTML = `<div class="live-part"></div><div class="rating-section">${this.ratingHtml(m)}</div>`;
        return el;
    }

    scoreHtml(m) {
        const [first, second] = m.innings;
        const line = (team, inn) => `<strong>${team}:</strong> ${inn ? `${inn.runs}/${inn.wickets} (${overs(inn.balls)})` : 'Yet to bat'}`;
        return `
            <div class="match-header">
                <div class="teams">${m.teams[0]} vs ${m.teams[1]}</div>
                ${m.result ? '<div class="completed-indicator">✅ COMPLETED</div>' : '<div class="live-indicator">🔴 LIVE</div>'}
            </div>
            <div class="venue">📍 ${m.venue}</div>
            <div class="score">${line(m.teams[0], first)}<br>${line(m.teams[1], second)}</div>
            <div class="match-status">${this.statusText(m)}</div>`;
    }

    statusText(m) {
        if (m.result) return m.result;
        const inn = current(m);
        if (m.innings.length === 1) {
            return inn.balls ? `Run rate ${(inn.runs / inn.balls * 6).toFixed(2)}` : `${m.teams[0]} to bat first`;
        }
        const need = target(m) - inn.runs;
        const left = INNINGS_BALLS - inn.balls;
        return `${m.teams[1]} need ${plural(need, 'run')} from ${plural(left, 'ball')} · required rate ${(need / left * 6).toFixed(2)}`;
    }

    crowd(m) {
        const mine = this.myRatings[m.id] || 0;
        const votes = m.votes + (mine ? 1 : 0);
        return { mine, votes, rating: votes ? (m.rating * m.votes + mine) / votes : 0 };
    }

    ratingHtml(m) {
        const { mine, votes, rating } = this.crowd(m);
        const stars = [1, 2, 3, 4, 5].map((n) =>
            `<button type="button" class="star ${mine >= n ? 'active' : ''}" data-rating="${n}" aria-label="Rate ${plural(n, 'star')}">★</button>`).join('');
        return `
            <div class="rating-label">Rate this match:</div>
            <div class="star-rating" data-match-id="${m.id}">${stars}</div>
            <div class="current-rating">
                ${votes ? `Rating <strong>${rating.toFixed(1)}/5</strong> from ${plural(votes, 'vote')}` : 'No ratings yet. Be the first!'}
                ${mine ? `<br><small>Your rating: ${plural(mine, 'star')}</small>` : ''}
            </div>`;
    }

    bindStars() {
        const paint = (row, upTo) => row.querySelectorAll('.star').forEach((s, i) => s.classList.toggle('active', i < upTo));

        this.list.addEventListener('click', (e) => {
            const star = e.target.closest('.star');
            if (star) this.rate(star.parentElement.dataset.matchId, Number(star.dataset.rating));
        });
        this.list.addEventListener('mouseover', (e) => {
            const star = e.target.closest('.star');
            if (star) paint(star.parentElement, Number(star.dataset.rating));
        });
        this.list.addEventListener('mouseout', (e) => {
            const row = e.target.closest('.star-rating');
            if (row && !row.contains(e.relatedTarget)) paint(row, this.myRatings[row.dataset.matchId] || 0);
        });
    }

    rate(id, stars) {
        this.myRatings[id] = stars;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.myRatings));

        const section = this.list.querySelector(`[data-match-id="${id}"] .rating-section`);
        section.innerHTML = this.ratingHtml(this.matches.find((m) => String(m.id) === id));
        section.querySelector(`[data-rating="${stars}"]`).focus();
        this.renderStats();
        this.notify(`Rated ${plural(stars, 'star')}! 🌟`);
    }

    renderStats() {
        const rated = this.matches.map((m) => this.crowd(m)).filter((c) => c.votes);
        const set = (id, value) => { document.getElementById(id).textContent = value; };
        set('totalRatings', rated.reduce((sum, c) => sum + c.votes, 0).toLocaleString('en-IN'));
        set('myRatingsCount', this.matches.filter((m) => this.myRatings[m.id]).length);
        set('avgRating', rated.length ? (rated.reduce((sum, c) => sum + c.rating, 0) / rated.length).toFixed(1) : '–');
        set('liveMatchesCount', this.matches.filter((m) => !m.result).length);
    }

    notify(message) {
        const el = document.getElementById('notification');
        el.textContent = message;
        el.className = 'notification success show';
        clearTimeout(this.notifyTimer);
        this.notifyTimer = setTimeout(() => el.classList.remove('show'), 3000);
    }
}

document.addEventListener('DOMContentLoaded', () => new LiveratingApp());
