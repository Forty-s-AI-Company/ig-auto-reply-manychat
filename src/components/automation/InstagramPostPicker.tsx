"use client";

import { ChevronLeft, ExternalLink, Images, Loader2, Play, RefreshCw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { formatDateTimeLabel } from "@/lib/time-zone";

export type InstagramMediaItem = {
  id: string;
  caption?: string;
  mediaType?: string;
  mediaUrl?: string;
  thumbnailUrl?: string;
  permalink?: string;
  timestamp?: string;
  children?: Array<{ id: string; mediaType?: string; mediaUrl?: string; thumbnailUrl?: string }>;
};

export function mediaTitle(item: InstagramMediaItem) {
  const caption = item.caption?.replace(/\s+/g, " ").trim();
  if (caption) return caption.length > 52 ? `${caption.slice(0, 52)}…` : caption;
  return `${item.mediaType || "MEDIA"} ${item.id}`;
}

export function MediaThumbnail({ item, className = "" }: { item: InstagramMediaItem; className?: string }) {
  const [failed, setFailed] = useState(false);
  const first = item.children?.[0];
  const src =
    item.thumbnailUrl ||
    (item.mediaType === "VIDEO" ? "" : item.mediaUrl) ||
    first?.thumbnailUrl ||
    (first?.mediaType === "VIDEO" ? "" : first?.mediaUrl);
  if (!src || failed) {
    return (
      <span className={`flex items-center justify-center overflow-hidden bg-[var(--ip-surface-hover)] p-2 text-center text-xs leading-5 text-[var(--text-secondary)] ${className}`}>
        <span className="line-clamp-4">{mediaTitle(item)}</span>
      </span>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={mediaTitle(item)} loading="lazy" onError={() => setFailed(true)} className={`object-cover ${className}`} />;
}

export function InstagramPostPicker({
  items,
  loading,
  error,
  errorActionHref,
  hasMore,
  selectedId,
  onLoadMore,
  onRetry,
  onConfirm,
  onClose,
}: {
  items: InstagramMediaItem[];
  loading: boolean;
  error: string;
  errorActionHref: string;
  hasMore: boolean;
  selectedId: string;
  onLoadMore: () => void;
  onRetry: () => void;
  onConfirm: (item: InstagramMediaItem) => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [pickedId, setPickedId] = useState(selectedId);
  const [detailId, setDetailId] = useState("");
  const picked = items.find((item) => item.id === pickedId);
  const detail = items.find((item) => item.id === detailId);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="instagram-post-picker-title"
      data-testid="instagram-post-picker"
      onCancel={(event) => {
        event.preventDefault();
        if (detailId) setDetailId("");
        else onClose();
      }}
      className="m-auto h-[90dvh] max-h-none w-[90vw] max-w-none overflow-hidden rounded-lg bg-white p-0 text-[var(--text-primary)] shadow-2xl backdrop:bg-black/50"
    >
      <div className="flex h-full flex-col">
        <header className="flex shrink-0 items-center gap-2 border-b border-[var(--ip-border)] px-4 py-3">
          {detail ? (
            <button type="button" onClick={() => setDetailId("")} aria-label="返回所有貼文" className="rounded-md p-2 hover:bg-[var(--ip-surface-hover)]">
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
          ) : null}
          <div className="min-w-0 flex-1">
            <h3 id="instagram-post-picker-title" className="text-base font-semibold">
              {detail ? "貼文內容" : "選擇貼文或 Reels"}
            </h3>
            <p className="truncate text-xs text-[var(--text-secondary)]">
              {detail ? (detail.timestamp ? formatDateTimeLabel(detail.timestamp) : "") : "點圖片看完整內文，點右上角圓圈選取。"}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="關閉貼文選擇" className="rounded-md p-2 hover:bg-[var(--ip-surface-hover)]">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {detail ? <PostDetail key={detail.id} item={detail} /> : null}
          {/* Kept mounted behind the detail view so the grid does not lose its scroll position. */}
          <div className={detail ? "hidden" : "mx-auto max-w-[960px] p-1 sm:p-4"}>
            {error ? (
              <div className="m-2 rounded-md bg-amber-50 p-3 text-sm leading-6 text-amber-900" role="alert" aria-live="polite">
                <p>{error}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button type="button" onClick={onRetry} disabled={loading} className="ip-btn ip-btn-secondary ip-btn-sm">
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    重新讀取
                  </button>
                  {errorActionHref ? (
                    <a href={errorActionHref} className="ip-btn ip-btn-primary ip-btn-sm">
                      重新連接 Instagram
                    </a>
                  ) : null}
                </div>
              </div>
            ) : null}
            <div className="grid grid-cols-3 gap-1" role="radiogroup" aria-label="Instagram 貼文" data-testid="instagram-post-grid">
              {items.map((item) => {
                const checked = item.id === pickedId;
                return (
                  <div key={item.id} className="relative aspect-square bg-[var(--ip-surface-hover)]" data-testid="instagram-post-tile">
                    <button
                      type="button"
                      onClick={() => setDetailId(item.id)}
                      aria-label={`查看內文：${mediaTitle(item)}`}
                      className={`group block h-full w-full overflow-hidden focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[var(--primary)] ${
                        checked ? "ring-4 ring-inset ring-[var(--primary)]" : ""
                      }`}
                    >
                      <MediaThumbnail item={item} className={`h-full w-full transition group-hover:brightness-90 ${checked ? "p-1" : ""}`} />
                    </button>
                    {item.mediaType === "VIDEO" ? (
                      <Play className="pointer-events-none absolute left-2 top-2 h-5 w-5 fill-white text-white drop-shadow" aria-hidden="true" />
                    ) : item.mediaType === "CAROUSEL_ALBUM" ? (
                      <Images className="pointer-events-none absolute left-2 top-2 h-5 w-5 text-white drop-shadow" aria-hidden="true" />
                    ) : null}
                    <label className="absolute right-0 top-0 flex cursor-pointer p-2">
                      <input
                        type="radio"
                        name="instagram-post"
                        value={item.id}
                        checked={checked}
                        onChange={() => setPickedId(item.id)}
                        aria-label={`選取：${mediaTitle(item)}`}
                        className="h-6 w-6 cursor-pointer accent-[var(--teal-dark)] drop-shadow"
                      />
                    </label>
                  </div>
                );
              })}
              {loading && !items.length
                ? Array.from({ length: 9 }, (_, index) => <div key={index} className="aspect-square animate-pulse bg-[var(--ip-surface-hover)]" />)
                : null}
            </div>
            {hasMore && items.length ? (
              <div className="flex justify-center py-5">
                <button type="button" onClick={onLoadMore} disabled={loading} className="ip-btn ip-btn-secondary">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                  載入更多貼文
                </button>
              </div>
            ) : null}
          </div>
        </div>

        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[var(--ip-border)] px-4 py-3">
          <p className="min-w-0 flex-1 truncate text-sm text-[var(--text-secondary)]" aria-live="polite">
            {loading && !items.length ? "正在讀取 Instagram 貼文…" : picked ? `已選：${mediaTitle(picked)}` : "尚未選擇貼文"}
          </p>
          <div className="flex gap-2">
            {detail && detail.id !== pickedId ? (
              <button type="button" onClick={() => setPickedId(detail.id)} className="ip-btn ip-btn-secondary" data-testid="instagram-post-pick-detail">
                選這篇
              </button>
            ) : (
              <button type="button" onClick={onClose} className="ip-btn ip-btn-secondary">
                取消
              </button>
            )}
            <button
              type="button"
              disabled={!picked}
              onClick={() => picked && onConfirm(picked)}
              className="ip-btn ip-btn-primary"
              data-testid="instagram-post-confirm"
            >
              確定
            </button>
          </div>
        </footer>
      </div>
    </dialog>
  );
}

function PostDetail({ item }: { item: InstagramMediaItem }) {
  const slides = item.children?.length ? item.children : [item];
  return (
    <article className="mx-auto grid max-w-[1100px] gap-5 p-4 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]" data-testid="instagram-post-detail">
      <div className="flex snap-x snap-mandatory gap-2 overflow-x-auto">
        {slides.map((slide) => (
          <div key={slide.id} className="flex w-full shrink-0 snap-center items-center justify-center bg-[var(--ip-surface-hover)]">
            {slide.mediaType === "VIDEO" && slide.mediaUrl ? (
              <video src={slide.mediaUrl} poster={slide.thumbnailUrl || undefined} controls playsInline preload="metadata" className="max-h-[68dvh] w-full" />
            ) : (
              <MediaThumbnail item={slide} className="max-h-[68dvh] min-h-40 w-full !object-contain" />
            )}
          </div>
        ))}
      </div>
      <div className="min-w-0">
        {slides.length > 1 ? <p className="mb-2 text-xs text-[var(--text-secondary)]">共 {slides.length} 張，左右滑動查看</p> : null}
        <p className="whitespace-pre-wrap break-words text-sm leading-7">{item.caption?.trim() || "這篇貼文沒有內文。"}</p>
        {item.permalink ? (
          <a href={item.permalink} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-[var(--teal-dark)] underline underline-offset-2">
            在 Instagram 開啟
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        ) : null}
      </div>
    </article>
  );
}
