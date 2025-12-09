
import { GameContent, Ring, Morality } from '../types';

export const GAME_CONTENT: GameContent = {
  worldLore: {
    history: "Aurelia was once a nomadic confederation until the First King discovered the Sun-Vein, a massive gold deposit at the center of the crater. The city was built in concentric circles outward from this wealth.",
    rings: {
      [Ring.OUTER]: "The Fringe. A scrapyard of humanity where the poor fight for scraps of the inner rings' waste.",
      [Ring.MIDDLE]: "The Crossing. A bustling ring of commerce, guilds, and the middle class, guarding the gate to the center.",
      [Ring.INNER]: "The Crown District. A paradise of marble and gold, where the King and his court play deadly games of power."
    }
  },
  protagonist: {
    name: "Bartholomew",
    background: "Born in the gutters of the Fringe, orphaned by the Royal Guard's 'Cleanse'.",
    desire: "To tear down the walls or climb them.",
    inventory: ["Rusted Shiv"]
  },
  keyCharacters: [],
  endings: {
    "ending_hero": { title: "The People's King", description: "You rallied the Fringe and the Guilds, marching on the palace not as a conqueror, but as a liberator. The walls were torn down, and for the first time, Aurelia is one city.", type: Morality.BENEVOLENT },
    "ending_neutral": { title: "The Reluctant Crown", description: "You navigated the treacherous politics of the court and claimed the throne through deal-making. You rule wisely, but the walls remain. Peace is kept, but at the cost of change.", type: Morality.NEUTRAL },
    "ending_tyrant": { title: "The Tyrant of Three Rings", description: "You seized power through blood and fear. The nobles serve you, the poor fear you. Aurelia is united under an iron fist, and silence reigns where dissent once stood.", type: Morality.RUTHLESS },
    "ending_death": { title: "Forgotten", description: "Your journey ended in the dirt, just another victim of the city's cruelty.", type: Morality.NEUTRAL },
    "ending_imprisoned": { title: "Chained", description: "You were dragged to the dungeons, never to see the sun again.", type: Morality.RUTHLESS },
    "ending_regicide": { title: "Regicide", description: "You struck the King down in his own hall. Before the crown could touch your head, a hundred spears pierced you. You killed a tyrant, but died a murderer.", type: Morality.RUTHLESS },
    "ending_guard_death": { title: "Overpowered", description: "You raised your weapon against the City Guard. It was a foolish mistake. You were cut down before you could blink.", type: Morality.RUTHLESS }
  },
  scenes: {
    // ---------------------------------------------------------
    // SYSTEM SCENES
    // ---------------------------------------------------------
    "scene_murder": {
        id: "scene_murder", title: "Blood Spilled", ring: Ring.OUTER,
        text: "You draw your weapon and strike. The deed is done. The city watches, and it will remember this.",
        choices: [{ id: "close_murder", text: "Done.", nextSceneId: "", effects: { closeDialogue: true } }]
    },
    "loot_body": {
        id: "loot_body", title: "The Dead", ring: Ring.OUTER,
        text: "The lifeless corpse lies before you. It stares with empty, black eyes.",
        choices: [
            { id: "loot_coin", text: "Search for coin.", requirements: { checkLooted: false }, nextSceneId: "", effects: { lootTarget: true, closeDialogue: true } },
            { id: "leave_body", text: "Leave it.", nextSceneId: "", effects: { closeDialogue: true } }
        ]
    },


    // ---------------------------------------------------------
    // ACT I: THE FRINGE (OUTER RING)
    // ---------------------------------------------------------
    "start": {
      id: "start", title: "Waking in the Dust", ring: Ring.OUTER,
      text: "You wake near the burnt-out shacks of the Fringe. Hunger gnaws at you. The air smells of smoke and unwashed bodies. To your right, Old Mira, the scavenger matriarch, is sorting through trash. You should speak to her.",
      choices: [{ id: "c1", text: "Stand up.", nextSceneId: "", effects: { closeDialogue: true } }]
    },
    "mira_intro": {
        id: "mira_intro", title: "Old Mira", ring: Ring.OUTER,
        text: "Mira looks up, her eyes milky. 'You're alive then? Good. The Fringe doesn't need more corpses. If you want to survive, you need friends, or you need fear. Tovin needs help with scrap, and Lira is tending the sick. Make yourself useful.'",
        npc: "Old Mira",
        choices: [
            { id: "ask_tovin", text: "Who is Tovin?", nextSceneId: "mira_tovin", effects: {} },
            { id: "ask_lira", text: "Who is Lira?", nextSceneId: "mira_lira", effects: {} },
            { id: "leave_mira", text: "I'll handle myself.", nextSceneId: "", effects: { closeDialogue: true } }
        ]
    },
    "mira_tovin": {
        id: "mira_tovin", title: "The Scrap Dealer", ring: Ring.OUTER,
        text: "'Tovin runs the western heap. Greedy old bat, but he pays. Gangs have been stealing his copper.'",
        choices: [{ id: "back_mira", text: "Back", nextSceneId: "mira_intro" }]
    },
    "mira_lira": {
        id: "mira_lira", title: "The Street Medic", ring: Ring.OUTER,
        text: "'Lira is a saint in a pit of vipers. She feeds the orphans near the puddle. She's always short on supplies.'",
        choices: [{ id: "back_mira_2", text: "Back", nextSceneId: "mira_intro" }]
    },

    // --- NEW OUTER RING NPCS ---
    "gorm_quest": {
        id: "gorm_quest", title: "The Rat Catcher", ring: Ring.OUTER, text: "Gorm reeks of sewage. 'Rats everywhere! Big ones. You kill 'em, I pay you. Bring me a tail from the swarm in the south corner.'", npc: "Gorm",
        choices: [
            { id: "gorm_turn_in", text: "Here's the tail.", requirements: { item: "Rat Tail" }, nextSceneId: "gorm_done", effects: { removeItem: "Rat Tail", wealth: 15 } },
            { id: "leave_gorm", text: "I'll look for them.", nextSceneId: "", effects: { closeDialogue: true } }
        ]
    },
    "gorm_done": { id: "gorm_done", title: "Paid", ring: Ring.OUTER, text: "'Heh, good eating tonight. Here.' He hands you coins.", choices: [{ id: "l_gorm", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }] },
    
    "obj_rat": {
        id: "obj_rat", title: "Rat Swarm", ring: Ring.OUTER, text: "A swarm of angry rats hisses at you.",
        choices: [
            { id: "kill_rat", text: "Stomp on them.", nextSceneId: "", effects: { addItem: "Rat Tail", closeDialogue: true } },
            { id: "leave_rat", text: "Run away", nextSceneId: "", effects: { closeDialogue: true } }
        ]
    },

    "pip_quest": {
        id: "pip_quest", title: "Hungry Child", ring: Ring.OUTER, text: "Pip looks up with wide eyes. 'Mister? I'm so hungry. Do you have any bread? The nice lady in the middle ring makes it.'", npc: "Pip",
        choices: [
            { id: "pip_feed", text: "Here is bread.", requirements: { item: "Fresh Bread" }, nextSceneId: "pip_happy", effects: { removeItem: "Fresh Bread", moralityValue: 10, reputation: 5 } },
            { id: "leave_pip", text: "I have none.", nextSceneId: "", effects: { closeDialogue: true } }
        ]
    },
    "pip_happy": { id: "pip_happy", title: "Full Belly", ring: Ring.OUTER, text: "Pip devours the bread. 'Thank you! You're the best!'", choices: [{ id: "l_pip", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }] },

    "elara_quest": {
        id: "elara_quest", title: "Broken Song", ring: Ring.OUTER, text: "Elara holds a snapped lute. 'My music is all we have, and now it's silent. If only a smith could fix the neck.'", npc: "Elara",
        choices: [
            { id: "elara_take", text: "I'll get it fixed.", nextSceneId: "", effects: { addItem: "Broken Lute", closeDialogue: true } },
            { id: "elara_return", text: "Here is your fixed lute.", requirements: { item: "Fixed Lute" }, nextSceneId: "elara_sing", effects: { removeItem: "Fixed Lute", moralityValue: 5, reputation: 5 } },
            { id: "leave_elara", text: "Sorry.", nextSceneId: "", effects: { closeDialogue: true } }
        ]
    },
    "elara_sing": { id: "elara_sing", title: "Music Returns", ring: Ring.OUTER, text: "She strums a beautiful chord. 'The Fringe sings again because of you.'", choices: [{ id: "l_elara", text: "Listen", nextSceneId: "", effects: { closeDialogue: true } }] },

    "hollis_quest": {
        id: "hollis_quest", title: "The Fisherman", ring: Ring.OUTER, text: "Hollis stares at the puddle. 'Fish ain't biting. Need worms. Big juicy ones from the mud.'", npc: "Hollis",
        choices: [
            { id: "hollis_give", text: "Found a worm.", requirements: { item: "Mud Worm" }, nextSceneId: "hollis_thanks", effects: { removeItem: "Mud Worm", wealth: 5 } },
            { id: "leave_hollis", text: "I'll look.", nextSceneId: "", effects: { closeDialogue: true } }
        ]
    },
    "hollis_thanks": { id: "hollis_thanks", title: "Good Bait", ring: Ring.OUTER, text: "'Perfect. If I catch anything, I'll share.'", choices: [{ id: "l_hol", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }] },
    
    "obj_mud": {
        id: "obj_mud", title: "Mud Pile", ring: Ring.OUTER, text: "Squishy, foul-smelling mud.",
        choices: [
            { id: "dig_worm", text: "Dig for worms.", nextSceneId: "", effects: { addItem: "Mud Worm", closeDialogue: true } },
            { id: "leave_mud", text: "Gross.", nextSceneId: "", effects: { closeDialogue: true } }
        ]
    },

    "vane_quest": {
        id: "vane_quest", title: "The Smuggler", ring: Ring.OUTER, text: "Vane whispers from the shadows. 'You move between rings? I have a... package. For a friend in the Inner Ring. He hides in the northeast corner.'", npc: "Vane",
        choices: [
            { id: "vane_take", text: "I'll deliver it.", nextSceneId: "", effects: { addItem: "Smuggler's Package", closeDialogue: true } },
            { id: "leave_vane", text: "Too risky.", nextSceneId: "", effects: { closeDialogue: true } }
        ]
    },

    // --- OLD QUESTS ---
    "tovin_quest": {
        id: "tovin_quest", title: "The Scrap Dealer", ring: Ring.OUTER,
        text: "Tovin stands by his pile of rusted metal, cataloging his meager inventory. He eyes you warily.",
        npc: "Tovin",
        choices: [
            { id: "tovin_turn_in", text: "I retrieved the wire.", requirements: { item: "Copper Wire", flag: "q_tovin_active" }, nextSceneId: "tovin_success", effects: { removeItem: "Copper Wire", wealth: 25, setFlag: "q_tovin_done", unsetFlag: "q_tovin_active", reputation: 5 } },
            { id: "tovin_ask", text: "Do you have any work?", requirements: { notFlag: ["q_tovin_active", "q_tovin_done"] }, nextSceneId: "tovin_offer" },
            { id: "tovin_remind", text: "I'm working on getting that wire.", requirements: { flag: "q_tovin_active" }, nextSceneId: "tovin_waiting" },
            { id: "tovin_done", text: "Any more work?", requirements: { flag: "q_tovin_done" }, nextSceneId: "tovin_finished" },
            { id: "tovin_leave", text: "Leave.", nextSceneId: "", effects: { closeDialogue: true } }
        ]
    },
    "tovin_offer": { id: "tovin_offer", title: "Stolen Copper", ring: Ring.OUTER, text: "Tovin spits. 'You want coin? Grask's boys took my best copper wire. They're camped by the east wall. Get it back, and I'll pay you.'", choices: [{ id: "accept_tovin", text: "I'll get it.", nextSceneId: "tovin_accepted", effects: { setFlag: "q_tovin_active" } }, { id: "decline_tovin", text: "Not my fight.", nextSceneId: "tovin_declined" }] },
    "tovin_accepted": { id: "tovin_accepted", title: "Quest Accepted", ring: Ring.OUTER, text: "'Good. Don't come back until you have it. And try not to bleed on my merchandise.'", choices: [{ id: "leave_tovin_acc", text: "Leave.", nextSceneId: "", effects: { closeDialogue: true } }] },
    "tovin_declined": { id: "tovin_declined", title: "Refused", ring: Ring.OUTER, text: "'Useless. Get out of my sight before I charge you for the air you're breathing.'", choices: [{ id: "leave_tovin_dec", text: "Leave.", nextSceneId: "", effects: { closeDialogue: true } }] },
    "tovin_waiting": { id: "tovin_waiting", title: "Impatient Dealer", ring: Ring.OUTER, text: "'Then stop talking and start walking. Grask won't hand it over if you ask nicely.'", choices: [{ id: "leave_tovin_wait", text: "Leave.", nextSceneId: "", effects: { closeDialogue: true } }] },
    "tovin_success": { id: "tovin_success", title: "Payment", ring: Ring.OUTER, text: "Tovin snatches the wire and inspects it. 'Good. You're useful, rat. Here.' He tosses you a pouch of coins.", choices: [{ id: "leave_tovin_success", text: "Thanks.", nextSceneId: "", effects: { closeDialogue: true } }] },
    "tovin_finished": { id: "tovin_finished", title: "No More Work", ring: Ring.OUTER, text: "'I've got nothing else for you today. Spend that coin wisely.'", choices: [{ id: "leave_tovin_fin", text: "Leave.", nextSceneId: "", effects: { closeDialogue: true } }] },

    "grask_talk": {
        id: "grask_talk", title: "Grask's Territory", ring: Ring.OUTER, text: "Grask towers over you.", npc: "Grask",
        choices: [
            { id: "grask_already_beat", text: "Look at him.", requirements: { flag: "grask_beat" }, nextSceneId: "grask_cowed" },
            { id: "grask_already_ally", text: "Greet him.", requirements: { flag: "grask_ally" }, nextSceneId: "grask_friendly" },
            { id: "fight_grask", text: "Attack him for the wire.", requirements: { item: "Rusted Shiv", notFlag: ["grask_beat", "grask_ally"] }, nextSceneId: "grask_defeat", effects: { moralityValue: -5, addItem: "Copper Wire", reputation: 5, setFlag: "grask_beat" } },
            { id: "trick_grask", text: "Trick him ('Guards are coming!')", requirements: { notFlag: ["grask_beat", "grask_ally"] }, nextSceneId: "grask_tricked", effects: { moralityValue: 0, addItem: "Copper Wire", setFlag: "grask_beat" } },
            { id: "join_grask", text: "Offer to help him rob Tovin instead.", requirements: { notFlag: ["grask_beat", "grask_ally"] }, nextSceneId: "grask_ally", effects: { moralityValue: -10, reputation: -5, setFlag: "grask_ally" } },
            { id: "leave_grask", text: "Leave.", nextSceneId: "", effects: { closeDialogue: true } }
        ]
    },
    "grask_cowed": { id: "grask_cowed", title: "Defeated Gang", ring: Ring.OUTER, text: "Grask flinches as you approach. 'You got what you wanted. Leave us be.'", choices: [{ id: "leave_g_cowed", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }] },
    "grask_friendly": { id: "grask_friendly", title: "An Ally", ring: Ring.OUTER, text: "Grask nods respectfully. 'Tovin doesn't know what hit him, eh?'", choices: [{ id: "leave_g_friend", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }] },
    "grask_defeat": { id: "grask_defeat", title: "Grask Defeated", ring: Ring.OUTER, text: "You stab Grask in the leg. He drops the wire and limps off, cursing you.", choices: [{ id: "leave_g", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }] },
    "grask_tricked": { id: "grask_tricked", title: "Fool's Run", ring: Ring.OUTER, text: "Grask panics and drops the loot. You grab the wire.", choices: [{ id: "leave_g2", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }] },
    "grask_ally": { id: "grask_ally", title: "A Dark Deal", ring: Ring.OUTER, text: "Grask grins. 'I like you. Keep the wire, tell Tovin you failed. Here's a cut.'", choices: [{ id: "leave_g3", text: "Take 10 Gold", nextSceneId: "", effects: { wealth: 10, addItem: "Copper Wire", closeDialogue: true } }] },

    "lira_quest": {
        id: "lira_quest", title: "The Medic", ring: Ring.OUTER, text: "Lira is washing bandages in a bucket of gray water.", npc: "Lira",
        choices: [
            { id: "lira_already_helped", text: "How are the children?", requirements: { flag: "lira_friend" }, nextSceneId: "lira_grateful" },
            { id: "lira_ask_help", text: "You look tired.", requirements: { notFlag: "lira_friend" }, nextSceneId: "lira_plea" },
            { id: "leave_lira_hub", text: "Leave.", nextSceneId: "", effects: { closeDialogue: true } }
        ]
    },
    "lira_plea": { id: "lira_plea", title: "Starving Mouths", ring: Ring.OUTER, text: "'I have five children here with fever. I need clean water or medicine. I have nothing to pay you with but gratitude.'", choices: [{ id: "help_lira_money", text: "Give 10 Gold for medicine.", requirements: { money: 10 }, nextSceneId: "lira_thank", effects: { wealth: -10, moralityValue: 10, reputation: 10 } }, { id: "help_lira_ignore", text: "I need my money.", nextSceneId: "lira_ignored_res", effects: { moralityValue: -5 } }] },
    "lira_thank": { id: "lira_thank", title: "A Spark of Hope", ring: Ring.OUTER, text: "'Bless you. The Fringe won't forget this.' She marks your tunic with a white chalk circle—a sign of a protector.", choices: [{ id: "leave_lira", text: "Leave", nextSceneId: "", effects: { setFlag: "lira_friend", closeDialogue: true } }] },
    "lira_grateful": { id: "lira_grateful", title: "Grateful Medic", ring: Ring.OUTER, text: "'They are sleeping peacefully, thanks to you. You are always welcome here.'", choices: [{ id: "leave_lira_g", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }] },
    "lira_ignored_res": { id: "lira_ignored_res", title: "Turned Away", ring: Ring.OUTER, text: "Lira looks down, hiding her disappointment. 'I understand. Survival comes first.'", choices: [{ id: "leave_lira_sad", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }] },

    "gate_outer": {
        id: "gate_outer", title: "The Middle Gate", ring: Ring.OUTER, text: "Captain Joren stands here now. 'I've heard of you. You're the one stirring things up in the Fringe.'", npc: "Cpt. Joren",
        choices: [
            { id: "gate_rep_pass", text: "[Reputation] I keep the peace.", requirements: { statCheck: { stat: 'reputation', value: 9, operator: '>' } }, nextSceneId: "joren_pass", effects: {} },
            { id: "gate_bribe", text: "Bribe (30 Gold).", requirements: { money: 30 }, nextSceneId: "joren_bribe_pass", effects: { wealth: -30 } },
            { id: "gate_fight", text: "Push past him.", nextSceneId: "ending_death", effects: {} },
            { id: "gate_leave", text: "Back away.", nextSceneId: "", effects: { closeDialogue: true } }
        ]
    },
    // Updated Effect: Sets 'passage_granted' instead of generic open flag
    "joren_pass": { id: "joren_pass", title: "Access Granted", ring: Ring.OUTER, text: "'The Crossing is different, rat. Deals are made in ink, not blood. Try not to die.' He unlocks the gate.", choices: [{ id: "enter_middle", text: "Pass Through", nextSceneId: "", effects: { setFlag: "passage_granted", closeDialogue: true } }] },
    "joren_bribe_pass": { id: "joren_bribe_pass", title: "Access Purchased", ring: Ring.OUTER, text: "Joren weighs the pouch. 'Standard tariff. Move along before I change my mind.' He unlocks the heavy iron bars.", choices: [{ id: "enter_middle_bribe", text: "Pass Through", nextSceneId: "", effects: { setFlag: "passage_granted", closeDialogue: true } }] },

    // ---------------------------------------------------------
    // ACT II: THE CROSSING (MIDDLE RING)
    // ---------------------------------------------------------
    // NEW NPCs
    "kaelen_quest": {
        id: "kaelen_quest", title: "The Blacksmith", ring: Ring.MIDDLE, text: "Kaelen hammers a sword. 'Iron is weak today. Also, some beggar girl wants a lute fixed. You got it?'", npc: "Kaelen",
        choices: [
            { id: "kaelen_fix", text: "Here is the broken lute.", requirements: { item: "Broken Lute" }, nextSceneId: "kaelen_fix_res", effects: { removeItem: "Broken Lute", addItem: "Fixed Lute" } },
            { id: "kaelen_buy", text: "Buy Sword (50 Gold)", requirements: { money: 50 }, nextSceneId: "", effects: { wealth: -50, addItem: "Iron Sword", closeDialogue: true } },
            { id: "leave_kaelen", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }
        ]
    },
    "kaelen_fix_res": { id: "kaelen_fix_res", title: "Lute Fixed", ring: Ring.MIDDLE, text: "Kaelen grunts and fixes the neck with a metal band. 'Tell her to play loud.'", choices: [{ id: "l_kael", text: "Thanks", nextSceneId: "", effects: { closeDialogue: true } }] },

    "bruna_quest": {
        id: "bruna_quest", title: "The Baker", ring: Ring.MIDDLE, text: "Bruna is covered in flour. 'Fresh bread! 5 Gold a loaf!'", npc: "Bruna",
        choices: [
            { id: "bruna_buy", text: "Buy Bread (5 Gold)", requirements: { money: 5 }, nextSceneId: "", effects: { wealth: -5, addItem: "Fresh Bread", closeDialogue: true } },
            { id: "leave_bruna", text: "No thanks", nextSceneId: "", effects: { closeDialogue: true } }
        ]
    },

    "orin_quest": {
        id: "orin_quest", title: "The Scribe", ring: Ring.MIDDLE, text: "Orin squints at a scroll. 'The ink... it fades. I need the Ledger that spy stole. Do you have it?'", npc: "Orin",
        choices: [
            { id: "orin_give", text: "I have the Ledger.", requirements: { item: "Ledger" }, nextSceneId: "orin_read", effects: {} },
            { id: "leave_orin", text: "No.", nextSceneId: "", effects: { closeDialogue: true } }
        ]
    },
    "orin_read": { id: "orin_read", title: "The Truth", ring: Ring.MIDDLE, text: "Orin reads it. 'By the gods. The King didn't die naturally. He was poisoned. This... this changes everything.'", choices: [{ id: "l_orin", text: "Keep it safe", nextSceneId: "", effects: { closeDialogue: true } }] },

    "zyla_quest": {
        id: "zyla_quest", title: "Apprentice Mage", ring: Ring.MIDDLE, text: "Zyla mixes a potion. 'Eye of newt... no. I need a Rat Tail and a Red Flower. Bring them!'", npc: "Zyla",
        choices: [
            { id: "zyla_give", text: "Here (Tail + Flower)", requirements: { item: "Rat Tail", flag: "has_flower" }, nextSceneId: "zyla_mix", effects: { removeItem: "Rat Tail", addItem: "Mana Potion" } },
            { id: "leave_zyla", text: "I'll look.", nextSceneId: "", effects: { closeDialogue: true } }
        ]
    },
    "zyla_mix": { id: "zyla_mix", title: "Potion Brewed", ring: Ring.MIDDLE, text: "She mixes them. BOOM. 'Perfect! Here, take a sip.' You receive a Potion.", choices: [{ id: "l_zyla", text: "Thanks", nextSceneId: "", effects: { closeDialogue: true } }] },

    "rolan_quest": {
        id: "rolan_quest", title: "Drunk Knight", ring: Ring.MIDDLE, text: "Sir Rolan hiccups. 'I was a knight once. Lost my sword... in a bet. With Grask. Get it back... please.'", npc: "Sir Rolan",
        choices: [
            { id: "rolan_return", text: "Is this it? (Iron Sword)", requirements: { item: "Iron Sword" }, nextSceneId: "rolan_sober", effects: { removeItem: "Iron Sword", reputation: 20 } },
            { id: "leave_rolan", text: "Pathetic.", nextSceneId: "", effects: { closeDialogue: true } }
        ]
    },
    "rolan_sober": { id: "rolan_sober", title: "Redemption", ring: Ring.MIDDLE, text: "Rolan holds the sword. 'My father's blade. I... I will not drink today. Thank you.'", choices: [{ id: "l_rolan", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }] },

    // Fixed Martha Quest
    "martha_quest": {
        id: "martha_quest", title: "The Merchant Guild", ring: Ring.MIDDLE,
        text: "Martha Elen sits amidst silk. 'The Guild runs this ring. There is a cart of spices by the market. Sabotage it, and I will pay you.'",
        npc: "Martha Elen",
        choices: [
            { id: "martha_turn_in", text: "It is done.", requirements: { flag: "cart_sabotaged" }, nextSceneId: "martha_agree", effects: { wealth: 50, setFlag: "guild_favor" } },
            { id: "sabotage_refuse", text: "I'm not a thug.", nextSceneId: "martha_refuse", effects: { moralityValue: 5 } },
            { id: "leave_martha_wait", text: "On it.", nextSceneId: "", effects: { closeDialogue: true } }
        ]
    },
    "obj_cart": {
        id: "obj_cart", title: "Spice Cart", ring: Ring.MIDDLE, text: "A cart full of valuable spices.",
        choices: [
            { id: "cart_sabotage", text: "Dump it in the mud.", nextSceneId: "", effects: { setFlag: "cart_sabotaged", closeDialogue: true } },
            { id: "leave_cart", text: "Leave it.", nextSceneId: "", effects: { closeDialogue: true } }
        ]
    },
    "martha_agree": { id: "martha_agree", title: "Deal Struck", ring: Ring.MIDDLE, text: "'Excellent. The price of saffron just tripled. Here is your cut.'", choices: [{ id: "leave_martha", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }] },
    "martha_refuse": { id: "martha_refuse", title: "Deal Refused", ring: Ring.MIDDLE, text: "'Pity. Idealism is expensive in this city.' She waves you away.", choices: [{ id: "leave_martha_bad", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }] },

    "brell_quest": {
        id: "brell_quest", title: "Forbidden History", ring: Ring.MIDDLE, text: "Archivist Brell whispers. 'The King isn't the true heir. There are records in the Inner Ring. If you get me there, I can prove it.'", npc: "Brell",
        choices: [{ id: "brell_agree", text: "Interesting.", nextSceneId: "brell_pact", effects: { setFlag: "knows_secret" } }]
    },
    "brell_pact": { id: "brell_pact", title: "The Secret", ring: Ring.MIDDLE, text: "'Keep this safe. If the Crown finds out we know, we are both dead.'", choices: [{ id: "leave_brell", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }] },
    "caldus_quest": {
        id: "caldus_quest", title: "Order Above All", ring: Ring.MIDDLE, text: "Sergeant Caldus is inspecting weapons. 'The Fringe is leaking rebels. If you see any, report them.'", npc: "Sgt. Caldus",
        choices: [{ id: "report_rebels", text: "I know a few names. (Betrayal)", nextSceneId: "caldus_report", effects: { moralityValue: -15, reputation: 10, setFlag: "guard_ally" } }, { id: "deny_rebels", text: "I know nothing.", nextSceneId: "caldus_deny", effects: { moralityValue: 5 } }]
    },
    "caldus_report": { id: "caldus_report", title: "Names Given", ring: Ring.MIDDLE, text: "Caldus nods grimly. 'You've done a service to the Crown. We'll round them up tonight.'", choices: [{ id: "leave_caldus", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }] },
    "caldus_deny": { id: "caldus_deny", title: "Silence Kept", ring: Ring.MIDDLE, text: "'Keep your ears open. Loyalty pays better than silence.'", choices: [{ id: "leave_caldus_bad", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }] },
    "ledger_start": {
        id: "ledger_start", title: "The Whispered Ledger", ring: Ring.MIDDLE, text: "A shadowy figure bumps into you and drops a ledger. Picking it up, you see it details nobles diverting food from the Fringe to artificially raise prices.",
        choices: [{ id: "ledger_keep", text: "Keep it.", nextSceneId: "ledger_decision", effects: { addItem: "Ledger" } }]
    },
    "ledger_decision": {
        id: "ledger_decision", title: "Knowledge is Power", ring: Ring.MIDDLE, text: "What will you do with this proof of corruption?",
        choices: [
            { id: "ledger_public", text: "Post it in the square. (Revolutionary)", nextSceneId: "ledger_posted", effects: { moralityValue: 10, reputation: 20, setFlag: "hero_of_people" } },
            { id: "ledger_blackmail", text: "Blackmail the nobles. (Ambitious)", nextSceneId: "ledger_blackmailed", effects: { moralityValue: -20, wealth: 100, setFlag: "blackmailer" } },
            { id: "ledger_burn", text: "Burn it to protect the peace.", nextSceneId: "ledger_burned", effects: { moralityValue: 0, reputation: 5 } }
        ]
    },
    "ledger_posted": { id: "ledger_posted", title: "Truth Revealed", ring: Ring.MIDDLE, text: "By morning, the city is buzzing. The people call your name.", choices: [{ id: "leave_ledg", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }] },
    "ledger_blackmailed": { id: "ledger_blackmailed", title: "Hush Money", ring: Ring.MIDDLE, text: "A courier delivers a heavy bag of gold. The secret stays with you.", choices: [{ id: "leave_ledg2", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }] },
    "ledger_burned": { id: "ledger_burned", title: "Ashes", ring: Ring.MIDDLE, text: "You watch the pages turn to ash.", choices: [{ id: "leave_ledg3", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }] },
    "gate_middle": {
        id: "gate_middle", title: "The Golden Gate", ring: Ring.MIDDLE, text: "Captain Joren stands here now. 'You've made waves. Are you ready for the sharks?'", npc: "Cpt. Joren",
        choices: [
            { id: "gate_inner_rich", text: "Bribe heavily (100 Gold).", requirements: { money: 100 }, nextSceneId: "enter_inner", effects: { wealth: -100 } },
            { id: "gate_inner_hero", text: "[Hero] The people demand I pass.", requirements: { flag: "hero_of_people" }, nextSceneId: "enter_inner_hero", effects: {} },
            { id: "gate_inner_noble", text: "[Blackmail] I have an arrangement.", requirements: { flag: "blackmailer" }, nextSceneId: "enter_inner_noble", effects: {} },
            { id: "gate_inner_leave", text: "Not yet.", nextSceneId: "", effects: { closeDialogue: true } }
        ]
    },
    // Updated Effects: Sets 'passage_granted_inner'
    "enter_inner": { id: "enter_inner", title: "Unlocked", ring: Ring.MIDDLE, text: "Joren nods and turns the key. 'Welcome to the Crown District.'", choices: [{ id: "move_inner", text: "Pass Through", nextSceneId: "", effects: { setFlag: 'passage_granted_inner', closeDialogue: true } }] },
    "enter_inner_hero": { id: "enter_inner_hero", title: "The People's Champion", ring: Ring.MIDDLE, text: "Joren steps aside. 'They are chanting your name. Don't disappoint them.' He unlocks the gate.", choices: [{ id: "move_inner_h", text: "Pass Through", nextSceneId: "", effects: { setFlag: 'passage_granted_inner', closeDialogue: true } }] },
    "enter_inner_noble": { id: "enter_inner_noble", title: "A Dark Entry", ring: Ring.MIDDLE, text: "Joren sneers. 'They said you were coming. Go on, snake.' The gate creaks open.", choices: [{ id: "move_inner_n", text: "Pass Through", nextSceneId: "", effects: { setFlag: 'passage_granted_inner', closeDialogue: true } }] },

    // ---------------------------------------------------------
    // ACT III: THE CROWN DISTRICT (INNER RING)
    // ---------------------------------------------------------
    // NEW NPCs
    "ivy_quest": {
        id: "ivy_quest", title: "Royal Gardener", ring: Ring.INNER, text: "Ivy is pruning roses. 'These are boring. I hear there is a red flower in the Middle Ring plaza. Bring me one?'", npc: "Ivy",
        choices: [
            { id: "ivy_take", text: "I'll get it.", nextSceneId: "", effects: { setFlag: "has_flower", closeDialogue: true } }, // Should get from plaza technically, but simplified for flow
            { id: "leave_ivy", text: "I'm busy.", nextSceneId: "", effects: { closeDialogue: true } }
        ]
    },
    "pogo_quest": {
        id: "pogo_quest", title: "Sad Jester", ring: Ring.INNER, text: "Pogo sighs. 'The King doesn't laugh anymore. I need a new joke. A song, maybe? From the Fringe?'", npc: "Pogo",
        choices: [
            { id: "pogo_sing", text: "Sing Elara's Song.", requirements: { flag: "heard_elara" }, nextSceneId: "pogo_happy", effects: { reputation: 10 } },
            { id: "leave_pogo", text: "I'm not funny.", nextSceneId: "", effects: { closeDialogue: true } }
        ]
    },
    "pogo_happy": { id: "pogo_happy", title: "Laughter", ring: Ring.INNER, text: "Pogo giggles. 'Yes! The raw emotion! The filth! He will love it!'", choices: [{ id: "l_pogo", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }] },

    "valerius_quest": {
        id: "valerius_quest", title: "The Snob", ring: Ring.INNER, text: "Lord Valerius covers his nose. 'You smell of the outer rings. Don't touch me.'", npc: "Lord Valerius",
        choices: [
            { id: "valerius_rob", text: "Pickpocket him.", requirements: { statCheck: { stat: "moralityValue", value: 0, operator: "<" } }, nextSceneId: "valerius_robbed", effects: { wealth: 50, reputation: -10 } },
            { id: "leave_val", text: "Walk away.", nextSceneId: "", effects: { closeDialogue: true } }
        ]
    },
    "valerius_robbed": { id: "valerius_robbed", title: "Easy Mark", ring: Ring.INNER, text: "You bump into him and snag his purse. He doesn't even notice.", choices: [{ id: "l_val", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }] },

    "celeste_quest": {
        id: "celeste_quest", title: "The Artist", ring: Ring.INNER, text: "Celeste circles you. 'That scar... that desperation. Perfect. Stand still, I must paint you.'", npc: "Celeste",
        choices: [
            { id: "celeste_sit", text: "Pose for her.", nextSceneId: "celeste_done", effects: { reputation: 10, wealth: 20 } },
            { id: "leave_cel", text: "No.", nextSceneId: "", effects: { closeDialogue: true } }
        ]
    },
    "celeste_done": { id: "celeste_done", title: "Masterpiece", ring: Ring.INNER, text: "'Magnificent. I shall call it 'The Rotting Core'. Here is payment for your time.'", choices: [{ id: "l_cel", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }] },

    "shadow_quest": {
        id: "shadow_quest", title: "The Contact", ring: Ring.INNER, text: "The Shadow nods. 'You have Vane's package?'", npc: "The Shadow",
        choices: [
            { id: "shadow_give", text: "Here it is.", requirements: { item: "Smuggler's Package" }, nextSceneId: "shadow_done", effects: { removeItem: "Smuggler's Package", wealth: 100, setFlag: "spy_ally" } },
            { id: "leave_shad", text: "I don't have it.", nextSceneId: "", effects: { closeDialogue: true } }
        ]
    },
    "shadow_done": { id: "shadow_done", title: "Delivered", ring: Ring.INNER, text: "'Good. The network thanks you.' He vanishes into the hedges.", choices: [{ id: "l_shad", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }] },

    // Old Inner Quests
    "selthis_intro": {
        id: "selthis_intro", title: "The Advisor", ring: Ring.INNER, text: "Advisor Selthis awaits you. 'We watch everyone who enters. You have... potential. The King is weak. Forces gather to replace him. Where do you stand?'", npc: "Selthis",
        choices: [
            { id: "selthis_chaos", text: "Burn it all down.", nextSceneId: "selthis_res", effects: { moralityValue: -5 } },
            { id: "selthis_order", text: "I seek order.", nextSceneId: "selthis_res", effects: { moralityValue: 5 } },
            { id: "selthis_power", text: "I seek power.", nextSceneId: "selthis_res", effects: { moralityValue: -10 } }
        ]
    },
    "selthis_res": { id: "selthis_res", title: "Noted", ring: Ring.INNER, text: "Selthis writes in his notebook. 'We shall see if your actions match your words.'", choices: [{ id: "leave_selthis", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }] },
    "virelle_quest": {
        id: "virelle_quest", title: "The Countess", ring: Ring.INNER, text: "Countess Virelle sips wine. 'The Priest Dorian plans to dissolve the monarchy for a theocracy. If you... remove him... I can ensure you a title.'", npc: "Countess Virelle",
        choices: [
            { id: "virelle_claim_kill", text: "It is done. Dorian is dead.", requirements: { flag: "dead_dorian" }, nextSceneId: "virelle_agree_res", effects: { setFlag: "virelle_pact" } },
            { id: "virelle_agree", text: "I will deal with him.", nextSceneId: "virelle_wait", effects: {} }, 
            { id: "virelle_refuse", text: "I play no part in murder.", nextSceneId: "virelle_refuse_res", effects: {} }
        ]
    },
    "virelle_wait": { id: "virelle_wait", title: "Waiting", ring: Ring.INNER, text: "'Then go. Return when the deed is done.'", choices: [{ id: "leave_vir_wait", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }] },
    "virelle_agree_res": { id: "virelle_agree_res", title: "A Toast", ring: Ring.INNER, text: "'To the future.' She raises her glass. 'You are useful indeed.'", choices: [{ id: "leave_vir", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }] },
    "virelle_refuse_res": { id: "virelle_refuse_res", title: "Dismissed", ring: Ring.INNER, text: "'How boring.' She turns her back to you.", choices: [{ id: "leave_vir2", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }] },
    "dorian_quest": {
        id: "dorian_quest", title: "The High Priest", ring: Ring.INNER, text: "Dorian prays. 'The Countess poisons the King's mind. Help me expose her sins, and we shall cleanse this city.'", npc: "Priest Dorian",
        choices: [{ id: "dorian_agree", text: "She is corrupt. I'll help.", nextSceneId: "dorian_agree_res", effects: { setFlag: "dorian_pact" } }, { id: "dorian_ignore", text: "Pray for yourself.", nextSceneId: "dorian_ignore_res", effects: {} }]
    },
    "dorian_agree_res": { id: "dorian_agree_res", title: "Blessed", ring: Ring.INNER, text: "'The Light guides you.'", choices: [{ id: "leave_dor", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }] },
    "dorian_ignore_res": { id: "dorian_ignore_res", title: "Prayers Continued", ring: Ring.INNER, text: "Dorian returns to his chants, ignoring you.", choices: [{ id: "leave_dor2", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }] },
    "elion_quest": {
        id: "elion_quest", title: "The Idealist Prince", ring: Ring.INNER, text: "Prince Elion looks out at the city. 'My father ignores the suffering. I want to tear down the walls between the rings. Will you stand with me?'", npc: "Prince Elion",
        choices: [
            { id: "elion_support", text: "Yes. One city, equal for all.", nextSceneId: "elion_supp_res", effects: { moralityValue: 20, setFlag: "elion_ally" } },
            { id: "elion_mock", text: "Idealism feeds no one.", nextSceneId: "elion_mock_res", effects: { moralityValue: -5 } }
        ]
    },
    "elion_supp_res": { id: "elion_supp_res", title: "An Alliance", ring: Ring.INNER, text: "'Then we are brothers in this cause. Be ready.'", choices: [{ id: "leave_eli", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }] },
    "elion_mock_res": { id: "elion_mock_res", title: "Sorrow", ring: Ring.INNER, text: "'Then you are just like the rest of them.'", choices: [{ id: "leave_eli2", text: "Leave", nextSceneId: "", effects: { closeDialogue: true } }] },
    "king_intro": {
        id: "king_intro", title: "The Dying King", ring: Ring.INNER, 
        text: "King Aurelius sits slumped on the golden throne, his skin ashen and breath rattling in his chest. He looks at you with ancient, feverish eyes. 'I have watched you... climbing from the filth of the Fringe to these marble halls. The city bleeds, stranger. My strength fails, and the wolves circle my door. You have come to end it, haven't you? To take my crown... and my burden.'", 
        npc: "King Aurelius",
        choices: [{ id: "king_talk", text: "Step forward.", nextSceneId: "finale_start" }]
    },
    "finale_start": {
        id: "finale_start", title: "The Coronation Trial", ring: Ring.INNER, text: "The court is assembled. Selthis, Virelle, Dorian, and Elion watch. The King's hand goes limp. The Crown slides from his head. The moment has come.", npc: "King Aurelius",
        choices: [
            { id: "fin_elion", text: "[Benevolent] Support Prince Elion's reform.", requirements: { flag: "elion_ally" }, nextSceneId: "ending_hero" },
            { id: "fin_seize", text: "[Ruthless] Seize the Crown for yourself.", requirements: { statCheck: { stat: "moralityValue", value: -10, operator: "<" } }, nextSceneId: "ending_tyrant" },
            { id: "fin_council", text: "[Neutral] Form a Ruling Council.", nextSceneId: "ending_neutral" },
            { id: "fin_fail", text: "Hesitate.", nextSceneId: "ending_imprisoned" }
        ]
    },
    "ending_hero": { id: "ending_hero", title: "The People's King", ring: Ring.INNER, text: "You stood with Elion. The walls came down. It was hard, but Aurelia is healing.", choices: [{id: "reset", text: "Play Again", nextSceneId: "start", effects: { gameEnd: true }}] },
    "ending_tyrant": { id: "ending_tyrant", title: "The Tyrant", ring: Ring.INNER, text: "You killed them all. The throne is cold, but it is yours.", choices: [{id: "reset", text: "Play Again", nextSceneId: "start", effects: { gameEnd: true }}] },
    "ending_neutral": { id: "ending_neutral", title: "The Reluctant Crown", ring: Ring.INNER, text: "You balanced the factions. Peace remains, but so does the poverty. You are a stable ruler, if not a loved one.", choices: [{id: "reset", text: "Play Again", nextSceneId: "start", effects: { gameEnd: true }}] },
    "ending_imprisoned": { id: "ending_imprisoned", title: "Imprisoned", ring: Ring.INNER, text: "Weakness is not forgiven in the Inner Ring.", choices: [{id: "reset", text: "Play Again", nextSceneId: "start", effects: { gameEnd: true }}] },
    "ending_death": { id: "ending_death", title: "Death", ring: Ring.OUTER, text: "You died.", choices: [{id: "reset", text: "Play Again", nextSceneId: "start", effects: { gameEnd: true }}] }
  }
};
