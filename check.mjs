import { build } from 'vite';
import { writeFileSync } from 'fs';
try {
  await build();
} catch (e) {
  writeFileSync('error_details.txt', "VITE BUILD ERROR:\n" + e.message + "\nFRAME:\n" + (e.frame || '') + "\nLOC:\n" + JSON.stringify(e.loc || {}));
}
