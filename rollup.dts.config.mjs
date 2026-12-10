import { dts } from "rollup-plugin-dts";

// Roll the public `./oauth-transport` entry's types into one self-contained
// declaration file. The package ships .ts source, so this emits only .d.ts;
// local modules are inlined and the pi peers stay external (Issue #93).
export default {
  input: "src/oauth-transport.ts",
  output: { file: "dist/oauth-transport.d.ts", format: "es" },
  external: [/^@earendil-works\//],
  plugins: [dts({ tsconfig: "./tsconfig.json" })],
};
