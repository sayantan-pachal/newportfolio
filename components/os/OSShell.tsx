import { SettingsProvider } from "@/lib/settingsStore";
import { WindowManagerProvider } from "@/lib/windowStore";
import { DesktopShell } from "./DesktopShell";
import { AndroidShell } from "./AndroidShell";
import { BootLoader } from "./BootLoader";

interface OSShellProps {
  initialPath?: string;
}

export function OSShell({ initialPath = "/" }: OSShellProps) {
  return (
    <SettingsProvider>
      <WindowManagerProvider initialPath={initialPath}>
        <div className="os-wallpaper relative h-dvh w-screen overflow-hidden text-[var(--os-text-primary)]">
          <DesktopShell />
          <AndroidShell />
        </div>
        <BootLoader />
      </WindowManagerProvider>
    </SettingsProvider>
  );
}
