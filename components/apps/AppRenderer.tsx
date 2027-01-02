"use client";

import type { AppId } from "@/lib/portfolioData";
import { AboutApp } from "./AboutApp";
import { AdobeReaderApp } from "./AdobeReaderApp";
import { ProjectsApp } from "./ProjectsApp";
import { GitHubApp } from "./GitHubApp";
import { TerminalApp } from "./TerminalApp";
import { BrowserApp } from "./BrowserApp";
import { ContactApp } from "./ContactApp";
import { SettingsApp } from "./SettingsApp";

interface AppRendererProps {
  id: AppId;
}

export function AppRenderer({ id }: AppRendererProps) {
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
    case "settings":
      return <SettingsApp />;
  }
}
