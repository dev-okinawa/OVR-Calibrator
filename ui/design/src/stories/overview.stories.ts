import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';

export default { title: 'Start here' } satisfies Meta;

export const Overview: StoryObj = {
  render: () => html`
    <main class="starter">
      <p class="starter-label">Design Flow / Getting started</p>
      <h1>What are we building?</h1>
      <h2>1. Set up the project</h2>
      <p>Start in your project chat: <strong>"Let's start a new project.
        Help me describe the website."</strong></p>
      <ol>
        <li>Describe the business, who the site is for and what visitors need to do.</li>
        <li>Share the impression you want, brand materials or references, or ask the AI to propose
          a style. Without a direction, the AI offers up to three in words; pick one or let it choose.</li>
        <li>Review the recap and open questions in chat, then decide the next step.</li>
      </ol>
      <p>This stage produces three documents. You can also fill them in yourself from the templates in
        <code>docs/_templates/</code>, then ask the AI to review them:</p>
      <ul>
        <li><code>docs/business/project.md</code>: the product, audience, goals, scope and character.
          Template: <code>project-template.md</code>.</li>
        <li><code>docs/design/brief.md</code>: your wishes, references and constraints, and the chosen
          direction. Template: <code>brief-template.md</code>.</li>
        <li><code>docs/design/brand.md</code>: the decisions on colors, typography, shape, spacing, icons
          and motion, with their reasons. Template: <code>brand-template.md</code>.</li>
      </ul>
      <p>Copy a template to the document's path and fill in what you know; leave the rest blank.
        The examples in the templates describe a fictional bike repair workshop and are not decisions.</p>
      <p>Brand materials and references are welcome, but optional. It is fine to leave questions open.
        The style sample and screens follow when you request them.</p>

      <h2>2. Build or update the style sample</h2>
      <p>When the documents are ready, ask: <strong>"Build the style sample."</strong></p>
      <p>The sample appears in Storybook under <strong>Foundations / Project style</strong>: headings,
        text, colors, buttons, fields and the other base components together. Its last section,
        "What you can change", lists every style setting with its current value and an example request.
        Exact values live in <code>design/src/tokens/tokens.css</code>.</p>
      <p>Refine the sample in chat and approve the style when it feels right.
        Full website screens follow when requested.</p>

      <h2>3. Create screen designs from your brief</h2>
      <p>Add a feature document to <code>docs/business/</code>, then ask:
        <strong>"Create the screen designs from docs/business/catalog.md."</strong>
        Use your actual filename. Any structure works;
        <code>docs/_templates/brd-template.md</code> is an optional starting point. You can also describe the screen in chat;
        the AI then drafts the document for you to check.</p>
      <p>The AI uses your requirements and the shared project style to build interactive screens,
        states and missing kit components. It returns links for you to review in Storybook:
        <strong>Screens</strong> for each state and <strong>Flows</strong> for the clickable journey.</p>
      <p>For each feature you will find:</p>
      <ul>
        <li><code>docs/business/&lt;feature&gt;.md</code>: what the feature must do (your requirements).</li>
        <li><code>docs/ui/&lt;feature&gt;.md</code>: how the screens look and behave, state by state.</li>
        <li><code>docs/ui/&lt;feature&gt;.handoff.md</code>: what was checked, what is pending and open
          questions.</li>
      </ul>

      <h2>4. Change what already exists</h2>
      <p>Ask in your own words. The change is saved in the design source and the documents, so it
        persists; you do not need to repeat earlier answers. <strong>Foundations / Kit catalog</strong>
        lists every component that already exists, so you can refer to them by name. For example:</p>
      <ul>
        <li>Style: <strong>"Make the accent color teal."</strong>
          <strong>"Use a rounder font for headings."</strong>
          <strong>"Make everything more compact."</strong></li>
        <li>A component: <strong>"Make table rows shorter."</strong>
          <strong>"Add a small size to the badge."</strong>
          <strong>"The search field should have a clear button."</strong></li>
        <li>A screen: <strong>"On the catalog screen, move the filters above the title."</strong>
          <strong>"Add a price filter to the catalog."</strong>
          <strong>"Show the empty cart state."</strong></li>
        <li>Requirements: <strong>"Out-of-stock products should be hidden; update the requirements and
          the screens."</strong></li>
        <li>A check: <strong>"Review the catalog screen."</strong>
          <strong>"Check the checkout on a phone."</strong></li>
        <li>A preview: <strong>"Show me the catalog screen."</strong></li>
      </ul>
      <p>A change to a shared component or style applies everywhere it is used. Say
        <strong>"only on this screen"</strong> when you want a local variation instead.</p>
      <p>Changing an approved result sets it back to pending review until you approve it again.</p>
    </main>
  `,
};
