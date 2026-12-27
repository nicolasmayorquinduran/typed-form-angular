import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular-vite';
import { ReviewForm } from './examples/review';

const meta: Meta = { title: 'Guides/Your own components', decorators: [moduleMetadata({ imports: [ReviewForm] })] };
export default meta;

export const StarRating: StoryObj = { render: () => ({ template: '<review-form />' }) };
