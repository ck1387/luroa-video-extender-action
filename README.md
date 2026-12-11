# Luroa Video Extender Action & FFmpeg Continuity CLI

Unlimited AI video & image generator on paid plans: print-sharp pictures and videos that come back with their own sound, and no counter ticking while you work.

Extending AI video beyond a single 4–15 second clip without losing lighting, framing, or acoustic continuity requires two deterministic steps: grabbing a clean tail-frame still from the previous shot and stitching the newly generated continuation clip with synchronized audio. This zero-dependency GitHub Action and Node 20 CLI automates local FFmpeg prep for the [unlimited AI video extender](https://luroa.ai/ai-video-extender) workflow built around **GPT Image 2.6** (1K/2K/4K stills), **GPT Image 2.5** (frame-level edits), and **MiniMax H3** (480p/768p, 4–15s video with native dialogue, foley, and ambience across 8 aspect ratios).

## Why Use This Action / CLI

- **Clean Tail-Frame Extraction**: Pulls the exact closing frame (`-sseof -0.1`) at high JPEG quality (`-q:v 2`) so the next MiniMax H3 shot matches exposure, lens geometry, and wardrobe.
- **Audio-Synced Multi-Shot Stitching**: Generates deterministic `concat=n=N:v=1:a=1` FFmpeg filtergraphs preserving synchronized 192 kbps AAC audio across chained extensions.
- **Structured 3-Layer Native Audio Prompts**: Formats Dialogue + Foley + Ambience prompts clamped to MiniMax H3's 4–15s duration window and all eight aspect ratios (`16:9`, `9:16`, `1:1`, `4:3`, `3:4`, `21:9`, `3:2`, `2:3`).
- **Zero-Upload Local Execution**: Runs locally or inside GitHub Actions without uploading raw footage to third-party servers.

## Quick Start (GitHub Actions)

```yaml
- name: Prepare tail frame for next AI video extension
  id: extend-prep
  uses: ck1387/luroa-video-extender-action@v1
  with:
    mode: tail-frame
    input: renders/scene-01.mp4
    output: renders/scene-01-tail.jpg
    aspect-ratio: '16:9'
    duration: '10'
```

## Quick Start (Local Node 20 CLI)

```bash
# 1. Generate tail-frame extraction command
node src/index.mjs tail-frame scene-01.mp4 scene-01-tail.jpg

# 2. Generate multi-shot concat stitch command (video + native audio)
node src/index.mjs stitch scene-01.mp4,scene-02.mp4 sequence.mp4

# 3. Run unit tests
npm test
```

## Browser-Side Zero-Upload FFmpeg Tools

Prefer running the exact same FFmpeg operations in your browser with zero file uploads?
- Extract frames from video: https://luroa.ai/free/extract-frames-from-video
- Trim video locally: https://luroa.ai/free/trim-video
- Extract video to MP3: https://luroa.ai/free/video-to-mp3
- Convert MP4 to looping GIF: https://luroa.ai/free/mp4-to-gif

## Dual-Engine Studio & Developer References

- AI Video Extender guide: https://luroa.ai/ai-video-extender
- Image-to-video with sound: https://luroa.ai/image-to-video-with-sound
- Flat-rate plans & concurrency limits (Markdown): https://luroa.ai/pricing.md
- Official MCP Server & Agent Skill: https://docs.page/ck1387/luroa-mcp
- Interactive Storyboard & 4K DPI Workbench: https://luroa-studio.hatchable.site/
- Open Specification Dataset (Harvard Dataverse): https://dataverse.harvard.edu/dataverse/luroa

## License

MIT
