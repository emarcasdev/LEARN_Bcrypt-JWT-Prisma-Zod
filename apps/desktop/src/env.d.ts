/// <reference types="vite/client" />
import type { AuthStore } from "./types/auth";

declare global {
    interface Window {
        api: {
            getAuth: () => Promise<AuthStore | null>;
            saveAuth: (auth: AuthStore) => Promise<boolean>;
            removeAuth: () => Promise<boolean>;
        };
    }
}

declare module '*.vue' {
    import type { DefineComponent } from 'vue'
    const component: DefineComponent<{}, {}, any>
    export default component
}

export {};