import express from 'express';
import { createClient } from "redis";

const app = express();

app.use(express.json());

const client = createClient(); 
client.on('error', (err) => console.log(`Redis client error: ${err}`));

app.get('/', (req, res) => {
    res.status(200).send("Hii there!")
});

app.post('/submit', async (req, res) => {
    const { userId, problemId, code, language } = req.body;
    try {
        await client.lPush('problems', JSON.stringify({userId, problemId, code, language}));
        res.status(200).send('The response has been stored in the messaging queue!');
    } catch (error) {
        console.error("Redis error:", error);
        res.status(500).send("Failed to store submission.");
    }
});

async function startServer() {
    try {
        await client.connect();
        console.log('The client connected to the redis!')
        app.listen(3000, () => {
            console.log("The app is running on port 3000");
        })
    } catch(err) {
        console.log('There has been an error: ', err);
    }
}

startServer();

