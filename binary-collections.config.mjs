import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ override: true, quiet: true });

export default {
  // Example configuration for binary-collections
  // You can customize these settings as needed

  // Base directory for temporary files (optional)
  tempDir: path.join(process.cwd(), 'tmp'),

  // GitHub token for API access (can also be set via environment variables)
  githubToken: process.env.GITHUB_TOKEN,

  testCi: {
    runner: {
      // Optional: Custom test runner command template
      // Use {{file}}, {{filename}}, and {{pathPattern}} as tokens for substitution
      template: 'yarn test --runInBand --testTimeout=120000 --detectOpenHandles --testPathPatterns="{{file}}"',

      // Optional: Additional arguments to pass to the test runner
      // args: ['--runInBand', '--forceExit', '--testTimeout=120000', '--detectOpenHandles', '--bail=1'],

      // Optional: Skip untracked test files (default: true)
      skipUntracked: true
    },
    steps: {
      after: [
        {
          name: '⬆️ Upload release artifacts',
          uses: 'actions/upload-artifact@v7',
          with: {
            name: 'release-artifacts',
            path: ['releases/**/*', 'release/**/*'],
            'retention-days': 1,
            overwrite: true
          }
        }
      ]
    }
  }
};
