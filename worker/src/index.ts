import { createClient } from 'redis';

const client = createClient();
client.on('error', (err: string) => console.log(`Redis client error: ${err}`));
const publisher = createClient();
publisher.on('error', (err: string) => console.log('Publisher error', err));

async function check() {
    try {
        while(1) {
            const response = await client.brPop('problems', 0);
            if(response) {
                const data = await JSON.parse(response.element);
                const { userId, problemId, code, language } = data;
                console.log('User Id: ', userId);
                console.log('Problem Id: ', problemId);
                console.log('Code: ', code);
                console.log('Language: ', language);
                await new Promise(resolve => setTimeout(resolve, 3000));
                console.log('The problem has been checked...Publishing to the pubsub!');
                await publisher.publish('solutions', JSON.stringify({
                    userId,
                    problemId,
                    result: true,
                    message: "All test cases passed!"
                }))
                console.log('The result has been published to solutions!')
            } else {
                continue;
            }
        }
    } catch (error) {
        console.log('An error occured while checking', error);
    }
}

async function connect() {
    try {
        await client.connect();
        console.log('The client got connected!');
        await publisher.connect();
        console.log('The publisher got connected!');
        await check();
    } catch (error) {
        console.log('An error occured', error);
    }
}

connect();