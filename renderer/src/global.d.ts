export {};

declare global {
  interface Window {
    electronAPI: {
      minimize: () => void;
      maximize: () => void;
      close: () => void;
      
      listGroups: () => Promise<any[]>;
      createGroup: (name: string, icon: string | null) => Promise<any>;
      deleteGroup: (id: string) => Promise<any>;
      
      listSheets: (groupId?: string) => Promise<any[]>;
      createSheet: (groupId: string, title: string) => Promise<any>;
      saveSheet: (id: string, content: string, title?: string, preview?: string) => Promise<any>;
      readSheet: (id: string) => Promise<string>;
      deleteSheet: (id: string) => Promise<any>;
      
      exportPDF: (html: string, outputPath: string) => Promise<any>;
      onMenuExport: (callback: () => void) => void;
      onMenuNewSheet: (callback: () => void) => void;
    };
  }
}
