"use client";

import { useRef, useState } from "react";

const BACK = 15;
/** A thin line with a round handle, tall enough to hit with a thumb. */
const SLIDER =
  "h-12 min-w-0 flex-1 cursor-pointer appearance-none bg-transparent bg-[length:100%_4px] bg-center bg-no-repeat " +
  "[&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent " +
  "[&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-accent";
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function PlayIcon({ playing, className }: { playing: boolean; className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      {playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 4.8v14.4a.6.6 0 0 0 .92.5l11.1-7.2a.6.6 0 0 0 0-1L8.92 4.3A.6.6 0 0 0 8 4.8z" />}
    </svg>
  );
}

/**
 * Listen to a chapter: a button under its title, and once it plays a bar at the foot of the window.
 * It stops at the end of the chapter and never goes on to the next by itself: this is for bedtime.
 * The words "AI 朗读" have to stay in view, the voice is synthetic (scripts/narrate.mjs).
 */
export function ChapterAudio({ src, minutes, title, book, cover, onEnd }: { src: string; minutes: number; title: string; book: string; cover: string; onEnd: () => void }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(minutes * 60);

  const toggle = async () => {
    const a = audio.current;
    if (!a) return;
    if (!a.paused) return a.pause();
    setStarted(true);
    setFailed(false);
    // What a phone shows on its lock screen while the chapter plays.
    if ("mediaSession" in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title, artist: `${book} · AI 朗读`, artwork: [{ src: cover }] });
    try {
      if (a.error) a.load();
      await a.play();
    } catch (e) {
      // Pausing before the sound has loaded also lands here; that is not a failure.
      if ((e as DOMException).name !== "AbortError") setFailed(true);
    }
  };

  const seek = (to: number) => {
    if (!audio.current) return;
    audio.current.currentTime = to;
    setTime(to);
  };

  return (
    <>
      <audio
        ref={audio}
        src={src}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onDurationChange={(e) => Number.isFinite(e.currentTarget.duration) && setLength(e.currentTarget.duration)}
        onError={() => started && setFailed(true)}
        onEnded={onEnd}
      />

      <div className="mt-5 flex flex-col items-center gap-2 font-sans text-base leading-normal">
        <button type="button" onClick={toggle} className="flex items-center gap-2 rounded-full border border-stone-300 py-2 pl-4 pr-5 text-stone-700 hover:border-accent hover:text-accent">
          <PlayIcon playing={playing} className="h-5 w-5" />
          {playing ? "停一停" : started ? "接着听" : "听这一章"}
        </button>
        <p className="text-sm text-stone-500">AI 朗读 · {minutes} 分钟</p>
      </div>

      {started && (
        <div role="region" aria-label="听这一章" className="fixed inset-x-0 bottom-0 z-20 border-t border-stone-200 bg-background pb-[env(safe-area-inset-bottom)] font-sans text-base leading-normal">
          <div className="mx-auto flex max-w-[40rem] items-center gap-3 px-6 py-3 text-sm text-stone-500">
            <button type="button" onClick={toggle} aria-label={playing ? "停一停" : "接着听"} className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-accent text-white hover:brightness-95">
              <PlayIcon playing={playing} className="h-6 w-6" />
            </button>
            <button type="button" onClick={() => seek(Math.max(0, time - BACK))} className="h-12 shrink-0 px-1 hover:text-stone-800">
              倒回 {BACK} 秒
            </button>
            {failed ? (
              <p role="alert" className="flex-1">放不出来，看看网络，再点一次。</p>
            ) : (
              <>
                <input
                  type="range"
                  min={0}
                  max={Math.floor(length)}
                  value={Math.min(Math.floor(time), Math.floor(length))}
                  onChange={(e) => seek(Number(e.target.value))}
                  aria-label="听到哪儿了"
                  aria-valuetext={`${clock(time)}，一共 ${clock(length)}`}
                  style={{ backgroundImage: `linear-gradient(to right, var(--accent) ${(time / length) * 100}%, #ddd3c7 0)` }}
                  className={SLIDER}
                />
                <span className="shrink-0 text-right leading-5 tabular-nums">
                  {clock(time)}
                  <span className="max-sm:hidden"> / {clock(length)}</span>
                  <br />
                  AI 朗读
                </span>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
