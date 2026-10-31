import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { FileBlob, PresentationFile } from '@oai/artifact-tool';

process.env.RUNTIME_NODE_MODULES = '/Users/nithi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules';

const workspaceDir = '/Users/nithi/Desktop/Claude-Projects/Nhancio-Projects/P3-Kuvaira';
const buildDir = path.join(workspaceDir, '.build/kuvaira-deck');
const sourcePath = path.join(buildDir, 'aura-reference.pptx');
const skillDir = '/Users/nithi/.codex/plugins/cache/openai-primary-runtime/presentations/26.1011.51657/skills/presentations';
const auraAssets = '/Users/nithi/Desktop/Claude-Projects/Nhancio-Projects/Aura++/output/launch-deck-v2/assets';
const root = path.join(workspaceDir, 'site');
const p = await PresentationFile.importPptx(await FileBlob.load(sourcePath));
const source = (await p.inspect({ select: '$.slides[*]', include: ['id', 'index', 'elements.id', 'elements.kind', 'elements.text', 'elements.position'] })).ndjson.trim().split('\n').map(JSON.parse);
const selected = [0, 1, 3, 10, 2].map(i => source[i]);
p.slides.keep([0, 1, 2, 3, 10]);
p.slides.reorder(selected.map(s => s.id));

function edit(slide, old, text, position, fontSize) {
  const entry = slide.elements.find(e => e.kind === 'textbox' && e.text === old);
  assert(entry, `Missing template text: ${old}`);
  const shape = p.resolve(entry.id);
  shape.text = text;
  if (position) shape.position = position;
  if (fontSize) shape.text.fontSize = fontSize;
  return shape;
}
async function replaceImage(entry, file, alt, position, fit = 'contain') {
  const im = p.resolve(entry.id);
  const data = new Uint8Array(await fs.readFile(file));
  im.replace({ blob: data, contentType: file.endsWith('.png') ? 'image/png' : 'image/jpeg', alt, fit });
  im.position = position;
  im.crop = { left: 0, top: 0, right: 0, bottom: 0 };
  im.rotation = 0;
  im.geometry = 'roundRect';
  im.borderRadius = 20;
}
for (const [i, s] of selected.entries()) {
  edit(s, 'AURA+', 'KUVAIRA');
  edit(s, `${String(s.index + 1).padStart(2, '0')} / 12`, `${String(i + 1).padStart(2, '0')} / 05`);
}

// Retain the template's native text, slide layouts, fonts and shared design.
{
  const s = selected[0];
  edit(s, 'APP LAUNCH', 'PREMIUM CORPORATE & PERSONAL GIFTING');
  edit(s, 'Small habits.', 'Kuvaira', { left: 75, top: 218, width: 720, height: 116 }, 94);
  edit(s, 'Visible progress.', 'A Signature Touch', { left: 78, top: 342, width: 725, height: 92 }, 62);
  edit(s, 'A daily companion for the habits\nyou want to keep.', 'Thoughtful gifts for work and life.\nCurated in Hyderabad. Delivered across India.', { left: 80, top: 464, width: 690, height: 100 }, 28);
  edit(s, 'Your future self says hi.', 'Appreciation, with your signature.', undefined, 31);
  await replaceImage(s.elements.find(e => e.kind === 'image'), path.join(root, 'images/hero-corporate-gifts.jpeg'), 'Kuvaira website image of a curated gifting hamper', { left: 830, top: 155, width: 375, height: 420 }, 'cover');
  p.slides.getItem(0).images.add({ blob: new Uint8Array(await fs.readFile(path.join(root, 'logo/3.png'))), contentType: 'image/png', alt: 'Original Kuvaira monogram', fit: 'contain', position: { left: 78, top: 103, width: 72, height: 72 } });
  p.slides.getItem(0).speakerNotes.text = 'Kuvaira is a corporate and personal gifting studio based in Hyderabad. Tagline: A Signature Touch. Sources: https://kuvaira.in/; supplied Kuvaira project site/index.html and site/llms.txt. Original monogram and collection image: supplied Kuvaira project assets. The collection image represents the website collection and does not establish a specific fulfilled client order.';
}
{
  const s = selected[1];
  const changes = [
    ['Plans are easy.\nTuesday is harder.', 'Thoughtful gifting.\nComplicated planning.'],
    ['Too much effort', 'Generic gifts get forgotten'],
    ['Recording a routine can feel like another task.', 'Standard boxes can miss the recipient or occasion.'],
    ['Progress stays invisible', 'Too many moving parts'],
    ['Small daily actions are easy to overlook.', 'Sourcing, branding and dispatch fall on your team.'],
    ['The missed-day spiral', 'Budgets and deadlines collide'],
    ['One pause starts to feel like starting over.', 'Late choices leave less room for a personal touch.'],
    ['Monday called.\nIt wants its\nmotivation back.', 'A small gesture.\nA surprisingly\nlarge to-do list.'],
  ];
  for (const [a, b] of changes) edit(s, a, b);
  p.slides.getItem(1).speakerNotes.text = 'Problem statement: coordinating product selection, personalization, packaging and dispatch can add work for the gifting team. This is a qualitative framing of the service, not a quantified market study. Sources for the service scope: https://kuvaira.in/faqs.html; https://kuvaira.in/; supplied site/faqs.html and site/llms.txt. Calendar and handwritten note artwork: Aura+ template.';
}
{
  const s = selected[2];
  const changes = [
    ['One happy home\nfor daily habits', 'One studio for\nthe whole gifting brief'],
    ['A small action becomes feedback you can use.', 'Curated around your occasion, recipients and budget.'],
    ['01  Capture', '01  Share your brief'],
    ['Take a meal photo or describe what you ate.', 'Occasion, quantity, budget and delivery date.'],
    ['02  Review', '02  Curate & personalise'],
    ['Check the estimate and make your edits.', 'Gifts, brand details and packaging that fit.'],
    ['03  Continue', '03  Approve & deliver'],
    ['Save it and see what remains for today.', 'We coordinate assembly and dispatch across India.'],
    ['Yes, lunch counts as character development.', 'Your thought. Our curation. Their smile.'],
  ];
  for (const [a, b] of changes) edit(s, a, b);
  await replaceImage(s.elements.find(e => e.kind === 'image'), path.join(root, 'images/kuvaira-onboarding-hamper.jpeg'), 'Kuvaira website collection image of an onboarding gift box', { left: 846, top: 272, width: 360, height: 300 });
  p.slides.getItem(2).speakerNotes.text = 'The studio combines briefing, curation, customization, approval, assembly and dispatch. The four stages described in site/llms.txt are consolidated into three client-facing steps. Multi-address delivery depends on the request and quotation. Sources: https://kuvaira.in/faqs.html; https://kuvaira.in/; supplied site/llms.txt. Collection image: Kuvaira site/images/kuvaira-onboarding-hamper.jpeg.';
}
{
  const s = selected[3];
  const changes = [
    ['WHAT COMES NEXT', 'THE COLLECTIONS'],
    ['The next chapter', 'For every occasion'],
    ['Future scope for the Aura+ experience.', 'Gifting for the people and moments that matter.'],
    ['PLANNED', 'BESPOKE'],
    ['Marketplace', 'Corporate'],
    ['Products and experiences\nthat fit your goals.', 'Welcome kits and\nclient appreciation.'],
    ['Rewards', 'Festive'],
    ['Benefits for consistent\nparticipation.', 'Seasonal hampers\nfor teams & families.'],
    ['Aura Coach 2.0', 'Weddings'],
    ['Guidance that adapts\nto your routine.', 'Guest hampers and\ncurated return gifts.'],
    ['Aura Matches', 'Personal'],
    ['Meet people with\nthe same aura.', 'Gourmet & wellness gifts\nfor thoughtful surprises.'],
    ['Same aura? Say hello.', 'Different occasions. Your signature touch.'],
  ];
  for (const [a, b] of changes) edit(s, a, b);
  const atlas = JSON.parse(await fs.readFile(path.join(auraAssets, 'atlas-layout.json'), 'utf8'));
  const iconBytes = new Uint8Array(await fs.readFile(path.join(auraAssets, 'sticker-icons.png')));
  const images = s.elements.filter(e => e.kind === 'image');
  for (const [i, n, alt] of [[2, 4, 'Heart chat icon for wedding gifting'], [3, 14, 'Shooting star icon for personal gifting']]) {
    const im = p.resolve(images[i].id);
    const frame = im.frame;
    im.replace({ blob: iconBytes, contentType: 'image/png', alt, fit: 'contain' });
    im.frame = frame;
    im.crop = atlas.icons.items[n].crop;
    im.rotation = 0;
  }
  p.slides.getItem(3).speakerNotes.text = 'Collections include corporate onboarding and client gifts, festive gifting, wedding favours and guest hampers, and personal gourmet and wellness curations. Sources: https://kuvaira.in/ and supplied site/llms.txt. No fixed prices, minimum quantities, delivery guarantees or customer counts are asserted. Decorative icons: supplied Aura+ template assets.';
}
{
  const s = selected[4];
  edit(s, 'MEET THE FOUNDERS', 'MEET THE FOUNDER');
  edit(s, 'Why we started Aura+', 'Meet Shravya');
  edit(s, 'We’re still figuring out\nconsistency, too.', 'Founder &\nLead Curator');
  edit(s, 'We started Aura+ to make showing up\nfor small habits feel easier —\nand to build consistency together.', 'Shravya leads Kuvaira, a gifting studio\nin Hyderabad. She brings a personal\napproach to curation and presentation.');
  edit(s, 'Work in progress.\nFounders included.', 'A signature touch, in every detail.', { left: 89, top: 553, width: 630, height: 60 }, 29);
  const frames = s.elements.filter(e => e.kind === 'shape');
  p.resolve(frames[0].id).position = { left: 827, top: 225, width: 320, height: 350 };
  edit(s, '+', '+', { left: 954, top: 313, width: 66, height: 70 }, 58);
  edit(s, 'PHOTO HERE', 'FOUNDER PHOTO', { left: 842, top: 422, width: 290, height: 34 }, 20);
  edit(s, '[Founder 1 name]', 'Shravya', { left: 827, top: 593, width: 320, height: 40 }, 29);
  edit(s, 'Co-founder', 'Founder & Lead Curator', { left: 807, top: 637, width: 360, height: 32 }, 22);
  p.delete([frames[1].id, ...s.elements.filter(e => e.kind === 'textbox' && (e.position?.left >= 940 || e.text === '[Founder 2 name]')).filter(e => !/^\d{2} \/ 12$/.test(e.text || '')).map(e => e.id)]);
  const text = p.slides.getItem(4).shapes.add({ geometry: 'textbox', name: 'Kuvaira contact', position: { left: 80, top: 630, width: 650, height: 36 }, fill: 'none', line: { fill: 'none', width: 0 } });
  text.text = 'kuvaira.in     shravya@kuvaira.in';
  text.text.insets = 0;
  text.text.style = { fontSize: 22, typeface: 'Arial', color: '#7C3AED' };
  p.slides.getItem(4).speakerNotes.text = 'Shravya, Founder & Lead Curator, confirmed by the user on 17 October 2026 and listed in the supplied site/llms.txt. The introduction describes her role and the studio focus. Location and contact: https://kuvaira.in/ and site/llms.txt. No surname, education, prior employment, achievements or personal origin story were supplied. The portrait frame is an intentional image placeholder.';
}

const final = (await p.inspect({ select: '$.slides[*]', include: ['id', 'index', 'elements.id', 'elements.kind', 'elements.text', 'elements.position', 'elements.style'] })).ndjson;
const rows = final.trim().split('\n').map(JSON.parse);
assert.equal(rows.length, 5);
assert(!/Aura\+|AURA\+|Co-founder|Founder 2|\/ 12/.test(rows.flatMap(s => s.elements.map(e => e.text || '')).join('\n')));
assert.equal(rows[4].elements.filter(e => e.kind === 'shape').length, 1);
assert(rows[4].elements.some(e => e.text === 'Shravya'));
assert(rows[4].elements.some(e => e.text === 'FOUNDER PHOTO'));
await fs.writeFile(path.join(buildDir, 'final.ndjson'), final);
for (const [i, slide] of p.slides.items.entries()) {
  const blob = await p.export({ slide, format: 'png', scale: 1 });
  await fs.writeFile(path.join(buildDir, `slide-${i + 1}.png`), new Uint8Array(await blob.arrayBuffer()));
  const layout = await slide.export({ format: 'layout' });
  await fs.writeFile(path.join(buildDir, `slide-${i + 1}.layout.json`), await layout.text());
}
const montage = await p.export({ format: 'png', montage: { columns: 2, slideWidth: 640 } });
await fs.writeFile(path.join(buildDir, 'montage.png'), new Uint8Array(await montage.arrayBuffer()));
const candidatePath = path.join(buildDir, 'candidate.pptx');
await (await PresentationFile.exportPptx(p)).save(candidatePath);
const { finalizePresentation } = await import(path.join(skillDir, 'container_tools/artifact_tool_utils.mjs'));
const result = await finalizePresentation({
  workspaceDir,
  candidatePath,
  finalPath: path.join(workspaceDir, 'output/presentations/Kuvaira_Introduction.pptx'),
  explicitTotalSlideCount: 5,
  requiredNativeTableOwnerSlides: [],
  requiredNativeChartOwnerSlides: [],
  pythonExecutable: '/Users/nithi/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3',
  integrityValidatorPath: path.join(skillDir, 'container_tools/inspect_presentation_package_integrity.py'),
  layoutValidatorPath: path.join(skillDir, 'container_tools/inspect_presentation_layout_geometry.py'),
  layoutArgs: ['--expected-slide-size-emu', '12192000,6858000', '--validate-heading-fit'],
  fontPolicy: {
    basis: 'reference', families: ['Arial Rounded MT Bold', 'Arial', 'Chalkboard SE'],
    referencePath: sourcePath,
    referenceSha256: createHash('sha256').update(await fs.readFile(sourcePath)).digest('hex'),
  },
  verifyArtifactToolImport: true,
  receiptPath: path.join(buildDir, 'validation.json'),
});
console.log(JSON.stringify(result));
