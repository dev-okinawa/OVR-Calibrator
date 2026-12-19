import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { until } from 'lit/directives/until.js';
import manifest from '../../custom-elements.json';

export default { title: 'Foundations/Kit catalog' } satisfies Meta;

interface Declaration {
  tagName?: string;
  customElement?: boolean;
  description?: string;
  members?: Array<{ kind: string; privacy?: string; static?: boolean }>;
  attributes?: unknown[];
  events?: unknown[];
  slots?: unknown[];
}

interface Entry {
  path: string;
  tag: string;
  summary: string;
  properties: number;
  events: number;
  slots: number;
}

/** Every custom element in the generated manifest, grouped by folder; nothing is listed by hand. */
const entries: Entry[] = (manifest as { modules: Array<{ path: string; declarations?: Declaration[] }> }).modules.flatMap(
  (module) =>
    (module.declarations ?? [])
      .filter((declaration) => declaration.customElement && declaration.tagName)
      .map((declaration) => ({
        path: module.path,
        tag: declaration.tagName!,
        summary: (declaration.description ?? '').split(/\n\n|(?<=\.)\s/)[0].trim(),
        properties: (declaration.members ?? []).filter((member) => member.kind === 'field' && !member.privacy && !member.static).length,
        events: declaration.events?.length ?? 0,
        slots: declaration.slots?.length ?? 0,
      })),
);

/** Maps a tag to the first story of its component, from the stories file named after the tag. */
async function storyLinks() {
  try {
    const index = await (await fetch('index.json')).json();
    const links = new Map<string, string>();
    for (const story of Object.values(index.entries) as Array<{ type: string; id: string; importPath: string }>) {
      if (story.type !== 'story') continue;
      const name = story.importPath.split('/').pop()!.replace('.stories.ts', '');
      if (!links.has(name)) links.set(name, story.id);
    }
    return links;
  } catch {
    return new Map<string, string>();
  }
}

const count = (value: number, one: string, many: string) => `${value} ${value === 1 ? one : many}`;

const group = (title: string, items: Entry[], links: Map<string, string>) =>
  items.length
    ? html`<h2>${title} <span class="starter-label">${items.length}</span></h2>
        <table class="catalog">
          <thead><tr><th scope="col">Element</th><th scope="col">What it is for</th><th scope="col">API</th></tr></thead>
          <tbody>
            ${items.map((item) => {
              const story = links.get(item.tag.split('-').slice(1).join('-'));
              return html`<tr>
                <th scope="row">${story
                  ? html`<a href="./?path=/story/${story}" target="_top"><code>${item.tag}</code></a>`
                  : html`<code>${item.tag}</code>`}</th>
                <td>${item.summary}</td>
                <td class="api">${count(item.properties, 'property', 'properties')} · ${count(item.events, 'event', 'events')} ·
                  ${count(item.slots, 'slot', 'slots')}</td>
              </tr>`;
            })}
          </tbody>
        </table>`
    : '';

export const Overview: StoryObj = {
  render: () => html`<main class="starter catalog-page">
    <p class="starter-label">Design Flow / Kit catalog</p>
    <h1>What the kit already has</h1>
    <p>Every component and layout of this project, generated from <code>design/custom-elements.json</code>.
      Open an element to see its variants and states. Ask for screens in terms of these parts, or ask for a change
      to one of them; a change applies everywhere it is used.</p>
    ${entries.length
      ? until(
          storyLinks().then(
            (links) => html`${group('Layouts', entries.filter((entry) => entry.path.includes('/layouts/')), links)}
              ${group('Components', entries.filter((entry) => !entry.path.includes('/layouts/')), links)}`,
          ),
          html`<p>Loading the catalog…</p>`,
        )
      : html`<p><strong>No components yet.</strong> They appear here when the style sample or the first screen
          is built.</p>`}
  </main>`,
};
