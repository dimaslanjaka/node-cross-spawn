'use strict';

import fs from 'fs';
import shebangCommand from 'shebang-command';

/**
 * @param command
 */
export function readShebang(command) {
  // Read the first 150 bytes from the file
  const size = 150;
  const buffer = Buffer.alloc(size);

  let fd;

  try {
    fd = fs.openSync(command, 'r');
    fs.readSync(fd, buffer, 0, size, 0);
  } catch {
    /* Empty */
  } finally {
    // Always close the file descriptor, even if reading failed
    if (fd !== undefined) {
      try {
        fs.closeSync(fd);
      } catch {
        /* Empty */
      }
    }
  }

  // Attempt to extract shebang (null is returned if not a shebang)
  return shebangCommand(buffer.toString());
}

export default readShebang;

if (typeof module !== 'undefined' && module.exports) {
  module.exports = readShebang;
  module.exports.readShebang = readShebang;
  module.exports.default = readShebang;
}
