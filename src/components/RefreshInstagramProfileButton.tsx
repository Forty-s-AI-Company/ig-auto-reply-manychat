"use client";

import { RotateCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getChannelActionDisabledReason, getSafeChannelActionMessage } from "@/lib/channels/channel-action-feedback";

type RefreshInstagramProfileButtonProps = {
  channelId: string;
  hasStoredToken?: boolean;
};

export function RefreshInstagramProfileButton({ channelId, hasStoredToken = true }: RefreshInstagramProfileButtonProps) {
  const router = useRouter();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [message, setMessage] = useState("");
  const [messageTone, setMessageTone] = useState<"neutral" | "success" | "error">("neutral");
  const disabledReason = getChannelActionDisabledReason("profile", { hasStoredToken });

  async function refreshProfile() {
    if (isRefreshing || disabledReason) return;
    setIsRefreshing(true);
    setMessageTone("neutral");
    setMessage("正在重新讀取帳號名稱與頭像…");
    try {
      const response = await fetch(`/api/channels/${channelId}/instagram-profile/refresh`, {
        method: "POST",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(typeof data.error === "string" ? data.error : "重新讀取帳號名稱失敗。");
      }
      if (data.webhooksSubscribed === false) {
        setMessageTone("error");
        setMessage("帳號資料已更新，但無法向 Meta 訂閱私訊與留言通知，收件匣可能收不到新訊息。請重新登入 Instagram 後再試。");
      } else {
        setMessageTone("success");
        setMessage(data.webhooksSubscribed ? "已更新帳號資料，並已訂閱私訊與留言通知。" : "已更新帳號名稱與頭像。");
      }
      router.refresh();
    } catch (error) {
      setMessageTone("error");
      setMessage(getSafeChannelActionMessage("profile", error));
    } finally {
      setIsRefreshing(false);
    }
  }

  return (
    <div className="space-y-1">
      <button
        type="button"
        onClick={refreshProfile}
        disabled={isRefreshing || Boolean(disabledReason)}
        title={disabledReason || "重新讀取帳號名稱"}
        aria-label={disabledReason || "重新讀取帳號名稱"}
        aria-describedby={disabledReason || message ? "instagram-profile-refresh-status" : undefined}
        className="inline-flex items-center gap-1.5 rounded-md border border-[#f79009] bg-white px-3 py-1.5 text-xs font-medium text-[#b54708] hover:bg-[#fffaeb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b54708] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:border-[#d7dbe0] disabled:bg-[#f8fafc] disabled:text-[#98a2b3] disabled:opacity-80"
      >
        <RotateCw className={isRefreshing ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"} aria-hidden="true" />
        重新讀取帳號名稱
      </button>
      {disabledReason || message ? (
        <p
          id="instagram-profile-refresh-status"
          className="text-[11px] text-[#667085]"
          role={messageTone === "error" ? "alert" : "status"}
          aria-live="polite"
        >
          {disabledReason || message}
        </p>
      ) : null}
    </div>
  );
}
