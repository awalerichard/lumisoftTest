const TELNYX_SAMPLE_RATE = 8000;
const BITS_PER_SAMPLE = 16;
const NUM_CHANNELS = 1;

function decodeTelnyxMediaPayload(payloadBase64) {
  if (!payloadBase64) {
    return Buffer.alloc(0);
  }

  return Buffer.from(payloadBase64, 'base64');
}

function createWavHeader(dataLength, {
  sampleRate = TELNYX_SAMPLE_RATE,
  channels = NUM_CHANNELS,
  bitsPerSample = BITS_PER_SAMPLE,
} = {}) {
  const header = Buffer.alloc(44);
  const byteRate = sampleRate * channels * (bitsPerSample / 8);
  const blockAlign = channels * (bitsPerSample / 8);

  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataLength, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM format
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(dataLength, 40);

  return header;
}

function pcmToWavBuffer(pcmBuffer, options = {}) {
  const header = createWavHeader(pcmBuffer.length, options);
  return Buffer.concat([header, pcmBuffer]);
}

module.exports = {
  decodeTelnyxMediaPayload,
  pcmToWavBuffer,
};
