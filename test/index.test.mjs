import test from 'node:test';
import assert from 'node:assert/strict';
import { buildFfmpegCommand, buildExtensionPrompt, ASPECT_RATIOS } from '../src/index.mjs';

test('tail-frame command extracts final continuity still', () => {
  const cmd = buildFfmpegCommand({ mode: 'tail-frame', input: 'shot1.mp4', output: 'tail.jpg' });
  assert.match(cmd, /ffmpeg -sseof -0\.1 -i "shot1\.mp4" -frames:v 1 -q:v 2 "tail\.jpg"/);
});

test('stitch command joins two clips with synchronized video and audio streams', () => {
  const cmd = buildFfmpegCommand({ mode: 'stitch', input: 'part1.mp4,part2.mp4', output: 'full.mp4' });
  assert.match(cmd, /concat=n=2:v=1:a=1\[v\]\[a\]/);
  assert.match(cmd, /-b:a 192k "full\.mp4"/);
});

test('extension prompt clamps MiniMax H3 duration to 4-15s and preserves 8 studio ratios', () => {
  assert.equal(Object.keys(ASPECT_RATIOS).length, 8);
  const p = buildExtensionPrompt({ aspectRatio: '9:16', duration: 25, dialogue: 'Welcome back.' });
  assert.equal(p.duration_seconds, 15);
  assert.equal(p.aspect_ratio, '9:16');
  assert.match(p.prompt, /Dialogue: Welcome back\./);
  assert.equal(p.endpoint_reference, 'https://luroa.ai/ai-video-extender');
});
