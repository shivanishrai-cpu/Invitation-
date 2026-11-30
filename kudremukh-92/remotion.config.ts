/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
Config.setCodec("h264");
Config.setOutputLocation("out/kudremukh-92.mp4");

// Sandboxed/offline machines: reuse a locally installed Chrome Headless Shell
// instead of downloading one. Override with REMOTION_BROWSER_EXECUTABLE.
import fs from "node:fs";
const localShell =
  process.env.REMOTION_BROWSER_EXECUTABLE ??
  "/opt/pw-browsers/chromium_headless_shell";
if (fs.existsSync(localShell)) {
  Config.setBrowserExecutable(localShell);
}
