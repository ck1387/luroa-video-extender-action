#!/usr/bin/env node
import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const ASPECT_RATIOS = {
  '16:9': { k1: [1024, 576], k2: [2048, 1152], k4: [4096, 2304], video768: [1366, 768] },
  '9:16': { k1: [576, 1024], k2: [1152, 2048], k4: [2304, 4096], video768: [768, 1366] },
  '1:1':  { k1: [1024, 1024], k2: [2048, 2048], k4: [4096, 4096], video768: [768, 768] },
  '4:3':  { k1: [1024, 768], k2: [2048, 1536], k4: [4096, 3072], video768: [1024, 768] },
  '3:4':  { k1: [768, 1024], k2: [1536, 2048], k4: [3072, 4096], video768: [768, 1024] },
  '21:9': { k1: [1024, 439], k2: [2048, 878], k4: [4096, 1755], video768: [1792, 768] },
  '3:2':  { k1: [1024, 683], k2: [2048, 1365], k4: [4096, 2731], video768: [1152, 768] },
  '2:3':  { k1: [683, 1024], k2: [1365, 2048], k4: [2731, 4096], video768: [768, 1152] },
};

const safeQuote = (p) => `"${String(p || '').replace(/(["\\$`])/g, '\\$1')}"`;

export function buildFfmpegCommand({ mode = 'tail-frame', input = 'clip-1.mp4', output = 'last-frame.jpg', start = 0, duration = 6, width = 540 } = {}) {
  switch (mode) {
    case 'tail-frame':
      return `ffmpeg -sseof -0.1 -i ${safeQuote(input)} -frames:v 1 -q:v 2 ${safeQuote(output)}`;
    case 'trim':
      return `ffmpeg -ss ${Number(start) || 0} -t ${Number(duration) || 6} -i ${safeQuote(input)} -c copy ${safeQuote(output)}`;
    case 'stitch': {
      const files = String(input).split(',').map((s) => s.trim()).filter(Boolean);
      const inputs = files.map((f) => `-i ${safeQuote(f)}`).join(' ');
      const streams = files.map((_, i) => `[${i}:v:0][${i}:a:0]`).join('');
      return `ffmpeg ${inputs} -filter_complex "${streams}concat=n=${files.length}:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -crf 18 -c:a aac -b:a 192k ${safeQuote(output)}`;
    }
    case 'audio-mp3':
      return `ffmpeg -i ${safeQuote(input)} -vn -c:a libmp3lame -b:a 192k ${safeQuote(output)}`;
    case 'gif-loop':
      return `ffmpeg -ss ${Number(start) || 0} -t ${Number(duration) || 5} -i ${safeQuote(input)} -vf "fps=15,scale=${Number(width) || 540}:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=256[p];[s1][p]paletteuse" -loop 0 ${safeQuote(output)}`;
    default:
      throw new Error(`Unsupported mode: ${mode}`);
  }
}

export function buildExtensionPrompt({
  cameraMove = 'continue smooth forward dolly from final frame',
  subjectAction = 'subject maintains gaze and completes natural gesture',
  dialogue = '',
  foley = 'crisp contact foley synced to motion',
  ambience = 'consistent room tone matching previous shot',
  aspectRatio = '16:9',
  duration = 8,
  resolution = '768p',
} = {}) {
  const ratio = ASPECT_RATIOS[aspectRatio] ? aspectRatio : '16:9';
  const sec = Math.max(4, Math.min(15, Number(duration) || 8));
  const res = resolution === '480p' ? '480p' : '768p';
  const audioParts = [
    dialogue ? `Dialogue: ${dialogue}.` : null,
    `Foley: ${foley}.`,
    `Ambience: ${ambience}.`,
  ].filter(Boolean);
  return {
    engine: 'MiniMax H3',
    still_engine: 'GPT Image 2.6 / 2.5',
    aspect_ratio: ratio,
    resolution: res,
    duration_seconds: sec,
    prompt: `${cameraMove}; ${subjectAction}. ${audioParts.join(' ')}`,
    endpoint_reference: 'https://luroa.ai/ai-video-extender',
  };
}

function runCli() {
  const mode = process.env.INPUT_MODE || process.argv[2] || 'tail-frame';
  const input = process.env.INPUT_INPUT || process.argv[3] || 'clip-1.mp4';
  const output = process.env.INPUT_OUTPUT || process.argv[4] || (mode === 'stitch' ? 'extended.mp4' : 'last-frame.jpg');
  const aspectRatio = process.env['INPUT_ASPECT-RATIO'] || '16:9';
  const duration = Number(process.env.INPUT_DURATION || 8);

  const command = mode === 'prompt' ? '' : buildFfmpegCommand({ mode, input, output, duration });
  const promptObj = buildExtensionPrompt({ aspectRatio, duration });
  const promptJson = JSON.stringify(promptObj);

  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, `command=${command}\nprompt-json=${promptJson}\n`);
  }
  console.log(JSON.stringify({ mode, command, prompt: promptObj }, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runCli();
}
