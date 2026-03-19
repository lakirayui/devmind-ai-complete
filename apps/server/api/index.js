import { exec } from 'child_process';
import fs from 'fs';
import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Middleware para parsear JSON
function parseBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => (data += chunk));
    req.on('end', () => {
      try {
        resolve(JSON.parse(data));
      } catch {
        resolve({});
      }
    });
    req.on('error', reject);
  });
}

// Handler para /api/run
async function handleRun(req, res) {
  const body = await parseBody(req);
  const { code } = body;
  
  fs.writeFileSync('/tmp/temp.js', code);
  exec('node /tmp/temp.js', (err, stdout, stderr) => {
    if (err) {
      return res.json({ output: stderr });
    }
    res.json({ output: stdout });
  });
}

// Handler para /api/ai/chat
async function handleAiChat(req, res) {
  const body = await parseBody(req);
  const { message, code } = body;
  
  try {
    const r = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are a coding assistant' },
        { role: 'user', content: `${message}\nCode:\n${code}` }
      ]
    });
    res.json({ reply: r.choices[0].message.content });
  } catch (error) {
    res.json({ reply: 'AI error or missing key: ' + error.message });
  }
}

// Handler para /api/agent
async function handleAgent(req, res) {
  const body = await parseBody(req);
  const { command, code } = body;
  
  try {
    const r = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are a coding agent' },
        { role: 'user', content: `Command:${command}\nCode:${code}` }
      ]
    });
    res.json({ result: r.choices[0].message.content });
  } catch (error) {
    res.json({ result: 'Agent error: ' + error.message });
  }
}

// Vercel Function Handler
export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');
  
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  const path = req.url.split('?')[0];

  if (path === '/api/run' && req.method === 'POST') {
    return handleRun(req, res);
  } else if (path === '/api/ai/chat' && req.method === 'POST') {
    return handleAiChat(req, res);
  } else if (path === '/api/agent' && req.method === 'POST') {
    return handleAgent(req, res);
  } else {
    res.status(404).json({ error: 'Not found' });
  }
}
