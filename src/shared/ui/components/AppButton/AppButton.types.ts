import type { ButtonSize, ButtonType, ButtonVariant } from '@shared/ui/model';

export type AppButtonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  type?: ButtonType;
  /** Рендерит ссылку в виде кнопки; у отключённой ссылки пропадает `href`. */
  href?: string;
  disabled?: boolean;
  loading?: boolean;
  /** Квадратная кнопка для одного глифа; задайте доступное имя через `aria-label`. */
  iconOnly?: boolean;
};

export type AppButtonSlots = { default(): unknown };
