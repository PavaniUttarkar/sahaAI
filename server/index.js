require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const DB_FILE = path.join(__dirname, 'db.json');

// --- DATABASE HELPERS ---
if (!fs.existsSync(DB_FILE)) {
    const initialData = { journals: [], reminders: [], users: [], caregivers: [] };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
}
const readDB = () => JSON.parse(fs.readFileSync(DB_FILE));
const writeDB = (data) => fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));

// --- AI SETUP ---
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
// Fix: Use 'gemini-flash-latest' for best availability
const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

console.log("AI Configured with Key:", process.env.GEMINI_API_KEY ? "Present" : "MISSING");

// ... (keep getBasePrompt and others) ...

// 1. AI Process Endpoint
app.post('/api/process', async (req, res) => {
    const { text, userId = 'default' } = req.body;
    console.log(`\n📥 REQ RECEIVED: "${text}" (Lang: ${req.body.language || 'detect'})`);

    if (!text) return res.status(400).json({ error: "No text" });

    try {
        if (!sessions[userId] || sessions[userId].length < 2) {
            sessions[userId] = [
                { role: "user", parts: [{ text: getBasePrompt() }] },
                { role: "model", parts: [{ text: "Hello Martha, I'm here and listening." }] }
            ];
        }

        const chat = model.startChat({ history: sessions[userId] });
        const result = await chat.sendMessage(text);
        const rawResponse = result.response.text();

        let parsedResponse;
        try {
            const cleanJson = rawResponse.replace(/```json/g, '').replace(/```/g, '').trim();
            parsedResponse = JSON.parse(cleanJson);
        } catch (e) {
            parsedResponse = { response: rawResponse, action: "NONE", mood: "neutral" };
        }

        sessions[userId].push({ role: "user", parts: [{ text }] });
        sessions[userId].push({ role: "model", parts: [{ text: rawResponse }] });

        // Automated Database Management
        const db = readDB();
        if (parsedResponse.action === "LOG_JOURNAL") {
            const entryText = parsedResponse.journalSummary || text;
            db.journals = db.journals || [];
            db.journals.unshift({ id: Date.now(), date: new Date(), text: entryText, mood: parsedResponse.mood });
            writeDB(db);
        } else if (parsedResponse.action === "UPDATE_MEMORY" && parsedResponse.memoryUpdate) {
            db.memoryJournal = db.memoryJournal || [];
            db.memoryJournal.push(parsedResponse.memoryUpdate);
            if (db.memoryJournal.length > 30) db.memoryJournal.shift();
            writeDB(db);
        } else if (parsedResponse.action === "AUTO_REMINDER" && parsedResponse.reminder) {
            db.reminders = db.reminders || [];
            const rTime = new Date(parsedResponse.reminder.time).getTime();
            if (!isNaN(rTime)) {
                db.reminders.push({
                    id: Date.now(),
                    title: parsedResponse.reminder.title,
                    time: rTime,
                    type: "voice_auto"
                });
                writeDB(db);
            }
        }

        res.json(parsedResponse);

    } catch (error) {
        console.error("AI GLITCH:", error.message);
        const db = readDB();
        const next = (db.reminders || []).sort((a, b) => a.time - b.time)[0];
        const fallbacks = [
            `I'm listening, Martha. Just checking my notes...`,
            `One moment Martha, let me look that up for you.`,
            `I see everything, Martha. Your next appointment is ${next?.title || 'not set yet'}.`
        ];
        res.json({ response: fallbacks[Math.floor(Math.random() * fallbacks.length)], action: "NONE", mood: "neutral", mocked: true });
    }
});

// 2. Auth (Simple Mock for Hackathon)
app.post('/api/auth/login', (req, res) => {
    const { email } = req.body;
    // Mock user lookup
    if (email.includes('caregiver')) {
        res.json({ id: 1, name: "Sarah Miller", role: "caregiver" });
    } else {
        res.json({ id: 2, name: "Martha", role: "patient" });
    }
});

// 3. Data Endpoints
app.get('/api/journal', (req, res) => {
    const db = readDB();
    res.json(db.journals || db.journal || []);
});

app.post('/api/journal', (req, res) => {
    const { text, date, mood } = req.body;
    const db = readDB();
    db.journals = db.journals || db.journal || [];
    const newEntry = {
        id: Date.now(),
        text,
        date: date || new Date().toISOString(),
        mood: mood || 'neutral'
    };
    db.journals.unshift(newEntry);
    writeDB(db);
    res.json(newEntry);
});

app.put('/api/journal/:id', (req, res) => {
    const { id } = req.params;
    const { text, date, mood } = req.body;
    const db = readDB();
    db.journals = db.journals || db.journal || [];
    const index = db.journals.findIndex(j => String(j.id) === String(id));

    if (index !== -1) {
        db.journals[index] = { ...db.journals[index], text, date, mood };
        writeDB(db);
        res.json({ success: true });
    } else {
        res.status(404).json({ error: "Entry not found" });
    }
});

app.get('/api/reminders', (req, res) => {
    res.json(readDB().reminders || []);
});

app.post('/api/reminders', (req, res) => {
    const db = readDB();
    db.reminders = db.reminders || [];
    const newReminder = {
        ...req.body,
        id: req.body.id || Date.now(),
        status: req.body.status || 'pending'
    };
    db.reminders.push(newReminder);
    writeDB(db);
    res.json(newReminder);
});

app.put('/api/reminders/:id', (req, res) => {
    const { id } = req.params;
    const db = readDB();
    db.reminders = db.reminders || [];
    const index = db.reminders.findIndex(r => String(r.id) === String(id));

    if (index !== -1) {
        db.reminders[index] = { ...db.reminders[index], ...req.body };
        writeDB(db);
        res.json({ success: true, reminder: db.reminders[index] });
    } else {
        res.status(404).json({ error: "Reminder not found" });
    }
});

app.delete('/api/reminders/:id', (req, res) => {
    const { id } = req.params;
    const db = readDB();
    db.reminders = db.reminders || [];
    const filtered = db.reminders.filter(r => String(r.id) !== String(id));

    if (filtered.length !== db.reminders.length) {
        db.reminders = filtered;
        writeDB(db);
        res.json({ success: true });
    } else {
        res.status(404).json({ error: "Reminder not found" });
    }
});

app.get('/api/caregivers', (req, res) => {
    res.json(readDB().caregivers || []);
});

app.post('/api/caregivers', (req, res) => {
    const db = readDB();
    db.caregivers = db.caregivers || [];
    db.caregivers.push({ ...req.body, id: Date.now() });
    writeDB(db);
    res.json({ success: true });
});

app.delete('/api/caregivers/:id', (req, res) => {
    const { id } = req.params;
    const db = readDB();
    db.caregivers = db.caregivers || [];
    const filtered = db.caregivers.filter(c => String(c.id) !== String(id));

    if (filtered.length !== db.caregivers.length) {
        db.caregivers = filtered;
        writeDB(db);
        res.json({ success: true });
    } else {
        res.status(404).json({ error: "Caregiver not found" });
    }
});

app.get('/api/settings', (req, res) => {
    res.json(readDB().settings || {
        profile: {
            fullName: 'Martha Miller',
            nickname: 'Martha',
            emergencyContacts: [
                { name: '', phone: '' },
                { name: '', phone: '' }
            ],
            language: 'English (US)',
            dialect: 'None'
        },
        cognitive: {
            fallDetection: true,
            wandering: true,
            distressVoice: true,
            missedMedication: true,
            morningWakeUp: true
        }
    });
});

app.post('/api/settings', (req, res) => {
    const db = readDB();
    db.settings = { ...db.settings, ...req.body };
    writeDB(db);
    res.json({ success: true, settings: db.settings });
});

app.listen(PORT, () => {
    console.log(`CCSA Brain running on port ${PORT}`);
});
