"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { SiSpotify } from "react-icons/si";
import { useQuery } from "@tanstack/react-query";
import { API_ROUTES, SPOTIFY_POLL_INTERVAL_MS } from "~/constants";
import { fetcher } from "~/lib/fetcher";

type SpotifyData = {
  isPlaying: boolean;
  title?: string;
  artist?: string;
  album?: string;
  albumImageUrl?: string;
  songUrl?: string;
};

const SpotifyNowPlaying = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry?.isIntersecting ?? false);
      },
      { rootMargin: "100px" },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const { data } = useQuery<SpotifyData>({
    queryKey: ["spotify-now-playing"],
    queryFn: () =>
      fetcher<SpotifyData>(`${API_ROUTES.SPOTIFY_NOW_PLAYING}?t=${Date.now()}`),
    // Poll only while the widget is on-screen; pause when scrolled away.
    refetchInterval: isVisible ? SPOTIFY_POLL_INTERVAL_MS : false,
    enabled: isVisible,
  });

  // Keep the observer mounted even when Spotify has no track to show.
  return (
    <div
      ref={containerRef}
      className="min-h-px min-w-0 md:max-w-[45%] md:flex-1"
    >
      {data?.title && data.songUrl && (
        <a
          href={data.songUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="el-focus-styles group mt-3 flex w-fit max-w-full items-center gap-2.5 rounded-md md:ml-auto md:mt-0"
        >
          {data.albumImageUrl && (
            <Image
              src={data.albumImageUrl}
              alt=""
              width={36}
              height={36}
              className="size-9 shrink-0 rounded object-cover"
            />
          )}
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <SiSpotify
                aria-hidden
                className={data.isPlaying ? "text-success" : ""}
              />
              {data.isPlaying ? "Playing now" : "Last played"}
              <span className="sr-only">on Spotify</span>
            </p>
            <p className="truncate text-sm font-medium transition-colors group-hover:text-ring">
              {data.title}
              {data.artist && (
                <span className="font-normal text-muted-foreground">
                  {" "}
                  · {data.artist}
                </span>
              )}
            </p>
          </div>
        </a>
      )}
    </div>
  );
};

export default SpotifyNowPlaying;
