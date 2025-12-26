const http = require("http");
const dotenv = require("dotenv");
const app = require("./app");
const {Server} = require('socket.io'); 
const { init } = require("./sockets/socket");
const connectDB = require("./config/db");

dotenv.config();

const port = process.env.PORT || 3000;
const server = http.createServer(app);

const  io = new Server (server, {
  cors: {
    origin: ["https://localhost:3000"]
  }
}); 



// Initialize Socket.IO
init(server);



server.listen(port,  async ()  => {
   await connectDB(); 
  console.log(`✅ Server running on http://localhost:${port}`);
}).on('error',()=>{console.log('something went wrong'); });

module.exports = {io , server};