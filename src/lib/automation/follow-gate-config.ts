/** Texts for "only send the content to followers", with the defaults a new automation starts with. */
export const FOLLOW_GATE_DEFAULTS = {
  followPublicReply: "麻煩追蹤才能回覆你喔",
  followPrompt: "嗨！麻煩先追蹤我，追蹤好之後在這裡回覆「已追蹤」，我就把內容傳給你 🙌",
  followReminder: "還沒看到你的追蹤喔～追蹤後再回我一次，我馬上傳給你！",
};

export type FollowGateSettings = { requireFollow: boolean } & typeof FOLLOW_GATE_DEFAULTS;

export function followGateSettings(config: Record<string, unknown>): FollowGateSettings {
  const text = (key: keyof typeof FOLLOW_GATE_DEFAULTS) => (typeof config[key] === "string" && config[key].trim()) || FOLLOW_GATE_DEFAULTS[key];
  return {
    requireFollow: config.requireFollow === true,
    followPublicReply: text("followPublicReply"),
    followPrompt: text("followPrompt"),
    followReminder: text("followReminder"),
  };
}
