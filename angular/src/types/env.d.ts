/**
 * Ambient typing for `import.meta.env`, used by `cart.config.ts` to read
 * the `NG_CART_BACKEND` override (stubbed in tests via `vi.stubEnv`, and
 * exposed by Vite/Vitest's `import.meta.env` at test/serve time).
 */
interface ImportMetaEnv {
    readonly [key: string]: string | undefined;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}
