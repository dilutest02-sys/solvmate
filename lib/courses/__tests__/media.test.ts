import assert from 'node:assert/strict';
import { parseVideoEmbed } from '../media';

let checks = 0;
function check(label: string, fn: () => void): void {
  fn();
  checks += 1;
  console.log(`PASS ${label}`);
}

check('rejects non-HTTPS and malformed URLs', () => {
  assert.deepEqual(parseVideoEmbed(''), { kind: 'invalid' });
  assert.deepEqual(parseVideoEmbed('not-a-url'), { kind: 'invalid' });
  assert.deepEqual(parseVideoEmbed('http://youtube.com/watch?v=dQw4w9WgXcQ'), { kind: 'invalid' });
  assert.deepEqual(parseVideoEmbed('javascript:alert(1)'), { kind: 'invalid' });
  assert.deepEqual(parseVideoEmbed('data:text/html,hi'), { kind: 'invalid' });
});

check('parses YouTube watch, youtu.be, shorts, and embed URLs', () => {
  const expected = {
    kind: 'iframe',
    embedUrl: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
  };
  assert.deepEqual(parseVideoEmbed('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), expected);
  assert.deepEqual(parseVideoEmbed('https://youtu.be/dQw4w9WgXcQ?t=42'), expected);
  assert.deepEqual(parseVideoEmbed('https://youtube.com/shorts/dQw4w9WgXcQ'), expected);
  assert.deepEqual(parseVideoEmbed('https://www.youtube.com/embed/dQw4w9WgXcQ'), expected);
});

check('parses Vimeo URLs', () => {
  assert.deepEqual(parseVideoEmbed('https://vimeo.com/123456789'), {
    kind: 'iframe',
    embedUrl: 'https://player.vimeo.com/video/123456789',
  });
  assert.deepEqual(parseVideoEmbed('https://player.vimeo.com/video/987654321'), {
    kind: 'iframe',
    embedUrl: 'https://player.vimeo.com/video/987654321',
  });
});

check('detects direct MP4/WebM videos and generic HTTPS links', () => {
  assert.deepEqual(parseVideoEmbed('https://cdn.example.com/lessons/intro.mp4'), {
    kind: 'direct_video',
    src: 'https://cdn.example.com/lessons/intro.mp4',
  });
  assert.deepEqual(parseVideoEmbed('https://cdn.example.com/lessons/demo.WEBM'), {
    kind: 'direct_video',
    src: 'https://cdn.example.com/lessons/demo.WEBM',
  });
  assert.deepEqual(parseVideoEmbed('https://iframe.mediadelivery.net/play/123/abc'), {
    kind: 'external_link',
    url: 'https://iframe.mediadelivery.net/play/123/abc',
  });
});

console.log(`Course media parser: ${checks} checks passed.`);
