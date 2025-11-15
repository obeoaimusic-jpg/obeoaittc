import { Blob } from '@google/genai';

/**
 * Decodes a base64 string into a Uint8Array.
 * This is necessary to convert the API's string response into binary data.
 */
export function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

/**
 * Encodes a Uint8Array into a base64 string.
 */
export function encode(bytes: Uint8Array): string {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Creates a PCM Blob for the Live API from Float32Array microphone data.
 */
export function createPcmBlob(data: Float32Array): Blob {
  const l = data.length;
  const int16 = new Int16Array(l);
  // Convert Float32Array to Int16Array
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
}


/**
 * Decodes raw PCM audio data (as a Uint8Array) into a playable AudioBuffer for playback.
 * The browser's native `decodeAudioData` is for file formats like MP3/WAV, not raw samples.
 * @param data The raw 16-bit PCM audio data.
 * @param ctx The AudioContext to use for creating the buffer.
 * @returns A promise that resolves to an AudioBuffer.
 */
export async function decodePcmData(data: Uint8Array, ctx: AudioContext): Promise<AudioBuffer> {
  // The raw data is 16-bit signed integers. We create a view on the buffer to read them.
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length; // Assuming mono audio (1 channel)
  const numChannels = 1;
  
  // Create an AudioBuffer with the correct dimensions and sample rate from the context.
  const buffer = ctx.createBuffer(numChannels, frameCount, ctx.sampleRate);
  const channelData = buffer.getChannelData(0);

  // Copy the PCM data into the AudioBuffer, converting from a 16-bit integer to a -1.0 to 1.0 float.
  for (let i = 0; i < frameCount; i++) {
    channelData[i] = dataInt16[i] / 32768.0;
  }
  return buffer;
}