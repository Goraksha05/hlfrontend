const testSocket = io('http://localhost:5000', {
  transports: ['websocket']
});

testSocket.on('connect', () => {
  console.log('Connected!', testSocket.id);
});
