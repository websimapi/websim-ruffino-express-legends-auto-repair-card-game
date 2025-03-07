// Card Generator for creating cards with AI-generated content and images
class CardGenerator {
    constructor() {
        this.cardCache = {};
        this.loadCache();
    }

    // Load any cached cards from localStorage
    loadCache() {
        const cachedData = localStorage.getItem('cardCache');
        if (cachedData) {
            this.cardCache = JSON.parse(cachedData);
        }
    }

    // Save the cache to localStorage
    saveCache() {
        localStorage.setItem('cardCache', JSON.stringify(this.cardCache));
    }

    // Generate a unique ID for a card
    generateCardId(type, name) {
        return `${type}_${name.replace(/\s+/g, '_').toLowerCase()}`;
    }

    // Get card color based on type
    getCardColor(type) {
        const colors = {
            [GAME_DATA.CARD_TYPES.VEHICLE]: '#2a4b8d',
            [GAME_DATA.CARD_TYPES.STAFF]: '#4b8d2a',
            [GAME_DATA.CARD_TYPES.TOOL]: '#8d2a4b',
            [GAME_DATA.CARD_TYPES.CHALLENGE]: '#8d2a3a'
        };
        return colors[type] || '#555555';
    }

    // Generate image prompt based on card type and data
    getImagePrompt(type, cardData) {
        switch (type) {
            case GAME_DATA.CARD_TYPES.VEHICLE:
                return `A professional, clean illustration of a ${cardData.name} automobile, auto repair shop style, for a card game`;
            case GAME_DATA.CARD_TYPES.STAFF:
                return `A professional cartoon portrait of ${cardData.name}, a ${cardData.title} in an auto repair shop, for a card game`;
            case GAME_DATA.CARD_TYPES.TOOL:
                return `A clear illustration of ${cardData.name}, an auto repair tool, for a card game`;
            case GAME_DATA.CARD_TYPES.CHALLENGE:
                return `An illustration of an auto repair challenge: ${cardData.name}, for a card game`;
            default:
                return "A generic auto repair shop card illustration";
        }
    }

    // Generate card text description based on type and base data
    async generateCardText(type, baseData) {
        // Check if we already have cached text for this card
        const cardId = this.generateCardId(type, baseData.name);
        if (this.cardCache[cardId] && this.cardCache[cardId].description) {
            return this.cardCache[cardId].description;
        }

        // Create a prompt based on card type
        let prompt;
        switch (type) {
            case GAME_DATA.CARD_TYPES.VEHICLE:
                prompt = `Create a brief, engaging 2-3 sentence description for a "${baseData.name}" vehicle card in an auto repair card game. Mention its ${baseData.baseAttributes} and special ability: ${baseData.specialAbility}. Make it sound like it has personality.`;
                break;
            case GAME_DATA.CARD_TYPES.STAFF:
                prompt = `Create a brief, engaging 2-3 sentence description for "${baseData.name}", a ${baseData.title} staff card in an auto repair card game. Mention their abilities: ${baseData.abilities}. Make them sound like a real person with personality.`;
                break;
            case GAME_DATA.CARD_TYPES.TOOL:
                prompt = `Create a brief, engaging 2-3 sentence description for a "${baseData.name}" tool card in an auto repair card game. Mention its effect: ${baseData.effect}. Make it sound valuable and unique.`;
                break;
            case GAME_DATA.CARD_TYPES.CHALLENGE:
                prompt = `Create a brief, engaging 2-3 sentence description for a "${baseData.name}" challenge card in an auto repair card game. It has ${baseData.difficulty} difficulty and requires: ${baseData.requirements}. The reward is: ${baseData.reward}. Make it sound exciting.`;
                break;
            default:
                prompt = "Create a brief description for a card in an auto repair card game.";
        }

        try {
            // Use the LLM to generate the description
            const result = await websim.chat.completions.create({
                messages: [
                    {
                        role: "system",
                        content: "You are an expert game content creator specializing in card games. Generate brief, engaging text for game cards that's concise but full of personality."
                    },
                    {
                        role: "user",
                        content: prompt
                    }
                ]
            });

            const description = result.content.trim();
            
            // Cache the result
            if (!this.cardCache[cardId]) {
                this.cardCache[cardId] = {};
            }
            this.cardCache[cardId].description = description;
            this.saveCache();
            
            return description;
        } catch (error) {
            console.error("Error generating card text:", error);
            // Fallback to basic description if AI generation fails
            return type === GAME_DATA.CARD_TYPES.VEHICLE ? baseData.baseAttributes : 
                  (type === GAME_DATA.CARD_TYPES.STAFF ? baseData.abilities : 
                  (type === GAME_DATA.CARD_TYPES.TOOL ? baseData.effect : baseData.requirements));
        }
    }

    // Generate card image using AI
    async generateCardImage(type, cardData) {
        const cardId = this.generateCardId(type, cardData.name);
        
        // Check if we already have a cached image
        if (this.cardCache[cardId] && this.cardCache[cardId].imageUrl) {
            return this.cardCache[cardId].imageUrl;
        }

        try {
            const prompt = this.getImagePrompt(type, cardData);
            
            // Use the image generation API
            const result = await websim.imageGen({
                prompt: prompt,
                aspect_ratio: "1:1"
            });

            // Cache the image URL
            if (!this.cardCache[cardId]) {
                this.cardCache[cardId] = {};
            }
            this.cardCache[cardId].imageUrl = result.url;
            this.saveCache();
            
            return result.url;
        } catch (error) {
            console.error("Error generating card image:", error);
            // Return a fallback SVG pattern based on card type
            return this.getFallbackImage(type);
        }
    }

    // Generate a fallback SVG image pattern
    getFallbackImage(type) {
        const color = this.getCardColor(type);
        const iconPath = type === GAME_DATA.CARD_TYPES.VEHICLE ? 'M50,50 L150,50 L150,150 L50,150 Z' : 
                        (type === GAME_DATA.CARD_TYPES.STAFF ? 'M50,50 L150,50 L100,150 Z' :
                        (type === GAME_DATA.CARD_TYPES.TOOL ? 'M50,100 L100,50 L150,100 L100,150 Z' : 'M50,50 L150,150 M50,150 L150,50'));
        
        return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="${color}" opacity="0.2"/><path d="${iconPath}" stroke="${color}" stroke-width="5" fill="none"/></svg>`;
    }

    // Generate a complete card object
    async generateCard(type, baseData) {
        const cardId = this.generateCardId(type, baseData.name);
        const description = await this.generateCardText(type, baseData);
        const imageUrl = await this.generateCardImage(type, baseData);
        
        const card = {
            id: cardId,
            type: type,
            name: baseData.name,
            description: description,
            imageUrl: imageUrl,
            cost: baseData.cost || 0,
            ...baseData
        };
        
        return card;
    }

    // Generate multiple cards of the same type
    async generateCards(type, count, availableData) {
        const cards = [];
        const data = [...availableData];
        const selectedData = [];
        
        // Select random unique items from available data
        for (let i = 0; i < count && data.length > 0; i++) {
            const randomIndex = Math.floor(Math.random() * data.length);
            selectedData.push(data.splice(randomIndex, 1)[0]);
        }
        
        // Generate cards for the selected data
        for (const baseData of selectedData) {
            const card = await this.generateCard(type, baseData);
            cards.push(card);
        }
        
        return cards;
    }
}

// Create a global instance to use throughout the game
window.cardGenerator = new CardGenerator();

