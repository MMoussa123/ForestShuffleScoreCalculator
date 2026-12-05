// Types for the Emscripten-generated module (built by bridge/build-wasm.ps1).
export interface ForestEngineModule {
  cwrap(name: string, returnType: 'string', argTypes: 'string'[]): (...args: string[]) => string;
}

declare function createForestEngine(options?: Record<string, unknown>): Promise<ForestEngineModule>;
export default createForestEngine;
