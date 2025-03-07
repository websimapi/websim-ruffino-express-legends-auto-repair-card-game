// Main game logic
class RuffinoExpressGame {
    constructor() {
        this.playerDeck = [];
        this.playerHand = [];
        this.playerField = [];
        this.currentChallenge = null;
        this.drawDeck = [];
        this.challengeDeck = [];
        this.shopInventory = [];
        this.reputation = GAME_DATA.GAME_CONFIG.startingReputation;
        this.money = GAME_DATA.GAME_CONFIG.startingMoney;
        this.selectedCards = [];
        
        // Game state
        this.gameStarted = false;
        this.turnPhase = 'draw'; // draw, challenge, attempt, resolution
        
        this.initializeEventListeners();
    }
    
    // Initialize all event listeners
    initializeEventListeners() {
        // Game initialization
        document.getElementById('start-game').addEventListener('click', () => this.startNewGame());
        
        // Game buttons
        document.getElementById('draw-cards').addEventListener('click', () => this.drawCards());
        document.getElementById('draw-challenge').addEventListener('click', () => this.drawChallenge());
        document.getElementById('attempt-challenge').addEventListener('click', () => this.attemptChallenge());
        document.getElementById('reset-game').addEventListener('click', () => this.resetGame());
        document.getElementById('shop-button').addEventListener('click', () => this.openShop());
        
        // Modals
        document.getElementById('close-shop').addEventListener('click', () => this.closeShop());
        document.getElementById('close-detail').addEventListener('click', () => this.closeCardDetail());
        document.getElementById('use-card').addEventListener('click', () => this.useSelectedCard());
        
        // Card interactions are added dynamically when cards are created
    }
    
    // Start a new game
    async startNewGame() {
        this.gameStarted = true;
        this.reputation = GAME_DATA.GAME_CONFIG.startingReputation;
        this.money = GAME_DATA.GAME_CONFIG.startingMoney;
        
        document.getElementById('game-init-modal').classList.remove('show');
        this.updateGameStats();
        
        this.displayMessage("Building your starter deck...");
        
        // Generate starter cards
        await this.generateStarterDeck();
        
        // Generate challenge deck
        await this.generateChallengeDeck();
        
        // Generate shop inventory
        await this.generateShopInventory();
        
        // Shuffle the deck and draw initial hand
        this.shuffleDeck();
        this.drawCards();
        
        this.displayMessage("Game started! Draw a challenge card when you're ready.");
    }
    
    // Generate the player's starter deck
    async generateStarterDeck() {
        this.playerDeck = [];
        
        // Add 2 random vehicles
        const vehicles = await window.cardGenerator.generateCards(
            GAME_DATA.CARD_TYPES.VEHICLE, 
            2, 
            GAME_DATA.vehicleBaseData
        );
        this.playerDeck.push(...vehicles);
        
        // Add 1 random staff member
        const staff = await window.cardGenerator.generateCards(
            GAME_DATA.CARD_TYPES.STAFF, 
            1, 
            GAME_DATA.staffBaseData
        );
        this.playerDeck.push(...staff);
        
        // Add 2 basic tools
        const tools = await window.cardGenerator.generateCards(
            GAME_DATA.CARD_TYPES.TOOL, 
            2, 
            GAME_DATA.toolBaseData
        );
        this.playerDeck.push(...tools);
        
        // Copy the deck to the draw deck
        this.drawDeck = [...this.playerDeck];
    }
    
    // Generate the challenge deck
    async generateChallengeDeck() {
        this.challengeDeck = [];
        
        // Generate challenge cards
        const challenges = await window.cardGenerator.generateCards(
            GAME_DATA.CARD_TYPES.CHALLENGE, 
            GAME_DATA.challengeBaseData.length, 
            GAME_DATA.challengeBaseData
        );
        this.challengeDeck.push(...challenges);
        
        // Shuffle the challenge deck
        this.shuffleArray(this.challengeDeck);
    }
    
    // Generate shop inventory
    async generateShopInventory() {
        this.shopInventory = [];
        
        // Add 2 vehicles, 2 staff, and 2 tools to the shop
        const vehicles = await window.cardGenerator.generateCards(
            GAME_DATA.CARD_TYPES.VEHICLE, 
            2, 
            GAME_DATA.vehicleBaseData
        );
        
        const staff = await window.cardGenerator.generateCards(
            GAME_DATA.CARD_TYPES.STAFF, 
            2, 
            GAME_DATA.staffBaseData
        );
        
        const tools = await window.cardGenerator.generateCards(
            GAME_DATA.CARD_TYPES.TOOL, 
            2, 
            GAME_DATA.toolBaseData
        );
        
        this.shopInventory = [...vehicles, ...staff, ...tools];
    }
    
    // Shuffle the deck
    shuffleDeck() {
        this.shuffleArray(this.drawDeck);
    }
    
    // Helper function to shuffle an array
    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }
    
    // Draw cards from the deck to fill the hand
    drawCards() {
        const handSize = GAME_DATA.GAME_CONFIG.handSize;
        
        // If deck is empty, reshuffle discards
        if (this.drawDeck.length === 0) {
            this.displayMessage("Reshuffling your deck...");
            this.drawDeck = [...this.playerDeck];
            this.shuffleDeck();
        }
        
        // Draw cards until hand is full or deck is empty
        while (this.playerHand.length < handSize && this.drawDeck.length > 0) {
            this.playerHand.push(this.drawDeck.pop());
        }
        
        this.renderPlayerHand();
        
        if (this.playerHand.length < handSize) {
            this.displayMessage(`Drew ${this.playerHand.length} cards. Your deck is now empty.`);
        } else {
            this.displayMessage(`Drew cards. Your hand is now full.`);
        }
    }
    
    // Draw a challenge card
    drawChallenge() {
        if (this.challengeDeck.length === 0) {
            this.displayMessage("No more challenges available!");
            return;
        }
        
        this.currentChallenge = this.challengeDeck.pop();
        this.renderActiveChallenge();
        this.displayMessage(`New challenge: ${this.currentChallenge.name}`);
    }
    
    // Attempt to complete the current challenge
    attemptChallenge() {
        if (!this.currentChallenge) {
            this.displayMessage("No active challenge to attempt.");
            return;
        }
        
        if (this.selectedCards.length === 0) {
            this.displayMessage("Select cards to use for this challenge.");
            return;
        }
        
        // Check if the selected cards meet the requirements
        const challengeResult = this.evaluateChallenge();
        
        if (challengeResult.success) {
            // Success! Award rewards
            this.reputation += challengeResult.reputationGained;
            this.money += challengeResult.moneyGained;
            
            this.displayMessage(`Challenge completed successfully! +${challengeResult.reputationGained} reputation, +$${challengeResult.moneyGained}`);
            
            // Move used cards to the field
            this.selectedCards.forEach(card => {
                const index = this.playerHand.findIndex(c => c.id === card.id);
                if (index !== -1) {
                    const usedCard = this.playerHand.splice(index, 1)[0];
                    this.playerField.push(usedCard);
                }
            });
            
            // Check if player has won
            if (this.reputation >= GAME_DATA.GAME_CONFIG.reputationToWin) {
                this.handleGameWin();
            }
        } else {
            // Failure
            this.displayMessage(`Challenge failed: ${challengeResult.reason}`);
        }
        
        // Clear the challenge and selected cards
        this.currentChallenge = null;
        this.selectedCards = [];
        
        // Update the game state
        this.renderActiveChallenge();
        this.renderPlayerHand();
        this.renderPlayerField();
        this.updateGameStats();
    }
    
    // Evaluate if challenge is successful
    evaluateChallenge() {
        const challenge = this.currentChallenge;
        
        // Count the types of cards selected
        const hasVehicle = this.selectedCards.some(card => card.type === GAME_DATA.CARD_TYPES.VEHICLE);
        const hasStaff = this.selectedCards.some(card => card.type === GAME_DATA.CARD_TYPES.STAFF);
        const hasTool = this.selectedCards.some(card => card.type === GAME_DATA.CARD_TYPES.TOOL);
        
        // Basic requirements: need at least one vehicle and one staff
        if (!hasVehicle) {
            return { success: false, reason: "You need a vehicle to complete this challenge." };
        }
        
        if (!hasStaff) {
            return { success: false, reason: "You need a staff member to complete this challenge." };
        }
        
        // Calculate difficulty modifier
        let difficultyLevel = 0;
        switch (challenge.difficulty.toLowerCase()) {
            case 'very low':
                difficultyLevel = 1;
                break;
            case 'low':
                difficultyLevel = 2;
                break;
            case 'medium':
                difficultyLevel = 3;
                break;
            case 'high':
                difficultyLevel = 4;
                break;
            case 'very high':
                difficultyLevel = 5;
                break;
        }
        
        // Tools add bonus to overcome difficulty
        const toolBonus = hasTool ? 1 : 0;
        
        // Success if we meet or exceed the difficulty
        const totalStrength = this.selectedCards.length + toolBonus;
        
        if (totalStrength >= difficultyLevel) {
            // Success - award full rewards
            return {
                success: true,
                reputationGained: challenge.reputationReward,
                moneyGained: challenge.moneyReward
            };
        } else {
            return {
                success: false, 
                reason: `The challenge difficulty (${challenge.difficulty}) requires more resources. Try adding more cards or specialized tools.`
            };
        }
    }
    
    // Handle game win
    handleGameWin() {
        setTimeout(() => {
            alert(`Congratulations! You've reached ${this.reputation} reputation points and become a Ruffino Express Legend!`);
            this.resetGame();
        }, 500);
    }
    
    // Open the shop
    openShop() {
        document.getElementById('shop-modal').classList.add('show');
        this.renderShopInventory();
    }
    
    // Close the shop
    closeShop() {
        document.getElementById('shop-modal').classList.remove('show');
    }
    
    // Buy a card from the shop
    buyCard(card) {
        if (this.money < card.cost) {
            this.displayMessage(`Not enough money to buy ${card.name}. It costs $${card.cost}.`);
            return;
        }
        
        // Remove from shop and add to player deck
        const index = this.shopInventory.findIndex(c => c.id === card.id);
        if (index !== -1) {
            const purchasedCard = this.shopInventory.splice(index, 1)[0];
            this.playerDeck.push(purchasedCard);
            this.drawDeck.push(purchasedCard);
            
            // Deduct cost
            this.money -= card.cost;
            this.updateGameStats();
            
            this.displayMessage(`Purchased ${card.name} for $${card.cost}.`);
            this.renderShopInventory();
        }
    }
    
    // Refresh shop inventory
    async refreshShopInventory() {
        if (this.money < GAME_DATA.GAME_CONFIG.shopRefreshCost) {
            this.displayMessage(`Not enough money to refresh the shop. It costs $${GAME_DATA.GAME_CONFIG.shopRefreshCost}.`);
            return;
        }
        
        this.money -= GAME_DATA.GAME_CONFIG.shopRefreshCost;
        this.updateGameStats();
        
        await this.generateShopInventory();
        this.renderShopInventory();
        this.displayMessage(`Shop inventory refreshed for $${GAME_DATA.GAME_CONFIG.shopRefreshCost}.`);
    }
    
    // Show card details
    showCardDetail(card) {
        const detailContainer = document.getElementById('card-detail-container');
        detailContainer.innerHTML = '';
        
        const cardElement = this.createCardElement(card, false);
        detailContainer.appendChild(cardElement);
        
        const useButton = document.getElementById('use-card');
        
        // Set use button text based on context
        if (this.shopInventory.includes(card)) {
            useButton.textContent = `Buy ($${card.cost})`;
            useButton.onclick = () => {
                this.buyCard(card);
                this.closeCardDetail();
            };
            useButton.style.display = 'block';
        } else if (this.playerHand.includes(card)) {
            useButton.textContent = 'Select Card';
            useButton.onclick = () => {
                this.toggleCardSelection(card);
                this.closeCardDetail();
            };
            useButton.style.display = 'block';
        } else {
            useButton.style.display = 'none';
        }
        
        document.getElementById('card-detail-modal').classList.add('show');
    }
    
    // Close card detail modal
    closeCardDetail() {
        document.getElementById('card-detail-modal').classList.remove('show');
    }
    
    // Toggle card selection
    toggleCardSelection(card) {
        const index = this.selectedCards.findIndex(c => c.id === card.id);
        
        if (index === -1) {
            // Card not selected, add it
            this.selectedCards.push(card);
        } else {
            // Card already selected, remove it
            this.selectedCards.splice(index, 1);
        }
        
        this.renderPlayerHand();
    }
    
    // Use the selected card (called from detail view)
    useSelectedCard() {
        // Handled by specific handlers based on context
    }
    
    // Reset the game
    resetGame() {
        this.playerDeck = [];
        this.playerHand = [];
        this.playerField = [];
        this.currentChallenge = null;
        this.drawDeck = [];
        this.challengeDeck = [];
        this.shopInventory = [];
        this.reputation = GAME_DATA.GAME_CONFIG.startingReputation;
        this.money = GAME_DATA.GAME_CONFIG.startingMoney;
        this.selectedCards = [];
        
        this.updateGameStats();
        this.renderPlayerHand();
        this.renderPlayerField();
        this.renderActiveChallenge();
        
        document.getElementById('game-init-modal').classList.add('show');
    }
    
    // Display a message in the message area
    displayMessage(message) {
        document.getElementById('game-message').textContent = message;
    }
    
    // Update game stats display
    updateGameStats() {
        document.getElementById('reputation-value').textContent = this.reputation;
        document.getElementById('money-value').textContent = this.money;
    }
    
    // Render the player's hand
    renderPlayerHand() {
        const handContainer = document.getElementById('hand');
        handContainer.innerHTML = '';
        
        this.playerHand.forEach(card => {
            const isSelected = this.selectedCards.some(c => c.id === card.id);
            const cardElement = this.createCardElement(card, isSelected);
            
            cardElement.addEventListener('click', () => {
                this.toggleCardSelection(card);
            });
            
            cardElement.addEventListener('dblclick', () => {
                this.showCardDetail(card);
            });
            
            handContainer.appendChild(cardElement);
        });
    }
    
    // Render the player's field (played cards)
    renderPlayerField() {
        const fieldContainer = document.getElementById('player-field');
        fieldContainer.innerHTML = '';
        
        this.playerField.forEach(card => {
            const cardElement = this.createCardElement(card, false);
            
            cardElement.addEventListener('dblclick', () => {
                this.showCardDetail(card);
            });
            
            fieldContainer.appendChild(cardElement);
        });
    }
    
    // Render the active challenge
    renderActiveChallenge() {
        const challengeContainer = document.getElementById('active-challenge');
        challengeContainer.innerHTML = '';
        
        if (this.currentChallenge) {
            const cardElement = this.createCardElement(this.currentChallenge, false);
            
            cardElement.addEventListener('dblclick', () => {
                this.showCardDetail(this.currentChallenge);
            });
            
            challengeContainer.appendChild(cardElement);
        }
    }
    
    // Render the shop inventory
    renderShopInventory() {
        const shopContainer = document.getElementById('shop-inventory');
        shopContainer.innerHTML = '';
        
        // Add refresh button
        const refreshButton = document.createElement('button');
        refreshButton.textContent = `Refresh Shop ($${GAME_DATA.GAME_CONFIG.shopRefreshCost})`;
        refreshButton.className = 'refresh-button';
        refreshButton.addEventListener('click', () => this.refreshShopInventory());
        shopContainer.appendChild(refreshButton);
        
        // Add cards
        this.shopInventory.forEach(card => {
            const cardElement = this.createCardElement(card, false);
            
            cardElement.addEventListener('click', () => {
                this.showCardDetail(card);
            });
            
            shopContainer.appendChild(cardElement);
        });
    }
    
    // Create a card element
    createCardElement(card, isSelected) {
        const cardElement = document.createElement('div');
        cardElement.className = `card ${card.type}`;
        if (isSelected) {
            cardElement.classList.add('selected');
        }
        
        const header = document.createElement('div');
        header.className = 'card-header';
        header.textContent = card.name;
        
        const image = document.createElement('div');
        image.className = 'card-image';
        const img = document.createElement('img');
        img.src = card.imageUrl;
        img.alt = card.name;
        image.appendChild(img);
        
        const content = document.createElement('div');
        content.className = 'card-content';
        content.textContent = card.description;
        
        const footer = document.createElement('div');
        footer.className = 'card-footer';
        
        switch (card.type) {
            case GAME_DATA.CARD_TYPES.VEHICLE:
                footer.textContent = `Special: ${card.specialAbility}`;
                break;
            case GAME_DATA.CARD_TYPES.STAFF:
                footer.textContent = card.title;
                break;
            case GAME_DATA.CARD_TYPES.TOOL:
                footer.textContent = `Value: $${card.cost}`;
                break;
            case GAME_DATA.CARD_TYPES.CHALLENGE:
                footer.textContent = `Difficulty: ${card.difficulty}`;
                break;
        }
        
        cardElement.appendChild(header);
        cardElement.appendChild(image);
        cardElement.appendChild(content);
        cardElement.appendChild(footer);
        
        return cardElement;
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    window.game = new RuffinoExpressGame();
});

