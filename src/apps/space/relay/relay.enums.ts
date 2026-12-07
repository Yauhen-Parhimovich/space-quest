type ValueOf<TEnum> = TEnum[keyof TEnum];

/** Каналы станции RELAY (макет 9.D2.2): опубликованные контакты профиля и резюме. */
export const RelayChannel = { EMAIL: 'email', TELEGRAM: 'telegram', RESUME: 'resume' } as const;
export type RelayChannel = ValueOf<typeof RelayChannel>;
