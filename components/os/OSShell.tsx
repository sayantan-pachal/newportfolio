import { SettingsProvider } from "@/lib/settingsStore";
import { WindowManagerProvider } from "@/lib/windowStore";
import { MediaProvider } from "@/lib/mediaStore";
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
          <div className="os-wallpaper relative h-dvh w-screen overflow-hidden text-[var(--os-text-primary)]">
            <DesktopShell />
            <AndroidShell />
          </div>
          <BootLoaderHost />
        </MediaProvider>
      </WindowManagerProvider>
    </SettingsProvider>
  );
}
