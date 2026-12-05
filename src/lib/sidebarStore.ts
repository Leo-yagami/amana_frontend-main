let collapsed = false;
const listeners = new Set<() => void>();

export const sidebarCollapsedStore = {
  getSnapshot: () => collapsed,
  subscribe: (cb: () => void) => {
    listeners.add(cb);
    return () => {
      listeners.delete(cb);
    };
  },
  setCollapsed: (value: boolean) => {
    collapsed = value;
    listeners.forEach((cb) => cb());
  },
};

let mobileSidebarOpen = false;
const mobileSidebarListeners = new Set<() => void>();

export const mobileSidebarStore = {
  getSnapshot: () => mobileSidebarOpen,
  subscribe: (cb: () => void) => {
    mobileSidebarListeners.add(cb);
    return () => {
      mobileSidebarListeners.delete(cb);
    };
  },
  setOpen: (value: boolean) => {
    if (mobileSidebarOpen !== value) {
      mobileSidebarOpen = value;
      mobileSidebarListeners.forEach((cb) => cb());
    }
  },
};
