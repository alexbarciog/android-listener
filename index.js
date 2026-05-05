require('dotenv').config();
const net = require('net');
const dgram = require('dgram');
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

const TCP_PORT = parseInt(process.env.TCP_PORT || '5000');
const UDP_PORT = parseInt(process.env.UDP_PORT || '5001');

async function logPacket(data) {
  const { error } = await supabase
    .from('agroid_raw_packets')
    .insert({
      ...data,
      received_at: new Date().toISOString(),
    });
  if (error) console.error('[Supabase] Eroare:', error.message);
}

// TCP Server
const tcpServer = net.createServer((socket) => {
  const src = `${socket.remoteAddress}:${socket.remotePort}`;
  console.log(`[TCP] Conexiune noua: ${src}`);

  socket.on('data', async (buf) => {
    console.log(`[TCP] Pachet de la ${src} | ${buf.length} bytes | HEX: ${buf.toString('hex')}`);
    await logPacket({
      protocol: 'TCP',
      source_ip: socket.remoteAddress,
      source_port: socket.remotePort,
      raw_hex: buf.toString('hex'),
      raw_ascii: buf.toString('utf8').replace(/[^\x20-\x7E]/g, '.'),
      raw_base64: buf.toString('base64'),
      size_bytes: buf.length,
    });
  });

  socket.on('error', (err) => console.error(`[TCP] Eroare ${src}:`, err.message));
  socket.on('close', () => console.log(`[TCP] Inchis: ${src}`));
});

tcpServer.listen(TCP_PORT, '0.0.0.0', () => {
  console.log(`[TCP] Asculta pe portul ${TCP_PORT}`);
});

// UDP Server
const udpServer = dgram.createSocket('udp4');

udpServer.on('message', async (buf, rinfo) => {
  console.log(`[UDP] Pachet de la ${rinfo.address}:${rinfo.port} | ${buf.length} bytes | HEX: ${buf.toString('hex')}`);
  await logPacket({
    protocol: 'UDP',
    source_ip: rinfo.address,
    source_port: rinfo.port,
    raw_hex: buf.toString('hex'),
    raw_ascii: buf.toString('utf8').replace(/[^\x20-\x7E]/g, '.'),
    raw_base64: buf.toString('base64'),
    size_bytes: buf.length,
  });
});

udpServer.bind(UDP_PORT, '0.0.0.0', () => {
  console.log(`[UDP] Asculta pe portul ${UDP_PORT}`);
});

console.log('AGRO-ID Listener pornit.');
