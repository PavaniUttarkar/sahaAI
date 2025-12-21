require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testAI() {
    console.log("Testing Gemini API...");
    console.log("API Key present:", !!process.env.GEMINI_API_KEY);

    const modelsToTry = ["gemini-2.0-flash"];

    for (const modelName of modelsToTry) {
        console.log(`\nTrying model: ${modelName}...`);
        try {
            const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
            const model = genAI.getGenerativeModel({ model: modelName });

            const chat = model.startChat({
                history: [
                    { role: "user", parts: [{ text: "Hello" }] },
                    { role: "model", parts: [{ text: "Hi" }] }
                ]
            });

            const result = await chat.sendMessage("Status?");
            console.log(`✅ SUCCESS with ${modelName}! Response:`, result.response.text());
            return; // Exit on success
        } catch (error) {
            console.log(`❌ FAILED with ${modelName}: ${error.status || error.message}`);
        }
    }
    console.log("All models failed.");
}

testAI();
