import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { FileBlob, PresentationFile } from '@oai/artifact-tool';

process.env.RUNTIME_NODE_MODULES = '/Users/nithi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules';
const workspaceDir = '/Users/nithi/Desktop/Claude-Projects/Nhancio-Projects/P3-Kuvaira';
const buildDir = path.join(workspaceDir, '.build/kuvaira-deck');
const deckPath = path.join(workspaceDir, 'output/presentations/Kuvaira_Introduction.pptx');
const backupPath = path.join(buildDir, 'before-founder-photo.pptx');
const skillDir = '/Users/nithi/.codex/plugins/cache/openai-primary-runtime/presentations/26.1011.51657/skills/presentations';
const photoPath = '/var/folders/gr/vy50jc814h79p1_g4scxdg_c0000gn/T/codex-clipboard-ce0191e8-93df-4628-81b6-442dde035a6a.png';
await fs.copyFile(deckPath, backupPath);
const p = await PresentationFile.importPptx(await FileBlob.load(deckPath));
const inspect = async () => (await p.inspect({ select: '$.slides[*]', include: ['id', 'index', 'elements.id', 'elements.kind', 'elements.text', 'elements.position', 'elements.style'] })).ndjson.trim().split('\n').map(JSON.parse);
const before = await inspect();
assert.equal(before.length, 5);
const founder = before[4];
assert(founder.elements.some(e => e.text === 'Shravya'));
const frames = founder.elements.filter(e => e.kind === 'shape');
assert.equal(frames.length, 1);
const labels = founder.elements.filter(e => e.text === '+' || e.text === 'FOUNDER PHOTO');
assert.equal(labels.length, 2);
const slide = p.slides.getItem(4);
slide.images.add({
  blob: new Uint8Array(await fs.readFile(photoPath)), contentType: 'image/png',
  alt: 'Shravya, Founder and Lead Curator of Kuvaira, user-supplied portrait',
  position: frames[0].position, fit: 'cover', geometry: 'roundRect', borderRadius: 22,
});
p.delete([frames[0].id, ...labels.map(e => e.id)]);
slide.speakerNotes.text = slide.speakerNotes.text.replace('The portrait frame is an intentional image placeholder.', 'Founder portrait supplied by the user in this chat on 17 October 2026.');
const after = await inspect();
assert.deepEqual(after.slice(0, 4), before.slice(0, 4));
assert.equal(after[4].elements.filter(e => e.kind === 'image').length, 1);
assert(!after[4].elements.some(e => e.text === '+' || e.text === 'FOUNDER PHOTO'));
const preview = await p.export({ slide, format: 'png', scale: 1 });
await fs.writeFile(path.join(buildDir, 'founder-with-photo.png'), new Uint8Array(await preview.arrayBuffer()));
const candidatePath = path.join(buildDir, 'founder-photo-candidate.pptx');
await (await PresentationFile.exportPptx(p)).save(candidatePath);
const { finalizePresentation } = await import(path.join(skillDir, 'container_tools/artifact_tool_utils.mjs'));
const finalPath = path.join(workspaceDir, 'output/presentations/Kuvaira_Introduction_With_Founder.pptx');
const result = await finalizePresentation({
  workspaceDir, candidatePath, finalPath, explicitTotalSlideCount: 5,
  requiredNativeTableOwnerSlides: [], requiredNativeChartOwnerSlides: [],
  pythonExecutable: '/Users/nithi/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3',
  integrityValidatorPath: path.join(skillDir, 'container_tools/inspect_presentation_package_integrity.py'),
  layoutValidatorPath: path.join(skillDir, 'container_tools/inspect_presentation_layout_geometry.py'),
  layoutArgs: ['--expected-slide-size-emu', '12192000,6858000', '--validate-heading-fit'],
  fontPolicy: { basis: 'reference', families: ['Arial Rounded MT Bold', 'Arial', 'Chalkboard SE'], referencePath: backupPath, referenceSha256: createHash('sha256').update(await fs.readFile(backupPath)).digest('hex') },
  verifyArtifactToolImport: true, receiptPath: path.join(buildDir, 'founder-photo-validation.json'),
});
await fs.copyFile(finalPath, deckPath);
assert.deepEqual(await fs.readFile(deckPath), await fs.readFile(finalPath));
console.log(JSON.stringify({ path: deckPath, slides: after.length, validation: result.finalSha256 }));
