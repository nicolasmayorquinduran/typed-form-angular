import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { BasicFields as BasicFieldsExample } from './examples/basic-fields';
import { BookingPage } from './examples/booking';
import { DynamicList as DynamicListExample } from './examples/dynamic-list';
import { ErrorsAndSubmit as ErrorsAndSubmitExample } from './examples/errors-and-submit';
import { LateOptions as LateOptionsExample } from './examples/late-options';
import { RadioGroup as RadioGroupExample } from './examples/radio-group';

const meta: Meta = {
  title: 'Forms/injectTypedForm',
  decorators: [
    moduleMetadata({
      imports: [BasicFieldsExample, BookingPage, DynamicListExample, ErrorsAndSubmitExample, LateOptionsExample, RadioGroupExample],
    }),
  ],
};
export default meta;

export const BasicFields: StoryObj = { render: () => ({ template: '<basic-fields />' }) };
export const ErrorsAndSubmit: StoryObj = { render: () => ({ template: '<errors-and-submit />' }) };
export const LateOptions: StoryObj = { render: () => ({ template: '<late-options />' }) };
export const Radios: StoryObj = { render: () => ({ template: '<radio-group />' }) };
export const DynamicList: StoryObj = { render: () => ({ template: '<dynamic-list />' }) };
export const CompleteForm: StoryObj = { render: () => ({ template: '<booking-page />' }) };
