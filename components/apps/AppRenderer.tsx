"use client";

import type { AppId } from "@/lib/portfolioData";
import { useIsMediaShellActive, type MediaShell } from "@/lib/mediaStore";
import { AboutApp } from "./AboutApp";
import { AdobeReaderApp } from "./AdobeReaderApp";
import { ProjectsApp } from "./ProjectsApp";
import { GitHubApp } from "./GitHubApp";
import { TerminalApp } from "./TerminalApp";
import { BrowserApp } from "./BrowserApp";
import { ContactApp } from "./ContactApp";
import { MusicPlayerApp } from "./MusicPlayerApp";
import { VideoPlayerApp } from "./VideoPlayerApp";
import { SettingsApp } from "./SettingsApp";

interface AppRendererProps {
  id: AppId;
  shell?: MediaShell;
}

export function AppRenderer({ id, shell }: AppRendererProps) {
  const isMediaShellActive = useIsMediaShellActive(shell);

  switch (id) {
    case "about":
      return <AboutApp />;
    case "reader":
      return <AdobeReaderApp />;
    case "projects":
      return <ProjectsApp />;
    case "github":
      return <GitHubApp />;
    case "terminal":
      return <TerminalApp />;
    case "browser":
      return <BrowserApp />;
    case "contact":
      return <ContactApp />;
    case "music":
      // Mount MusicPlayerApp strictly once in the active visible shell
      return isMediaShellActive ? <MusicPlayerApp shell={shell} /> : null;
    case "video":
      // Mount VideoPlayerApp strictly once in the active visible shell
      return isMediaShellActive ? <VideoPlayerApp shell={shell} /> : null;
    case "settings":
      return <SettingsApp />;
  }
}
