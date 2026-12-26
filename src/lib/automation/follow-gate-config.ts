/** Texts for "only send the content to followers", with the defaults a new automation starts with. */
export const FOLLOW_GATE_DEFAULTS = {
  followPublicReply: "麻煩追蹤才能回覆你喔",
  followPrompt: "嗨！你要的內容準備好了 🎁 追蹤我，再點一下下面的按鈕，就會自動傳給你。",
  followButton: "我要領取",
  followReminder: "收到！還差一步：追蹤我之後，內容會自動傳給你，不用再回覆 🙌",
};

export type FollowGateSettings = { requireFollow: boolean } & typeof FOLLOW_GATE_DEFAULTS;

export function followGateSettings(config: Record<string, unknown>): FollowGateSettings {
  const text = (key: keyof typeof FOLLOW_GATE_DEFAULTS) => (typeof config[key] === "string" && config[key].trim()) || FOLLOW_GATE_DEFAULTS[key];
  return {
    requireFollow: config.requireFollow === true,
    followPublicReply: text("followPublicReply"),
    followPrompt: text("followPrompt"),
    // Meta cuts button titles after 20 characters.
    followButton: text("followButton").slice(0, 20),
    followReminder: text("followReminder"),
  };
}
