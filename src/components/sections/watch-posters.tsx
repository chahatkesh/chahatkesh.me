"use client";

import Image from "next/image";
import { useState } from "react";
import useSWR from "swr";
import { API_ROUTES } from "~/constants";
import { simpleFetcher } from "~/lib/fetcher";
import { watchPosterUrl } from "~/lib/watch";
import type { WatchListApiResponse } from "~/types/watch";
import styles from "./outside-the-screen.module.css";

export default function WatchPosters() {
  const { data } = useSWR<WatchListApiResponse>(
    API_ROUTES.WATCH,
    simpleFetcher,
    {
      revalidateOnFocus: false,
      shouldRetryOnError: false,
    },
  );
  const [failed, setFailed] = useState<string[]>([]);
  const paths = data?.success ? data.data.map((item) => item.posterPath) : [];
  const posters = [...new Set(paths.filter(Boolean))]
    .slice(0, 2)
    .map((path) => watchPosterUrl(path, "w185"))
    .filter((url): url is string => !!url && !failed.includes(url));

  return (
    <>
      <div className={styles.posters} aria-hidden>
        {posters.map((url) => (
          <Image
            key={url}
            src={url}
            alt=""
            width={92}
            height={138}
            onError={() => setFailed((urls) => [...urls, url])}
          />
        ))}
      </div>
      <div className={styles.stub} aria-hidden>
        Admit one
      </div>
    </>
  );
}
