import { SettingsProvider } from "@/lib/settingsStore";
import { WindowManagerProvider } from "@/lib/windowStore";
import { MediaProvider } from "@/lib/mediaStore";
import { MediaWindowSync } from "./MediaWindowSync";
import { NightLightOverlay } from "./NightLightOverlay";
import { TabAwayTitle } from "./TabAwayTitle";
import { DesktopShell } from "./DesktopShell";
import { AndroidShell } from "./AndroidShell";
import { BootLoaderHost } from "./BootLoaderHost";

interface OSShellProps {
  initialPath?: string;
}

export function OSShell({ initialPath = "/" }: OSShellProps) {
  return (
    <SettingsProvider>
      <WindowManagerProvider initialPath={initialPath}>
        <MediaProvider>
          <MediaWindowSync />
          <TabAwayTitle />
          <div className="os-wallpaper relative h-dvh w-screen overflow-hidden text-[var(--os-text-primary)]">
            <DesktopShell />
            <AndroidShell />
          </div>
          <BootLoaderHost />
          <NightLightOverlay />
        </MediaProvider>
      </WindowManagerProvider>
    </SettingsProvider>
  );
}
