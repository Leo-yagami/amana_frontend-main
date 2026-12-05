// import React from "react";
// import type { PaginationMode } from "@/types/pagination";
// import type { StreamSentinelBinding } from "@/hooks/useStreamPagination";
// import { HoldToLoadSentinel } from "./HoldToLoadSentinel";

// interface StreamSentinelProps {
//   binding: StreamSentinelBinding;
//   mode: PaginationMode;
//   totalPages: number;
//   totalCount: number;
//   resourceName: string;
//   scrollContainerRef?: React.RefObject<HTMLElement | null>;
// }

// /**
//  * The hold-to-load capsule, plus the ghost that fades out in its old spot when a batch lands.
//  * The nearest positioned ancestor is the ghost's coordinate space, so it must be `relative`.
//  */
// export const StreamSentinel: React.FC<StreamSentinelProps> = ({
//   binding,
//   mode,
//   totalPages,
//   totalCount,
//   resourceName,
//   scrollContainerRef,
// }) => {
//   if (mode !== "stream" || totalPages <= 1) return null;
//   const { ghost } = binding;

//   return (
//     <>
//       <div key={binding.maxLoadedPage} ref={binding.slotRef}>
//         <HoldToLoadSentinel
//           activePage={binding.maxLoadedPage}
//           totalPages={totalPages}
//           totalCount={totalCount}
//           resourceName={resourceName}
//           isLoadingMore={binding.busy}
//           onLoadMore={binding.onLoadMore}
//           scrollContainerRef={scrollContainerRef}
//         />
//       </div>
//       {ghost && (
//         <div
//           ref={binding.ghostRef}
//           aria-hidden="true"
//           className="pointer-events-none absolute z-20"
//           style={{ top: ghost.top, left: ghost.left, width: ghost.width }}
//         >
//           <HoldToLoadSentinel
//             activePage={ghost.page}
//             totalPages={totalPages}
//             totalCount={totalCount}
//             resourceName={resourceName}
//             isLoadingMore
//             onLoadMore={() => {}}
//             scrollContainerRef={scrollContainerRef}
//           />
//         </div>
//       )}
//     </>
//   );
// };

// // export default StreamSentinel;

import React from "react";
import type { PaginationMode } from "@/types/pagination";
import type { StreamSentinelBinding } from "@/hooks/useStreamPagination";
import { HoldToLoadSentinel } from "./HoldToLoadSentinel";

interface StreamSentinelProps {
  binding: StreamSentinelBinding;
  mode: PaginationMode;
  totalPages: number;
  totalCount: number;
  resourceName: string;
  scrollContainerRef?: React.RefObject<HTMLElement | null>;
}

/**
 * The hold-to-load capsule, plus the ghost that fades out in its old spot when a batch lands.
 * The nearest positioned ancestor is the ghost's coordinate space, so it must be `relative`.
 */
export const StreamSentinel: React.FC<StreamSentinelProps> = ({
  binding,
  mode,
  totalPages,
  totalCount,
  resourceName,
  scrollContainerRef,
}) => {
  if (mode !== "stream" || totalPages <= 1) return null;
  const { ghost } = binding;

  return (
    <>
      <div key={binding.maxLoadedPage} ref={binding.slotRef}>
        <HoldToLoadSentinel
          activePage={binding.maxLoadedPage}
          totalPages={totalPages}
          totalCount={totalCount}
          resourceName={resourceName}
          isLoadingMore={binding.busy}
          onLoadMore={binding.onLoadMore}
          loadError={binding.error}
          onRetry={binding.retry}
          loadingSince={binding.loadingSince}
          scrollContainerRef={scrollContainerRef}
        />
      </div>
      {ghost && (
        <div
          ref={binding.ghostRef}
          aria-hidden="true"
          className="pointer-events-none absolute z-20"
          style={{ top: ghost.top, left: ghost.left, width: ghost.width }}
        >
          <HoldToLoadSentinel
            activePage={ghost.page}
            totalPages={totalPages}
            totalCount={totalCount}
            resourceName={resourceName}
            isLoadingMore
            onLoadMore={() => {}}
            loadingSince={ghost.since}
            scrollContainerRef={scrollContainerRef}
          />
        </div>
      )}
    </>
  );
};

export default StreamSentinel;