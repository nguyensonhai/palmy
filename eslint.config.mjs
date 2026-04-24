import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,

  // Three.js / R3F components use legitimate imperative patterns that the
  // react-hooks/refs and react-hooks/immutability rules cannot accommodate:
  //   - Uniform objects are mutated each frame inside useFrame (intentional)
  //   - ref.current is passed to JSX for stable Three.js object references
  // These are well-established R3F idioms, not React anti-patterns.
  {
    files: ["src/features/balcony/**/*.{ts,tsx}"],
    rules: {
      "react-hooks/refs":         "off",
      "react-hooks/immutability": "off",
    },
  },

  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
