import type { StorybookConfig } from '@storybook/angular-vite';
import { fileURLToPath } from 'node:url';

const library = fileURLToPath(new URL('../projects/typed-form-angular/src/public-api.ts', import.meta.url));

const config: StorybookConfig = {
  stories: ['../stories/**/*.mdx', '../stories/**/*.stories.ts'],
  addons: ['@storybook/addon-docs'],
  framework: '@storybook/angular-vite',
  core: { disableTelemetry: true },
  // The stories import the library by its name, like an app, and get its source.
  viteFinal: async (config) => {
    const { mergeConfig } = await import('vite');
    return mergeConfig(config, { resolve: { alias: { '@developing-out-of-curiosity-ts/typed-form-angular': library } } });
  },
};

export default config;
