/* Minimal stdio.h stub used by the bindgen step of the WASM build
   (`make wasm` in pdf-editor-rust-core, via rquickjs-sys).

   Why this exists:
   1. bindgen drops ALL function declarations when clang runs with
      `--target=wasm32-unknown-unknown` (bindgen 0.69/0.73 bug). We work
      around it by overriding the target with `--target=i386-pc-linux-gnu`
      as the LAST clang arg — i386 has the same ILP32 data layout as
      wasm32 (32-bit int/long/pointer), so the generated Rust types match
      the wasm32 ABI exactly.
   2. Under i386 mode the system libc headers need multilib packages that
      are not installed, so we provide a freestanding stub instead.
      quickjs.h only needs `size_t`, `NULL` and `FILE` from stdio.h —
      and FILE is blocklisted/opaque in rquickjs's bindgen config.

   The real C compilation (QuickJS sources) is NOT affected: the cc crate
   compiles with the actual wasm32 target + wasi-sdk sysroot (see run.sh).
*/
#ifndef _STDIO_H
#define _STDIO_H
typedef __SIZE_TYPE__ size_t;
typedef struct _IO_FILE FILE;
#ifndef NULL
#define NULL ((void *)0)
#endif
#endif
