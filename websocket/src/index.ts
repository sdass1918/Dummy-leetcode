import { Server } from 'socket.io';
import { createClient } from 'redis';

const io = new Server(8080);

const subscriber = createClient();

subscriber.on('error', (err) => {
    console.log(err);
});

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);
});

async function startServer() {

    await subscriber.connect();

    await subscriber.subscribe(
        'solutions',
        (message) => {

            const parsedMessage =
                JSON.parse(message);

            io.emit(
                'solution',
                parsedMessage
            );
        }
    );

    console.log(
        'WebSocket server listening'
    );
}

startServer();