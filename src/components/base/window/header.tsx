"use client";

import { useEffect, useState } from "react";
import { Maximize2, Minimize2, Minus, Square, X } from "lucide-react";
import {
  Quit,
  WindowIsMaximised,
  WindowMinimise,
  WindowToggleMaximise,
} from "wailsjs/runtime/runtime";
import type { CSSProperties, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type PlatformType = "windows" | "macos" | "linux" | "unknown";
type ThemeType = "light" | "dark";

interface WindowHeaderProps {
  title?: ReactNode;
  showMinimize?: boolean;
  showMaximize?: boolean;
  showClose?: boolean;
  onMinimize?: () => void;
  onMaximize?: () => void;
  onClose?: () => void;
  className?: string;
  titleClassName?: string;
  buttonClassName?: string;
  platform?: PlatformType | "auto";
  theme?: ThemeType;
}

export function WindowHeader({
  title = "Application",
  showMinimize = true,
  showMaximize = true,
  showClose = true,
  onMinimize,
  onMaximize,
  onClose,
  className,
  titleClassName,
  buttonClassName,
  platform = "auto",
  theme = "light",
}: WindowHeaderProps) {
  const [isMaximized, setIsMaximized] = useState(false);
  const [detectedPlatform, setDetectedPlatform] =
    useState<PlatformType>("unknown");

  // Detect platform
  useEffect(() => {
    if (platform !== "auto") {
      setDetectedPlatform(platform);
      return;
    }

    const userAgent = window.navigator.userAgent.toLowerCase();
    if (userAgent.indexOf("win") !== -1) {
      setDetectedPlatform("windows");
    } else if (userAgent.indexOf("mac") !== -1) {
      setDetectedPlatform("macos");
    } else if (userAgent.indexOf("linux") !== -1) {
      setDetectedPlatform("linux");
    } else {
      setDetectedPlatform("unknown");
    }
  }, [platform]);

  // Default handlers that can be overridden by props
  const handleMinimize = () => {
    if (onMinimize) {
      onMinimize();
    } else {
      WindowMinimise();
    }
  };

  const handleMaximize = () => {
    if (onMaximize) {
      onMaximize();
    } else {
      // Default Wails behavior
      WindowToggleMaximise();
      setIsMaximized(!isMaximized);
    }
  };

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      // Default Wails behavior
      Quit();
    }
  };

  // Check initial window state
  // useEffect(() => {
  //   const checkWindowState = async () => {
  //     const maximized = await WindowIsMaximised();
  //     setIsMaximized(maximized);
  //   };

  //   checkWindowState();
  // }, []);

  // Platform-specific button styles
  const getButtonStyles = () => {
    const isDark = theme === "dark";

    switch (detectedPlatform) {
      case "macos":
        return {
          container: "order-first gap-1.5 group",
          button:
            "rounded-full h-3.5 w-3.5 flex items-center justify-center relative hover:outline-none",
          close: isDark
            ? "bg-red-600 hover:bg-red-700"
            : "bg-red-500 hover:bg-red-600",
          minimize: isDark
            ? "bg-yellow-600 hover:bg-yellow-700"
            : "bg-yellow-500 hover:bg-yellow-600",
          maximize: isDark
            ? "bg-green-600 hover:bg-green-700"
            : "bg-green-500 hover:bg-green-600",
          icon: "absolute h-2 w-2 opacity-0 group-hover:opacity-100 text-black/60 transition-opacity",
        };
      case "linux":
        return {
          container: "gap-1",
          button: "rounded h-7 w-7 bg-transparent",
          close: isDark
            ? "hover:bg-red-600 hover:text-white"
            : "hover:bg-red-500 hover:text-white",
          minimize: isDark
            ? "hover:bg-blue-600 hover:text-white"
            : "hover:bg-blue-500 hover:text-white",
          maximize: isDark
            ? "hover:bg-green-600 hover:text-white"
            : "hover:bg-green-500 hover:text-white",
          icon: "h-3.5 w-3.5",
        };
      case "windows":
      default:
        return {
          container: "gap-0",
          button: "rounded-none h-10 w-10 bg-transparent",
          close: isDark
            ? "hover:bg-red-700 hover:text-white"
            : "hover:bg-red-600 hover:text-white",
          minimize: isDark ? "hover:bg-muted/70" : "hover:bg-muted",
          maximize: isDark ? "hover:bg-muted/70" : "hover:bg-muted",
          icon: "h-4 w-4",
        };
    }
  };

  const styles = getButtonStyles();

  // macOS style controls
  const renderMacControls = () => (
    <div
      className={cn("flex items-center absolute top-1/2 left-2 -translate-y-1/2 z-10", styles.container)}
      style={{ "--wails-draggable": "drag" } as CSSProperties}
    >
      {showClose && (
        <Button
          variant="ghost"
          size="icon"
          className={cn(styles.button, styles.close, buttonClassName)}
          onClick={handleClose}
        >
          <X className={cn(styles.icon, "stroke-[3px] size-3")} />
          <span className="sr-only">Close</span>
        </Button>
      )}
      {showMinimize && (
        <Button
          variant="ghost"
          size="icon"
          className={cn(styles.button, styles.minimize, buttonClassName)}
          onClick={handleMinimize}
        >
          <Minus className={cn(styles.icon, "stroke-[3px] size-3")} />
          <span className="sr-only">Minimize</span>
        </Button>
      )}
      {showMaximize && (
        <Button
          variant="ghost"
          size="icon"
          className={cn(styles.button, styles.maximize, buttonClassName)}
          onClick={handleMaximize}
        >
          {isMaximized ? (
            <Minimize2  className={cn(styles.icon, "stroke-[3px] size-2.5")} />
          ) : (
            <Maximize2 className={cn(styles.icon, "stroke-[3px] size-2.5")} />
          )}
          <span className="sr-only">Maximize</span>
        </Button>
      )}
    </div>
  );

  // Windows/Linux style controls
  const renderDefaultControls = () => (
    <div className={cn("flex items-center", styles.container)}>
      {showMinimize && (
        <Button
          variant="ghost"
          size="icon"
          className={cn(styles.button, styles.minimize, buttonClassName)}
          onClick={handleMinimize}
        >
          <Minus className={styles.icon} />
          <span className="sr-only">Minimize</span>
        </Button>
      )}
      {showMaximize && (
        <Button
          variant="ghost"
          size="icon"
          className={cn(styles.button, styles.maximize, buttonClassName)}
          onClick={handleMaximize}
        >
          {isMaximized ? (
            <Square className={styles.icon} />
          ) : (
            <Maximize2 className={styles.icon} />
          )}
          <span className="sr-only">Maximize</span>
        </Button>
      )}
      {showClose && (
        <Button
          variant="ghost"
          size="icon"
          className={cn(styles.button, styles.close, buttonClassName)}
          onClick={handleClose}
        >
          <X className={styles.icon} />
          <span className="sr-only">Close</span>
        </Button>
      )}
    </div>
  );

  // Base container class based on theme
  const baseContainerClass = cn(
    "flex items-center h-10 border-b select-none relative",
    theme === "dark"
      ? "bg-slate-900 text-white border-slate-700"
      : "bg-background text-foreground border-border",
  );

  return (
    <div
      className={cn(baseContainerClass, className)}
      data-tauri-drag-region
      style={{ "--wails-draggable": "drag" } as CSSProperties}
    >
      {/* macOS layout */}
      {detectedPlatform === "macos" && (
        <>
          {renderMacControls()}
          <div
            className={cn(
              "flex-1 text-center font-medium text-sm truncate mx-2 cursor-default",
              titleClassName,
            )}
            data-tauri-drag-region
          >
            {title}
          </div>
        </>
      )}

      {/* Windows/Linux layout */}
      {detectedPlatform !== "macos" && (
        <>
          <div
            className={cn(
              "px-4 font-medium text-sm truncate me-auto",
              titleClassName,
            )}
            data-tauri-drag-region
          >
            {title}
          </div>
          {renderDefaultControls()}
        </>
      )}
    </div>
  );
}
