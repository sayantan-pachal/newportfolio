"use client";

import type { AppId } from "@/lib/portfolioData";
import { AboutApp } from "./AboutApp";
import { ResumeApp } from "./ResumeApp";
import { ProjectsApp } from "./ProjectsApp";
import { GitHubApp } from "./GitHubApp";
import { TerminalApp } from "./TerminalApp";
import { ContactApp } from "./ContactApp";

interface AppRendererProps {
  id: AppId;
}

export function AppRenderer({ id }: AppRendererProps) {
  switch (id) {
    case "about":
      return <AboutApp />;
    case "resume":
      return <ResumeApp />;
    case "projects":
      return <ProjectsApp />;
    case "github":
      return <GitHubApp />;
    case "terminal":
      return <TerminalApp />;
    case "contact":
      return <ContactApp />;
  }
}
