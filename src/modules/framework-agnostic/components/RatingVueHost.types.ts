import type { ListenerScope, RatingChangeDetail } from '../model';

export type RatingVueHostProps = {
  value: number;
  label: string;
  leaky: boolean;
  scope: ListenerScope;
};

export type RatingVueHostEmits = {
  rate: [detail: RatingChangeDetail];
};
