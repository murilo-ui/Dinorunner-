/**
 * Bac Bo Game Logic
 * Senior Software Engineer Implementation
 */

class BacBoGame {
    constructor() {
        this.balance = 1000.00;
        this.selectedChip = 10;
        this.currentBets = {
            player: 0,
            tie: 0,
            banker: 0
        };
        this.history = [];
        this.isRolling = false;

        this.initElements();
        this.addEventListeners();
        this.updateUI();
    }

    initElements() {
        this.balanceDisplay = document.getElementById('balance-display');
        this.playerDiceContainer = document.getElementById('player-dice');
        this.bankerDiceContainer = document.getElementById('banker-dice');
        this.playerScoreDisplay = document.getElementById('player-score');
        this.bankerScoreDisplay = document.getElementById('banker-score');
        this.rollButton = document.getElementById('roll-button');
        this.clearButton = document.getElementById('clear-bet');
        this.roadmapContainer = document.getElementById('roadmap');
        
        this.betAreas = {
            player: document.getElementById('bet-player'),
            tie: document.getElementById('bet-tie'),
            banker: document.getElementById('bet-banker')
        };

        this.chips = document.querySelectorAll('.chip');
    }

    addEventListeners() {
        // Chip selection
        this.chips.forEach(chip => {
            chip.addEventListener('click', () => {
                this.chips.forEach(c => c.classList.remove('active-chip', 'scale-110', 'border-white'));
                chip.classList.add('active-chip', 'scale-110', 'border-white');
                this.selectedChip = parseInt(chip.dataset.value);
            });
        });

        // Betting
        Object.keys(this.betAreas).forEach(side => {
            this.betAreas[side].addEventListener('click', () => this.placeBet(side));
        });

        // Actions
        this.rollButton.addEventListener('click', () => this.rollDice());
        this.clearButton.addEventListener('click', () => this.clearBets());
    }

    placeBet(side) {
        if (this.isRolling) return;
        if (this.balance < this.selectedChip) {
            alert("Saldo insuficiente!");
            return;
        }

        this.balance -= this.selectedChip;
        this.currentBets[side] += this.selectedChip;
        this.updateUI();
        this.renderChipsOnBoard(side);
    }

    clearBets() {
        if (this.isRolling) return;
        const totalBet = Object.values(this.currentBets).reduce((a, b) => a + b, 0);
        this.balance += totalBet;
        this.currentBets = { player: 0, tie: 0, banker: 0 };
        this.updateUI();
        this.clearChipsFromBoard();
    }

    renderChipsOnBoard(side) {
        const slot = this.betAreas[side].querySelector('.chip-slot');
        slot.innerHTML = `<div class="w-8 h-8 rounded-full bg-yellow-500 border-2 border-yellow-200 flex items-center justify-center text-[10px] font-bold text-black shadow-lg animate-bounce">
            ${this.currentBets[side]}
        </div>`;
    }

    clearChipsFromBoard() {
        Object.values(this.betAreas).forEach(area => {
            area.querySelector('.chip-slot').innerHTML = '';
        });
    }

    async rollDice() {
        const totalBet = Object.values(this.currentBets).reduce((a, b) => a + b, 0);
        if (totalBet === 0) {
            alert("Coloque uma aposta primeiro!");
            return;
        }

        if (this.isRolling) return;
        this.isRolling = true;
        this.rollButton.disabled = true;
        this.rollButton.classList.add('opacity-50');

        // Animation phase
        let rolls = 0;
        const interval = setInterval(() => {
            const p1 = Math.floor(Math.random() * 6) + 1;
            const p2 = Math.floor(Math.random() * 6) + 1;
            const b1 = Math.floor(Math.random() * 6) + 1;
            const b2 = Math.floor(Math.random() * 6) + 1;
            
            this.updateDiceUI('player', p1, p2);
            this.updateDiceUI('banker', b1, b2);
            
            rolls++;
            if (rolls > 15) {
                clearInterval(interval);
                this.finishRound();
            }
        }, 100);
    }

    updateDiceUI(side, d1, d2) {
        const container = side === 'player' ? this.playerDiceContainer : this.bankerDiceContainer;
        const scoreDisplay = side === 'player' ? this.playerScoreDisplay : this.bankerScoreDisplay;
        
        container.innerHTML = `
            <div class="w-12 h-12 bg-white rounded-lg shadow-lg flex items-center justify-center text-black text-2xl font-bold animate-pulse">${d1}</div>
            <div class="w-12 h-12 bg-white rounded-lg shadow-lg flex items-center justify-center text-black text-2xl font-bold animate-pulse">${d2}</div>
        `;
        scoreDisplay.innerText = d1 + d2;
    }

    finishRound() {
        const p1 = Math.floor(Math.random() * 6) + 1;
        const p2 = Math.floor(Math.random() * 6) + 1;
        const b1 = Math.floor(Math.random() * 6) + 1;
        const b2 = Math.floor(Math.random() * 6) + 1;

        const playerTotal = p1 + p2;
        const bankerTotal = b1 + b2;

        this.updateDiceUI('player', p1, p2);
        this.updateDiceUI('banker', b1, b2);

        let result = '';
        if (playerTotal > bankerTotal) result = 'P';
        else if (bankerTotal > playerTotal) result = 'B';
        else result = 'T';

        this.processWinnings(result);
        this.updateHistory(result);
        
        setTimeout(() => {
            this.isRolling = false;
            this.rollButton.disabled = false;
            this.rollButton.classList.remove('opacity-50');
            this.currentBets = { player: 0, tie: 0, banker: 0 };
            this.clearChipsFromBoard();
            this.updateUI();
        }, 2000);
    }

    processWinnings(result) {
        let winAmount = 0;
        if (result === 'P') {
            winAmount = this.currentBets.player * 2;
        } else if (result === 'B') {
            winAmount = this.currentBets.banker * 2;
        } else if (result === 'T') {
            winAmount = this.currentBets.tie * 9; // 8:1 pays 9x (bet + 8x)
        }

        if (winAmount > 0) {
            this.balance += winAmount;
            // Simple visual feedback
            const winToast = document.createElement('div');
            winToast.className = "fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-yellow-500 text-black px-8 py-4 rounded-2xl font-black text-2xl shadow-2xl z-50 animate-bounce";
            winToast.innerText = `GANHOU R$ ${winAmount}`;
            document.body.appendChild(winToast);
            setTimeout(() => winToast.remove(), 2000);
        }
    }

    updateHistory(result) {
        this.history.unshift(result);
        if (this.history.length > 20) this.history.pop();
        this.renderRoadmap();
    }

    renderRoadmap() {
        this.roadmapContainer.innerHTML = this.history.map(res => {
            let color = 'bg-blue-500';
            if (res === 'B') color = 'bg-red-500';
            if (res === 'T') color = 'bg-green-500';
            return `<div class="w-6 h-6 rounded-full ${color} flex-shrink-0 flex items-center justify-center text-[10px] font-bold">${res}</div>`;
        }).join('');
    }

    updateUI() {
        this.balanceDisplay.innerText = `R$ ${this.balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
    }
}

// Initialize game on load
window.addEventListener('DOMContentLoaded', () => {
    new BacBoGame();
});
