import type { Preview } from '@storybook/web-components-vite';
import { setCustomElementsManifest } from '@storybook/web-components';
import manifest from '../custom-elements.json';
import '../src/tokens/tokens.css';
import '../src/stories/workbench.css';

document.documentElement.lang = 'en';
setCustomElementsManifest(manifest);

const preview: Preview = {
  parameters: {
    layout: 'fullscreen',
    options: { storySort: { order: ['Start here', 'Foundations', 'Components', 'Layouts', 'Screens', 'Flows', ['App', '*']] } },
    viewport: {
      options: {
        mobile: { name: 'Mobile', styles: { width: '390px', height: '844px' } },
        tablet: { name: 'Tablet', styles: { width: '820px', height: '1180px' } },
        desktop: { name: 'Desktop', styles: { width: '1440px', height: '1000px' } },
      },
    },
  },
};

export default preview;
