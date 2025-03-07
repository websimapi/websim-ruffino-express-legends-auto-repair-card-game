// Card type definitions and base data
const CARD_TYPES = {
    VEHICLE: 'vehicle',
    STAFF: 'staff',
    TOOL: 'tool',
    CHALLENGE: 'challenge'
};

// Sample data for card generation
const vehicleBaseData = [
    {
        name: "Chevrolet Tahoe",
        baseAttributes: "High durability, recent transmission overhaul, premium brake system",
        specialAbility: "Can handle two repair challenges in a single turn",
        cost: 500
    },
    {
        name: "Ford F-150",
        baseAttributes: "Heavy-duty frame, all-terrain capability, high mileage",
        specialAbility: "Can reduce maintenance costs for other vehicles in the garage",
        cost: 450
    },
    {
        name: "Toyota Camry",
        baseAttributes: "Reliable engine, fuel-efficient, easy maintenance",
        specialAbility: "Automatically passes low-difficulty challenges",
        cost: 350
    },
    {
        name: "Honda Civic",
        baseAttributes: "Compact design, updated electronics, new tires",
        specialAbility: "Boosts reputation gains on successful repairs",
        cost: 300
    },
    {
        name: "Jeep Wrangler",
        baseAttributes: "Off-road capable, reinforced suspension, custom exhaust",
        specialAbility: "Can overcome terrain-based penalty effects",
        cost: 550
    }
];

const staffBaseData = [
    {
        name: "Josh",
        title: "Master Technician",
        abilities: "Reduces repair time, enhances vehicle performance stats, prevents a service failure once per game",
        cost: 600
    },
    {
        name: "Elizabeth",
        title: "Customer Relations Expert",
        abilities: "Boosts customer satisfaction ratings, increases reputation points, can reroll a service challenge once per game",
        cost: 500
    },
    {
        name: "Carlos",
        title: "Transmission Specialist",
        abilities: "Provides bonuses to all transmission repairs, unlocks special upgrade cards",
        cost: 450
    },
    {
        name: "Maria",
        title: "Electronic Systems Expert",
        abilities: "Specializes in diagnostic work, reveals hidden requirements in challenges",
        cost: 550
    },
    {
        name: "Derek",
        title: "Tire and Alignment Pro",
        abilities: "Reduces costs for wheel-related repairs, improves success rate on suspension challenges",
        cost: 400
    }
];

const toolBaseData = [
    {
        name: "Advanced Diagnostic Scanner",
        effect: "Reduces the difficulty of all service challenges by one level",
        cost: 300
    },
    {
        name: "Premium Brake Kit",
        effect: "Any vehicle equipped with this kit automatically passes brake-related service challenges",
        cost: 250
    },
    {
        name: "Hydraulic Lift System",
        effect: "Allows the player to complete two repairs per turn instead of one",
        cost: 500
    },
    {
        name: "Professional Tool Set",
        effect: "Increases success chance on all repairs by 20%",
        cost: 400
    },
    {
        name: "Oil Analysis Equipment",
        effect: "Reveals potential engine issues before they become critical failures",
        cost: 350
    }
];

const challengeBaseData = [
    {
        name: "Complex Engine Rebuild",
        difficulty: "High",
        requirements: "Master Technician + Engine Repair Tools",
        reward: "High reputation boost + rare upgrade card",
        reputationReward: 30,
        moneyReward: 600
    },
    {
        name: "Customer Emergency – Urgent Brake Repair",
        difficulty: "Medium",
        requirements: "Brake Specialist or Premium Brake Kit",
        reward: "Extra turn + additional funds",
        reputationReward: 15,
        moneyReward: 400
    },
    {
        name: "Unexpected Part Shortage",
        difficulty: "Low",
        requirements: "Supplier Connection or $200 additional cost",
        reward: "Improved customer satisfaction",
        reputationReward: 10,
        moneyReward: 200
    },
    {
        name: "Vintage Car Restoration",
        difficulty: "Very High",
        requirements: "Restoration Specialist + Vintage Parts",
        reward: "Major reputation boost + specialty customer connections",
        reputationReward: 50,
        moneyReward: 800
    },
    {
        name: "Regular Oil Change Service",
        difficulty: "Very Low",
        requirements: "Basic Tools",
        reward: "Small reputation gain, steady customer",
        reputationReward: 5,
        moneyReward: 100
    }
];

// Game configuration
const GAME_CONFIG = {
    startingMoney: 1000,
    startingReputation: 0,
    handSize: 5,
    reputationToWin: 100,
    shopRefreshCost: 100
};

// Export the data to be used by other modules
window.GAME_DATA = {
    CARD_TYPES,
    vehicleBaseData,
    staffBaseData,
    toolBaseData,
    challengeBaseData,
    GAME_CONFIG
};

