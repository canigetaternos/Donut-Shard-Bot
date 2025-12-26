const mineflayer = require('mineflayer');

// Mengambil nama dari argument (untuk master script) atau default
const username = process.argv[2] || `User_Test`;
const password = "/register 090607daffa 090607daffa"; // Password kamu
const loginCmd = "/login 090607daffa";

let bot;
let hasJoinedSMP = false;
let isWaitingForAfkMenu = false;
let shardInterval = null;

function createBot() {
    console.log(` [SYSTEM] Menjalankan Bot: ${username}`);
    
    bot = mineflayer.createBot({
        host: 'play.kampungeles.id',
        username: username,
        version: '1.20.1',
        // auth: 'offline' // Otomatis mode cracked
    });

    // --- FITUR AUTO REGISTER/LOGIN (TITLE & CHAT) ---
    bot.on('title', (text) => {
        const titleText = text.toLowerCase();
        if (titleText.includes("register")) {
            console.log(` [AUTH] Mendeteksi Title Register. Mendaftarkan...`);
            bot.chat(password);
        } else if (titleText.includes("login")) {
            console.log(` [AUTH] Mendeteksi Title Login. Masuk...`);
            bot.chat(loginCmd);
        }
    });

    bot.on('message', (jsonMsg) => {
        const message = jsonMsg.toString();
        const msgLower = message.toLowerCase();

        // Monitor Chat khusus Register/Login
        if (msgLower.includes("/register") && !msgLower.includes("090607daffa")) {
            bot.chat(password);
        } else if (msgLower.includes("/login") && !msgLower.includes("090607daffa")) {
            bot.chat(loginCmd);
        }

        // Monitor Shard
        if (message.toLowerCase().includes('shard')) {
            console.log(` [${username}] INFO: ${message.trim()}`);
        }
        
        if (message.includes("Unable to connect to donutsmp. Max retries reached")) {
            joinSMPProcedure();
        }
    });

    bot.on('spawn', () => {
        console.log(` [${username}] Spawned di server.`);
        if (!hasJoinedSMP) joinSMPProcedure();
    });

    function joinSMPProcedure() {
        hasJoinedSMP = false; 
        setTimeout(() => {
            if (bot.inventory) {
                bot.setQuickBarSlot(0); 
                bot.activateItem(); 
            }
        }, 5000);
    }

    bot.on('windowOpen', async (window) => {
        if (!hasJoinedSMP) {
            setTimeout(async () => {
                try {
                    await bot.clickWindow(13, 0, 0);
                    hasJoinedSMP = true;
                    bot.once('spawn', () => {
                        setTimeout(() => { 
                            isWaitingForAfkMenu = true; 
                            bot.chat('/afk'); 
                        }, 7000);
                    });
                } catch (e) {}
            }, 2000);
        } 
        else if (isWaitingForAfkMenu) {
            setTimeout(async () => {
                try {
                    await bot.clickWindow(0, 0, 0);
                    isWaitingForAfkMenu = false;
                    startShardScanner();
                } catch (e) {}
            }, 3000);
        }
    });

    function startShardScanner() {
        if (shardInterval) clearInterval(shardInterval);
        shardInterval = setInterval(() => {
            if (!bot.scoreboard) return;
            for (const name in bot.scoreboard) {
                const sb = bot.scoreboard[name];
                if (!sb || !sb.itemsMap) continue;
                Object.values(sb.itemsMap).forEach(item => {
                    const text = item.displayName.toString();
                    if (text.toLowerCase().includes('shard')) {
                        console.log(` > [${username}] SCOREBOARD: ${text}`);
                    }
                });
            }
        }, 60000);
    }

    bot.on('end', () => setTimeout(createBot, 15000));
    bot.on('error', (err) => console.log(` [${username}-ERR] ${err.message}`));
}

createBot();