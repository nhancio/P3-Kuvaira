import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { FileBlob, PresentationFile } from '@oai/artifact-tool';

process.env.RUNTIME_NODE_MODULES = '/Users/nithi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules';
const workspaceDir = '/Users/nithi/Desktop/Claude-Projects/Nhancio-Projects/P3-Kuvaira';
const buildDir = path.join(workspaceDir, '.build/kuvaira-deck');
const outputDir = path.join(workspaceDir, 'output/presentations');
const sourcePath = path.join(outputDir, 'Kuvaira_Introduction_With_Founder.pptx');
const backupPath = path.join(buildDir, 'before-founder-bio.pptx');
const skillDir = '/Users/nithi/.codex/plugins/cache/openai-primary-runtime/presentations/26.1011.51657/skills/presentations';
await fs.copyFile(sourcePath, backupPath);
const p = await PresentationFile.importPptx(await FileBlob.load(sourcePath));
const inspect = async () => (await p.inspect({ select: '$.slides[*]', include: ['id', 'index', 'elements.id', 'elements.kind', 'elements.text', 'elements.position', 'elements.style'] })).ndjson.trim().split('\n').map(JSON.parse);
const before = await inspect();
assert.equal(before.length, 5);
const founder = before[4];
function update(old, text, position) {
  const element = founder.elements.find(e => e.text === old);
  assert(element, `Missing founder text: ${old}`);
  const shape = p.resolve(element.id);
  shape.text = text;
  if (position) shape.position = position;
}
update('MEET THE FOUNDER', 'MEET THE CO-FOUNDER');
update('Founder &\nLead Curator', 'Co-founder &\nContent Creator');
update('Shravya leads Kuvaira, a gifting studio\nin Hyderabad. She brings a personal\napproach to curation and presentation.', 'MBA, Symbiosis\nCo-founder managing three brands:\nKuvaira, Aura+ and vibe.irl', { left: 80, top: 389, width: 650, height: 130 });
update('A signature touch, in every detail.', 'Content creator behind Joyful Kid');
update('Founder & Lead Curator', 'Co-founder & Lead Curator');
const portrait = founder.elements.filter(e => e.kind === 'image');
assert.equal(portrait.length, 1);
p.resolve(portrait[0].id).alt = 'Shravya, co-founder of Kuvaira, Aura+ and vibe.irl, and content creator behind Joyful Kid';
p.slides.getItem(4).speakerNotes.text = 'Founder introduction supplied by the user on 17 October 2026: Shravya has an MBA from Symbiosis, manages three brands, and is co-founder of Kuvaira, Aura Plus and vibe.irl. She is a content creator whose page is Joyful Kid. The established brand spellings Kuvaira and Aura+ are retained. The user did not specify a Symbiosis campus, specialisation, graduation year, surname or social-media handle. Portrait supplied by the user in this chat. Kuvaira contact and lead-curator role: supplied project site/llms.txt and https://kuvaira.in/.';
const after = await inspect();
assert.deepEqual(after.slice(0, 4), before.slice(0, 4));
assert.deepEqual(after[4].elements.filter(e => e.kind === 'image'), portrait);
const text = after[4].elements.map(e => e.text || '').join('\n');
for (const required of ['MBA, Symbiosis', 'Kuvaira, Aura+ and vibe.irl', 'Joyful Kid', 'Co-founder managing three brands']) assert(text.includes(required));
const preview = await p.export({ slide: p.slides.getItem(4), format: 'png', scale: 1 });
await fs.writeFile(path.join(buildDir, 'founder-updated-bio.png'), new Uint8Array(await preview.arrayBuffer()));
const candidatePath = path.join(buildDir, 'founder-bio-candidate.pptx');
await (await PresentationFile.exportPptx(p)).save(candidatePath);
const { finalizePresentation } = await import(path.join(skillDir, 'container_tools/artifact_tool_utils.mjs'));
const finalPath = path.join(outputDir, 'Kuvaira_Introduction_Updated.pptx');
const result = await finalizePresentation({
  workspaceDir, candidatePath, finalPath, explicitTotalSlideCount: 5,
  requiredNativeTableOwnerSlides: [], requiredNativeChartOwnerSlides: [],
  pythonExecutable: '/Users/nithi/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3',
  integrityValidatorPath: path.join(skillDir, 'container_tools/inspect_presentation_package_integrity.py'),
  layoutValidatorPath: path.join(skillDir, 'container_tools/inspect_presentation_layout_geometry.py'),
  layoutArgs: ['--expected-slide-size-emu', '12192000,6858000', '--validate-heading-fit'],
  fontPolicy: { basis: 'reference', families: ['Arial Rounded MT Bold', 'Arial', 'Chalkboard SE'], referencePath: backupPath, referenceSha256: createHash('sha256').update(await fs.readFile(backupPath)).digest('hex') },
  verifyArtifactToolImport: true, receiptPath: path.join(buildDir, 'founder-bio-validation.json'),
});
for (const file of ['Kuvaira_Introduction.pptx', 'Kuvaira_Introduction_With_Founder.pptx']) await fs.copyFile(finalPath, path.join(outputDir, file));
console.log(JSON.stringify({ path: finalPath, slides: after.length, validation: result.finalSha256 }));
