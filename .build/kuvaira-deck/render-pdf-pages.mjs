import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import { FileBlob, PresentationFile } from '@oai/artifact-tool';

const root = '/Users/nithi/Desktop/Claude-Projects/Nhancio-Projects/P3-Kuvaira';
const deck = await PresentationFile.importPptx(await FileBlob.load(`${root}/output/presentations/Kuvaira_Introduction_Updated.pptx`));
assert.equal(deck.slides.items.length, 5);
for (const [i, slide] of deck.slides.items.entries()) {
  const png = await deck.export({ slide, format: 'png', scale: 2 });
  await fs.writeFile(`${root}/.build/kuvaira-deck/pdf-preview/source-${i + 1}.png`, new Uint8Array(await png.arrayBuffer()));
}
console.log('Rendered five pages at 2560 x 1440.');
