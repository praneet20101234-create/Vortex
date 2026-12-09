import * as React from "react";

// Stand-in for next/dynamic in the single-file build.
export default function dynamic<P extends object>(
  loader: () => Promise<{ default: React.ComponentType<P> }>,
  opts?: { loading?: () => React.ReactNode }
) {
  const Lazy = React.lazy(loader);
  return function Dynamic(props: P) {
    return (
      <React.Suspense fallback={opts?.loading ? opts.loading() : null}>
        <Lazy {...props} />
      </React.Suspense>
    );
  };
}
