import type { ToolSlug } from '../../tools';

export type Guide = {
  howTitle: string;
  steps: [string, string][];
  tipsTitle: string;
  tips: [string, string][];
  faq: [string, string][];
};
export type Guides = Record<ToolSlug, Guide>;
