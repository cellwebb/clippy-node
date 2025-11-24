#!/usr/bin/env node

/**
 * 🌅 Vaporwave Web Demo Server
 * 
 * Starts a simple web server to showcase the HTML vaporwave interface
 */

import { createServer } from 'http';
import { readFileSync } from 'fs';
import { join } from 'path';

const PORT = parseInt(process.env.PORT || '3001');
const HTML_FILE = join(__dirname, '../ui/vaporwave-web.html');

const server = createServer((req, res) => {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  try {
    if (req.url === '/' || req.url === '/index.html') {
      // Serve the HTML file
      const html = readFileSync(HTML_FILE, 'utf8');
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(html);
    } else if (req.url === '/style.css') {
      // Serve the CSS file
      const css = readFileSync(HTML_FILE.replace('.html', '-styles.css'), 'utf8');
      res.writeHead(200, { 'Content-Type': 'text/css' });
      res.end(css);
    } else if (req.url === '/api/chat' && req.method === 'POST') {
      // Handle chat API requests
      let body = '';
      req.on('data', chunk => {
        body += chunk.toString();
      });
      
      req.on('end', () => {
        try {
          const { message } = JSON.parse(body);
          const response = generateVaporwaveResponse(message);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ response }));
        } catch (error) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Invalid request' }));
        }
      });
    } else {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
    }
  } catch (error) {
    console.error('Server error:', error);
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end('500 Internal Server Error');
  }
});

function generateVaporwaveResponse(message: string): string {
  const msg = message.toLowerCase();
  
  if (msg.includes('help')) {
    return `🌅 **Vaporwave Commands Available:**
    
⚡ **help** - Show this retro-futuristic guide
🎮 **status** - Display system vaporwave status  
👾 **glitch** - Activate glitch mode
🌅 **chrome** - Toggle chrome text effects
💾 **clear** - Clear the terminal with style
📀 **any coding question** - I'll help with vaporwave vibes!

**Ride the digital waves into coding perfection!** 🌊`;
  }
  
  if (msg.includes('status')) {
    return `📊 **Vaporwave System Status:**
    
🌆 **Professional Mode:** MAXIMUM NOSTALGIA
📀 **Technical Depth:** RETRO-FUTURISTIC 
✨ **Vaporwave Effects:** ENGAGED
⚡ **Glitch Mode:** ${Math.random() > 0.5 ? 'ACTIVE' : 'STANDBY'}
👾 **Chrome Text:** SHIMMERING
🌅 **CRT Scanlines:** ENABLED
🎮 **Retro Synthesizer:** TUNED TO 1987

**All systems operational in the digital void!** 👀📎`;
  }
  
  if (msg.includes('code') || msg.includes('help me code')) {
    return `📀 **Retro-Futuristic Coding Assistance!**

I'm ready to help you write code with maximum nostalgic vibes! Whether you need:

🔧 **Bug fixes** with 80s arcade precision
📝 **Functions** that shimmer like neon lights  
⚡ **Optimization** powered by synthesizer energy
🌅 **Architecture** with vaporwave elegance

What coding challenge can we solve together in the digital realm? 👾

Remember: **Every line of code is a chance to add more retro-futuristic style!**`;
  }
  
  return `🌅 **Riding the digital waves...** 

That's an interesting query from the vaporwave dimension! 

Let me process that through my retro-futuristic neural networks... 📊

In the meantime, would you like to know about the aesthetic beauty of well-structured code? It's like a perfectly synthesized melody! 🎹`;
}

// Start the server
server.listen(PORT, () => {
  console.log('');
  console.log('🌅 V A P O R W A V E   W E B   S E R V E R 🌅');
  console.log('');
  console.log(`⚡ Server running at: http://localhost:${PORT}`);
  console.log(`📀 Open your browser and ride the digital waves!`);
  console.log(`👾 Vaporwave interface loaded with maximum nostalgia!`);
  console.log(`🌅 Press Ctrl+C to stop the server`);
  console.log('');
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('');
  console.log('🌅 Shutting down vaporwave server... Thanks for the psychedelic journey!');
  console.log('');
  process.exit(0);
});

export { server };